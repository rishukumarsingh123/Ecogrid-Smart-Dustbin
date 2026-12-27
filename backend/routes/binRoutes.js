const express = require("express");
const router = express.Router();
const mongoose = require("mongoose");
const Bin = require("../models/Bin");
const SensorReading = require("../models/SensorReading");
const { verifyToken, requireRole, optionalAuth } = require("../middleware/auth");

const SEED_BINS = [
  {
    _id: "bin-001",
    binId: "ECO-KOL-001",
    name: "Action Area III Commercial Node",
    binType: "smart_sensor",
    wasteCategory: "Organic / Biodegradable",
    capacityLiters: 120,
    address: "Street 789, Action Area III, New Town",
    locality: "New Town",
    area: "Action Area - III",
    latitude: 22.560308,
    longitude: 88.498582,
    hardwareDeviceId: "ESP32-NODE-01",
    operationalStatus: "active",
    currentFillLevel: 68,
    currentOdorReading: 145,
    assignedOperatorId: {
      _id: "67396b27e4b0112233445502",
      name: "Subrata Das (Lead Operator)",
      email: "operator@ecogrid.city",
      phone: "+91-98010-00002"
    }
  },
  {
    _id: "bin-002",
    binId: "ECO-KOL-002",
    name: "Sector V IT Park Receptacle",
    binType: "smart_sensor",
    wasteCategory: "Plastic Waste",
    capacityLiters: 120,
    address: "Webel Bhavan Crossing, Salt Lake Sector V",
    locality: "Salt Lake",
    area: "Sector V",
    latitude: 22.580120,
    longitude: 88.432910,
    hardwareDeviceId: "ESP32-NODE-02",
    operationalStatus: "active",
    currentFillLevel: 42,
    currentOdorReading: 80,
    assignedOperatorId: {
      _id: "67396b27e4b0112233445502",
      name: "Subrata Das (Lead Operator)",
      email: "operator@ecogrid.city",
      phone: "+91-98010-00002"
    }
  },
  {
    _id: "bin-003",
    binId: "ECO-KOL-003",
    name: "Eco Park Gate 1 Public Bin",
    binType: "smart_sensor",
    wasteCategory: "Paper & Cardboard",
    capacityLiters: 120,
    address: "Major Arterial Road, Action Area II",
    locality: "New Town",
    area: "Eco Park Sector",
    latitude: 22.595430,
    longitude: 88.468210,
    hardwareDeviceId: "ESP32-NODE-03",
    operationalStatus: "active",
    currentFillLevel: 85,
    currentOdorReading: 210,
    assignedOperatorId: {
      _id: "67396b27e4b0112233445502",
      name: "Subrata Das (Lead Operator)",
      email: "operator@ecogrid.city",
      phone: "+91-98010-00002"
    }
  },
  {
    _id: "bin-004",
    binId: "ECO-KOL-004",
    name: "City Centre 2 Transit Node",
    binType: "smart_sensor",
    wasteCategory: "Electronic Waste (E-Waste)",
    capacityLiters: 80,
    address: "Rajarhat Main Road",
    locality: "Rajarhat",
    area: "City Centre II",
    latitude: 22.624100,
    longitude: 88.461900,
    hardwareDeviceId: "ESP32-NODE-04",
    operationalStatus: "active",
    currentFillLevel: 31,
    currentOdorReading: 65,
    assignedOperatorId: {
      _id: "67396b27e4b0112233445502",
      name: "Subrata Das (Lead Operator)",
      email: "operator@ecogrid.city",
      phone: "+91-98010-00002"
    }
  }
];

// List all bins with optional filters
router.get("/", optionalAuth, async (req, res) => {
  try {
    const { status, category, area, operatorId } = req.query;

    if (mongoose.connection && mongoose.connection.readyState === 1) {
      const query = {};
      if (status) query.operationalStatus = status;
      if (category) query.wasteCategory = category;
      if (area) query.area = area;
      if (operatorId) query.assignedOperatorId = operatorId;

      if (req.user && req.user.role === "operator" && req.query.myBins === "true") {
        query.assignedOperatorId = req.user._id;
      }

      const bins = await Bin.find(query)
        .populate("assignedOperatorId", "name email phone assignedZone")
        .populate("assignedVehicleId", "vehicleId registrationNumber model")
        .sort({ binId: 1 })
        .lean();

      if (bins && bins.length > 0) {
        return res.json(bins);
      }
    }

    // Fallback seed bins
    let filtered = [...SEED_BINS];
    if (category) filtered = filtered.filter(b => b.wasteCategory.includes(category));
    if (area) filtered = filtered.filter(b => b.area.includes(area));
    res.json(filtered);
  } catch (error) {
    console.error("Fetch bins error:", error.message);
    res.json(SEED_BINS);
  }
});

// Get single bin details with its latest reading
router.get("/:binId", async (req, res) => {
  try {
    const bin = await Bin.findOne({ binId: req.params.binId.toUpperCase() })
      .populate("assignedOperatorId", "name email phone assignedZone")
      .populate("assignedVehicleId", "vehicleId registrationNumber model")
      .lean();

    if (!bin) {
      return res.status(404).json({ message: "Dustbin not found." });
    }

    const latestReading = await SensorReading.findOne({ binId: bin.binId })
      .sort({ receivedAt: -1 })
      .lean();

    res.json({ bin, latestReading });
  } catch (error) {
    res.status(500).json({ message: "Failed to retrieve dustbin details." });
  }
});

// Admin: Register new dustbin
router.post("/", verifyToken, requireRole("admin"), async (req, res) => {
  try {
    const {
      binId,
      name,
      binType,
      wasteCategory,
      capacityLiters,
      internalHeightCm,
      address,
      locality,
      area,
      latitude,
      longitude,
      hardwareDeviceId,
      assignedOperatorId,
      assignedVehicleId
    } = req.body;

    if (!binId || !name || latitude === undefined || longitude === undefined || !address) {
      return res.status(400).json({ message: "binId, name, address, latitude, and longitude are required." });
    }

    const existing = await Bin.findOne({ binId: binId.toUpperCase().trim() });
    if (existing) {
      return res.status(409).json({ message: "A dustbin with this ID is already registered." });
    }

    const bin = new Bin({
      binId: binId.toUpperCase().trim(),
      name: name.trim(),
      binType: binType || "Standard Municipal",
      wasteCategory: wasteCategory || "Mixed / General Waste",
      capacityLiters: capacityLiters ? Number(capacityLiters) : 120,
      internalHeightCm: internalHeightCm ? Number(internalHeightCm) : 100.0,
      address: address.trim(),
      locality: locality ? locality.trim() : "New Town, Kolkata",
      area: area ? area.trim() : "Action Area - III",
      latitude: Number(latitude),
      longitude: Number(longitude),
      hardwareDeviceId: hardwareDeviceId ? hardwareDeviceId.trim() : null,
      assignedOperatorId: assignedOperatorId || null,
      assignedVehicleId: assignedVehicleId || null
    });

    await bin.save();
    res.status(201).json({ message: "Dustbin registered successfully!", bin });
  } catch (error) {
    console.error("Register bin error:", error.message);
    res.status(500).json({ message: "Failed to register dustbin." });
  }
});

// Admin: Update dustbin / allocation
router.put("/:binId", verifyToken, requireRole("admin"), async (req, res) => {
  try {
    const updateData = { ...req.body };
    delete updateData._id;
    delete updateData.binId; // preserve unique ID

    if (updateData.latitude !== undefined) updateData.latitude = Number(updateData.latitude);
    if (updateData.longitude !== undefined) updateData.longitude = Number(updateData.longitude);

    const updated = await Bin.findOneAndUpdate(
      { binId: req.params.binId.toUpperCase() },
      updateData,
      { new: true }
    )
      .populate("assignedOperatorId", "name email phone")
      .populate("assignedVehicleId", "vehicleId registrationNumber")
      .lean();

    if (!updated) {
      return res.status(404).json({ message: "Dustbin not found." });
    }

    res.json({ message: "Dustbin updated successfully.", bin: updated });
  } catch (error) {
    res.status(500).json({ message: "Failed to update dustbin." });
  }
});

// Admin: Delete/Deactivate dustbin
router.delete("/:binId", verifyToken, requireRole("admin"), async (req, res) => {
  try {
    const bin = await Bin.findOneAndUpdate(
      { binId: req.params.binId.toUpperCase() },
      { operationalStatus: "INACTIVE" },
      { new: true }
    );
    if (!bin) return res.status(404).json({ message: "Dustbin not found." });
    res.json({ message: "Dustbin deactivated successfully.", bin });
  } catch (error) {
    res.status(500).json({ message: "Failed to deactivate dustbin." });
  }
});

// Defect Reporting for Field Operators
const IN_MEMORY_DEFECTS = [
  {
    defectId: "DEF-1042",
    binId: "ECO-KOL-003",
    defectType: "Ultrasonic Sonar Jitter",
    severity: "Medium",
    notes: "Sensor reading fluctuated during rain shower. Recalibration scheduled.",
    reportedBy: "Rajesh Kumar (OP-402)",
    createdAt: new Date(Date.now() - 3600000).toISOString(),
    status: "UNDER REVIEW"
  }
];

router.post("/defects", optionalAuth, async (req, res) => {
  try {
    const { binId, defectType, severity, notes, reportedBy } = req.body;
    const defect = {
      defectId: `DEF-${Date.now().toString().slice(-4)}`,
      binId: binId || "ECO-KOL-001",
      defectType: defectType || "Damaged Lid",
      severity: severity || "Medium",
      notes: notes || "Reported during field route inspection.",
      reportedBy: reportedBy || (req.user ? req.user.name : "Rajesh Kumar (Lead Field Tech)"),
      createdAt: new Date().toISOString(),
      status: "LOGGED"
    };
    IN_MEMORY_DEFECTS.unshift(defect);
    res.status(201).json({ message: "Defect report logged successfully.", defect });
  } catch (err) {
    res.status(500).json({ message: "Failed to log defect." });
  }
});

router.get("/defects", async (req, res) => {
  res.json(IN_MEMORY_DEFECTS);
});

module.exports = router;
