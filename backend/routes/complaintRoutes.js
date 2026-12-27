const express = require("express");
const router = express.Router();
const mongoose = require("mongoose");
const Complaint = require("../models/Complaint");
const Notification = require("../models/Notification");
const upload = require("../middleware/upload");
const { verifyToken, requireRole, optionalAuth } = require("../middleware/auth");

const SEED_COMPLAINTS = [
  {
    _id: "comp-001",
    complaintId: "CMP-2026-001",
    category: "OVERFLOW_DUSTBIN",
    description: "Action Area III public bin is overflowing onto pedestrian pathway.",
    address: "Street 789, Action Area III, New Town",
    locality: "New Town",
    severity: "HIGH",
    status: "Under-Review",
    createdAt: new Date(Date.now() - 7200000),
    statusTimeline: [
      { status: "Submitted", timestamp: new Date(Date.now() - 7200000), remarks: "Complaint filed." },
      { status: "Under-Review", timestamp: new Date(Date.now() - 3600000), remarks: "Field inspector verified." }
    ]
  }
];

// 1. Citizen: Lodge a new complaint
router.post("/", verifyToken, upload.single("photo"), async (req, res) => {
  try {
    const { category, description, address, locality, latitude, longitude, relatedBinId, severity } = req.body;

    if (!category || !description || !address) {
      return res.status(400).json({ message: "Category, description, and address are required." });
    }

    const photoUrl = req.file ? `/uploads/${req.file.filename}` : null;

    if (mongoose.connection && mongoose.connection.readyState === 1) {
      const complaint = new Complaint({
        userId: req.user._id,
        category,
        description: description.trim(),
        photoUrl,
        address: address.trim(),
        locality: locality ? locality.trim() : "New Town",
        latitude: latitude ? Number(latitude) : null,
        longitude: longitude ? Number(longitude) : null,
        relatedBinId: relatedBinId ? relatedBinId.trim().toUpperCase() : null,
        severity: severity || "MEDIUM",
        status: "Submitted",
        statusTimeline: [
          {
            status: "Submitted",
            timestamp: new Date(),
            updatedBy: `${req.user.name} (Citizen)`,
            remarks: "Complaint filed into municipal tracking system."
          }
        ]
      });

      await complaint.save();

      return res.status(201).json({
        message: "Complaint registered successfully!",
        complaint
      });
    }

    const mockComplaint = {
      _id: "cmp-" + Date.now(),
      complaintId: "CMP-" + Math.floor(1000 + Math.random() * 9000),
      category,
      description: description.trim(),
      address: address.trim(),
      locality: locality || "New Town",
      severity: severity || "MEDIUM",
      status: "Submitted",
      createdAt: new Date(),
      statusTimeline: [
        {
          status: "Submitted",
          timestamp: new Date(),
          remarks: "Complaint filed into municipal tracking system."
        }
      ]
    };
    SEED_COMPLAINTS.unshift(mockComplaint);

    res.status(201).json({
      message: "Complaint registered successfully!",
      complaint: mockComplaint
    });
  } catch (error) {
    console.error("Complaint error:", error.message);
    res.status(500).json({ message: "Failed to lodge complaint." });
  }
});

// 2. Get complaints (Role-based filtering)
router.get("/", optionalAuth, async (req, res) => {
  try {
    const { category, status, severity, area, search } = req.query;

    if (mongoose.connection && mongoose.connection.readyState === 1) {
      const query = {};
      if (category) query.category = category;
      if (status) query.status = status;
      if (severity) query.severity = severity;
      if (area) query.locality = area;

      if (search) {
        query.$or = [
          { complaintId: { $regex: search, $options: "i" } },
          { description: { $regex: search, $options: "i" } },
          { address: { $regex: search, $options: "i" } }
        ];
      }

      if (req.user) {
        if (req.user.role === "citizen") {
          query.userId = req.user._id;
        } else if (req.user.role === "operator" && req.query.assignedOnly === "true") {
          query.assignedOperatorId = req.user._id;
        }
      }

      const complaints = await Complaint.find(query)
        .populate("userId", "name email phone")
        .populate("assignedOperatorId", "name email phone assignedZone")
        .sort({ createdAt: -1 })
        .lean();

      if (complaints && complaints.length > 0) {
        return res.json(complaints);
      }
    }

    res.json(SEED_COMPLAINTS);
  } catch (error) {
    res.json(SEED_COMPLAINTS);
  }
});

// 3. Get single complaint with full timeline
router.get("/:id", optionalAuth, async (req, res) => {
  try {
    const isObjectId = /^[0-9a-fA-F]{24}$/.test(req.params.id);
    const query = isObjectId ? { _id: req.params.id } : { complaintId: req.params.id };

    const complaint = await Complaint.findOne(query)
      .populate("userId", "name email phone")
      .populate("assignedOperatorId", "name email phone assignedZone")
      .lean();

    if (!complaint) return res.status(404).json({ message: "Complaint not found." });
    res.json(complaint);
  } catch (error) {
    res.status(500).json({ message: "Failed to retrieve complaint." });
  }
});

// 4. Admin: Assign operator and priority
router.put("/:id/assign", verifyToken, requireRole("admin"), async (req, res) => {
  try {
    const { operatorId, severity, adminRemarks } = req.body;
    if (!operatorId) return res.status(400).json({ message: "Operator ID is required." });

    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) return res.status(404).json({ message: "Complaint not found." });

    complaint.assignedOperatorId = operatorId;
    if (severity) complaint.severity = severity;
    if (adminRemarks) complaint.adminRemarks = adminRemarks;
    complaint.status = "Assigned";

    complaint.statusTimeline.push({
      status: "Assigned",
      timestamp: new Date(),
      updatedBy: `Administrator (${req.user.name})`,
      remarks: adminRemarks || "Dispatched to field operator for inspection."
    });

    await complaint.save();

    await Notification.create({
      recipientId: operatorId,
      role: "operator",
      title: "New Complaint Assigned",
      message: `Complaint ${complaint.complaintId} regarding ${complaint.category} has been assigned to you.`,
      type: "COMPLAINT_UPDATE",
      referenceId: complaint.complaintId,
      referenceModel: "Complaint"
    });

    res.json({ message: "Complaint assigned successfully.", complaint });
  } catch (error) {
    res.status(500).json({ message: "Failed to assign complaint." });
  }
});

// 5. Operator or Admin: Update complaint progress
router.put("/:id/status", verifyToken, async (req, res) => {
  try {
    const { status, remarks } = req.body;
    if (!status) return res.status(400).json({ message: "Status is required." });

    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) return res.status(404).json({ message: "Complaint not found." });

    if (req.user.role === "operator" && String(complaint.assignedOperatorId) !== String(req.user._id)) {
      return res.status(403).json({ message: "You are not assigned to this complaint." });
    }

    complaint.status = status;
    complaint.statusTimeline.push({
      status,
      timestamp: new Date(),
      updatedBy: `${req.user.name} (${req.user.role})`,
      remarks: remarks || `Status moved to ${status}`
    });

    await complaint.save();

    // Notify citizen
    await Notification.create({
      recipientId: complaint.userId,
      role: "citizen",
      title: `Complaint Status: ${status}`,
      message: `Your complaint ${complaint.complaintId} is now: ${status}.`,
      type: "COMPLAINT_UPDATE",
      referenceId: complaint.complaintId,
      referenceModel: "Complaint"
    });

    res.json({ message: `Complaint status updated to ${status}.`, complaint });
  } catch (error) {
    res.status(500).json({ message: "Failed to update complaint status." });
  }
});

// 6. Operator / Admin: Resolve complaint with evidence upload
router.post("/:id/resolve", verifyToken, upload.single("resolutionPhoto"), async (req, res) => {
  try {
    const { resolutionNotes } = req.body;
    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) return res.status(404).json({ message: "Complaint not found." });

    const resolutionEvidencePhoto = req.file ? `/uploads/${req.file.filename}` : null;

    complaint.status = "Resolved";
    complaint.resolutionNotes = resolutionNotes || "Issue inspected and addressed on-site.";
    complaint.resolutionEvidencePhoto = resolutionEvidencePhoto;
    complaint.closedAt = new Date();

    complaint.statusTimeline.push({
      status: "Resolved",
      timestamp: new Date(),
      updatedBy: `${req.user.name} (${req.user.role})`,
      remarks: resolutionNotes || "Action completed and resolved.",
      evidencePhoto: resolutionEvidencePhoto
    });

    await complaint.save();

    await Notification.create({
      recipientId: complaint.userId,
      role: "citizen",
      title: "Complaint Resolved",
      message: `Your complaint ${complaint.complaintId} has been resolved by our municipal team.`,
      type: "COMPLAINT_UPDATE",
      referenceId: complaint.complaintId,
      referenceModel: "Complaint"
    });

    res.json({ message: "Complaint resolved successfully!", complaint });
  } catch (error) {
    res.status(500).json({ message: "Failed to resolve complaint." });
  }
});

// 7. Citizen: Reopen complaint if unsatisfied
router.put("/:id/reopen", verifyToken, requireRole("citizen"), async (req, res) => {
  try {
    const { reason } = req.body;
    const complaint = await Complaint.findOne({ _id: req.params.id, userId: req.user._id });
    if (!complaint) return res.status(404).json({ message: "Complaint not found or unauthorized." });

    complaint.status = "Reopened";
    complaint.statusTimeline.push({
      status: "Reopened",
      timestamp: new Date(),
      updatedBy: `${req.user.name} (Citizen)`,
      remarks: reason || "Citizen requested case re-examination."
    });

    await complaint.save();
    res.json({ message: "Complaint reopened for administrator review.", complaint });
  } catch (error) {
    res.status(500).json({ message: "Failed to reopen complaint." });
  }
});

module.exports = router;
