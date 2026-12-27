const express = require("express");
const router = express.Router();
const mongoose = require("mongoose");
const PickupRequest = require("../models/PickupRequest");
const Notification = require("../models/Notification");
const upload = require("../middleware/upload");
const { verifyToken, optionalAuth, requireRole } = require("../middleware/auth");

const SEED_PICKUPS = [
  {
    _id: "pick-001",
    requestId: "REQ-2026-001",
    name: "Ananya Roy",
    phone: "+91-98010-00003",
    address: "Pario Enclave, Nutan Pukur Road, New Town",
    wasteCategory: "Organic / Biodegradable Waste",
    status: "In-Progress",
    preferredTime: "Morning (09:00 - 12:00)",
    createdAt: new Date(Date.now() - 3600000 * 4),
    assignedOperatorId: {
      name: "Subrata Das (Lead Operator)",
      phone: "+91-98010-00002"
    },
    statusTimeline: [
      { status: "Submitted", timestamp: new Date(Date.now() - 3600000 * 4), remarks: "Pickup request lodged." },
      { status: "Assigned", timestamp: new Date(Date.now() - 3600000 * 2), remarks: "Dispatched to Operator Subrata Das." },
      { status: "In-Progress", timestamp: new Date(Date.now() - 1800000), remarks: "Driver en route." }
    ]
  }
];

// 1. Submit pickup request (100% backward compatible + authenticated citizen support)
router.post("/", optionalAuth, upload.single("photo"), async (req, res) => {
  try {
    const {
      name,
      phone,
      address,
      note,
      wasteCategory,
      latitude,
      longitude,
      preferredTime,
      estimatedWeightKg
    } = req.body;

    if (
      typeof name !== "string" ||
      typeof phone !== "string" ||
      typeof address !== "string" ||
      !name.trim() ||
      !phone.trim() ||
      !address.trim()
    ) {
      return res.status(400).json({
        message: "Name, phone and address are required."
      });
    }

    const photoUrl = req.file ? `/uploads/${req.file.filename}` : null;

    if (mongoose.connection && mongoose.connection.readyState === 1) {
      const pickup = new PickupRequest({
        name: name.trim(),
        phone: phone.trim(),
        address: address.trim(),
        note: typeof note === "string" ? note.trim() : "",
        userId: req.user ? req.user._id : null,
        wasteCategory: wasteCategory || "Organic / Biodegradable Waste",
        latitude: latitude ? Number(latitude) : null,
        longitude: longitude ? Number(longitude) : null,
        preferredTime: preferredTime || "Anytime",
        estimatedWeightKg: estimatedWeightKg ? Number(estimatedWeightKg) : null,
        photoUrl,
        status: "Submitted",
        statusTimeline: [
          {
            status: "Submitted",
            timestamp: new Date(),
            updatedBy: req.user ? `${req.user.name} (${req.user.role})` : name.trim(),
            remarks: "Pickup request lodged via EcoGrid portal."
          }
        ]
      });

      await pickup.save();

      return res.status(201).json({
        message: "Pickup request submitted successfully!",
        pickup
      });
    }

    // Graceful offline mock response
    const mockPickup = {
      _id: "req-" + Date.now(),
      requestId: "REQ-" + Math.floor(1000 + Math.random() * 9000),
      name: name.trim(),
      phone: phone.trim(),
      address: address.trim(),
      wasteCategory: wasteCategory || "Organic / Biodegradable Waste",
      status: "Submitted",
      createdAt: new Date(),
      statusTimeline: [
        {
          status: "Submitted",
          timestamp: new Date(),
          remarks: "Pickup request lodged via EcoGrid portal."
        }
      ]
    };
    SEED_PICKUPS.unshift(mockPickup);

    res.status(201).json({
      message: "Pickup request submitted successfully!",
      pickup: mockPickup
    });
  } catch (error) {
    console.error("Pickup request error:", error.message);
    res.status(500).json({
      message: "Unable to submit pickup request."
    });
  }
});

// 2. Get all pickup requests (Preserves legacy route + role filtering)
router.get("/", optionalAuth, async (req, res) => {
  try {
    const { status, category, search } = req.query;

    if (mongoose.connection && mongoose.connection.readyState === 1) {
      const query = {};
      if (status) query.status = status;
      if (category) query.wasteCategory = category;
      if (search) {
        query.$or = [
          { requestId: { $regex: search, $options: "i" } },
          { name: { $regex: search, $options: "i" } },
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

      const pickups = await PickupRequest.find(query)
        .populate("assignedOperatorId", "name phone email")
        .populate("assignedVehicleId", "vehicleId registrationNumber model")
        .sort({ createdAt: -1 })
        .lean();

      if (pickups && pickups.length > 0) {
        return res.json(pickups);
      }
    }

    res.json(SEED_PICKUPS);
  } catch (error) {
    console.error("Pickup fetch error:", error.message);
    res.json(SEED_PICKUPS);
  }
});

// 3. Get single pickup request by ID or requestId slug
router.get("/:id", optionalAuth, async (req, res) => {
  try {
    const isObjectId = /^[0-9a-fA-F]{24}$/.test(req.params.id);
    const query = isObjectId ? { _id: req.params.id } : { requestId: req.params.id };

    const pickup = await PickupRequest.findOne(query)
      .populate("userId", "name email phone")
      .populate("assignedOperatorId", "name email phone assignedZone")
      .populate("assignedVehicleId", "vehicleId registrationNumber model")
      .lean();

    if (!pickup) {
      return res.status(404).json({ message: "Pickup request not found." });
    }

    res.json(pickup);
  } catch (error) {
    res.status(500).json({ message: "Failed to retrieve pickup request." });
  }
});

// 4. Admin: Assign operator and vehicle to pickup request
router.put("/:id/assign", verifyToken, requireRole("admin"), async (req, res) => {
  try {
    const { operatorId, vehicleId, scheduledDate, adminRemarks } = req.body;
    if (!operatorId) {
      return res.status(400).json({ message: "Operator ID is required." });
    }

    const pickup = await PickupRequest.findById(req.params.id);
    if (!pickup) return res.status(404).json({ message: "Pickup request not found." });

    pickup.assignedOperatorId = operatorId;
    if (vehicleId) pickup.assignedVehicleId = vehicleId;
    if (scheduledDate) pickup.scheduledDate = new Date(scheduledDate);
    if (adminRemarks) pickup.adminRemarks = adminRemarks;
    pickup.status = "Assigned";

    pickup.statusTimeline.push({
      status: "Assigned",
      timestamp: new Date(),
      updatedBy: `Administrator (${req.user.name})`,
      remarks: adminRemarks || "Assigned to operator for collection."
    });

    await pickup.save();

    // Create notification for operator
    await Notification.create({
      recipientId: operatorId,
      role: "operator",
      title: "New Pickup Assigned",
      message: `Pickup ${pickup.requestId} at ${pickup.address} has been assigned to you.`,
      type: "OPERATOR_ASSIGNED",
      referenceId: pickup.requestId,
      referenceModel: "PickupRequest"
    });

    res.json({ message: "Pickup assigned successfully.", pickup });
  } catch (error) {
    res.status(500).json({ message: "Failed to assign pickup." });
  }
});

// 5. Update pickup status (Operator or Admin)
router.put("/:id/status", verifyToken, async (req, res) => {
  try {
    const { status, remarks } = req.body;
    if (!status) return res.status(400).json({ message: "Status is required." });

    const pickup = await PickupRequest.findById(req.params.id);
    if (!pickup) return res.status(404).json({ message: "Pickup request not found." });

    // Authorization check
    if (req.user.role === "operator" && String(pickup.assignedOperatorId) !== String(req.user._id)) {
      return res.status(403).json({ message: "You are not authorized to update this pickup." });
    }

    pickup.status = status;
    pickup.statusTimeline.push({
      status,
      timestamp: new Date(),
      updatedBy: `${req.user.name} (${req.user.role})`,
      remarks: remarks || `Status transitioned to ${status}`
    });

    await pickup.save();

    // If citizen is attached, send notification
    if (pickup.userId) {
      await Notification.create({
        recipientId: pickup.userId,
        role: "citizen",
        title: `Pickup Update: ${status}`,
        message: `Your pickup request ${pickup.requestId} is now: ${status}.`,
        type: "PICKUP_APPROVED",
        referenceId: pickup.requestId,
        referenceModel: "PickupRequest"
      });
    }

    res.json({ message: `Pickup status updated to ${status}.`, pickup });
  } catch (error) {
    res.status(500).json({ message: "Failed to update pickup status." });
  }
});

// 6. Complete collection with evidence upload (Operator only)
router.post("/:id/complete", verifyToken, requireRole("operator", "admin"), upload.single("evidencePhoto"), async (req, res) => {
  try {
    const { operatorRemarks } = req.body;
    const pickup = await PickupRequest.findById(req.params.id);
    if (!pickup) return res.status(404).json({ message: "Pickup request not found." });

    const evidencePhotoUrl = req.file ? `/uploads/${req.file.filename}` : null;

    pickup.status = "Completed";
    pickup.completionEvidence = {
      collectedAt: new Date(),
      photoUrl: evidencePhotoUrl,
      operatorRemarks: operatorRemarks || "Garbage successfully collected.",
      verifiedByAdmin: req.user.role === "admin"
    };

    pickup.statusTimeline.push({
      status: "Completed",
      timestamp: new Date(),
      updatedBy: `${req.user.name} (${req.user.role})`,
      remarks: operatorRemarks || "Waste collected successfully.",
      evidencePhoto: evidencePhotoUrl
    });

    await pickup.save();

    if (pickup.userId) {
      await Notification.create({
        recipientId: pickup.userId,
        role: "citizen",
        title: "Waste Collection Completed",
        message: `Your pickup ${pickup.requestId} has been marked completed by the collection team.`,
        type: "COLLECTION_COMPLETED",
        referenceId: pickup.requestId,
        referenceModel: "PickupRequest"
      });
    }

    res.json({ message: "Collection confirmed and completed!", pickup });
  } catch (error) {
    res.status(500).json({ message: "Failed to mark collection completed." });
  }
});

module.exports = router;
