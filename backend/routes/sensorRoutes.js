const express = require("express");
const router = express.Router();
const mongoose = require("mongoose");
const SensorReading = require("../models/SensorReading");
const Bin = require("../models/Bin");
const Notification = require("../models/Notification");
const { THRESHOLDS } = require("../config/constants");

// In-memory cache for ultra-fast response without MongoDB buffering delay
let inMemoryLatest = {
  binId: "ECO-KOL-001",
  fillPercentage: 35.0,
  garbageDistance: 52.0,
  gasValue: 110,
  odorStatus: "NORMAL",
  lidStatus: "CLOSED",
  personDistance: 45.0,
  latitude: 22.560308,
  longitude: 88.498582,
  satellites: 6,
  altitude: 12.4,
  gpsValid: true,
  receivedAt: new Date()
};

let inMemoryHistory = [
  { ...inMemoryLatest },
  {
    binId: "ECO-KOL-001",
    fillPercentage: 32.5,
    garbageDistance: 54.0,
    gasValue: 105,
    odorStatus: "NORMAL",
    lidStatus: "CLOSED",
    receivedAt: new Date(Date.now() - 300000)
  },
  {
    binId: "ECO-KOL-001",
    fillPercentage: 29.0,
    garbageDistance: 57.0,
    gasValue: 98,
    odorStatus: "NORMAL",
    lidStatus: "CLOSED",
    receivedAt: new Date(Date.now() - 600000)
  }
];

// Helper to export cache update
function updateLatestInMemory(data) {
  inMemoryLatest = { ...inMemoryLatest, ...data, receivedAt: new Date() };
  inMemoryHistory.unshift({ ...inMemoryLatest });
  if (inMemoryHistory.length > 50) inMemoryHistory.pop();
}

// 1. GET /latest - Preserves legacy route + multi-bin support
router.get("/latest", async (req, res) => {
  try {
    const { binId } = req.query;

    if (mongoose.connection && mongoose.connection.readyState === 1) {
      const query = binId ? { binId: binId.toUpperCase() } : {};
      const reading = await SensorReading.findOne(query)
        .sort({ receivedAt: -1 })
        .lean();

      if (reading) {
        return res.json(reading);
      }
    }

    // Instant in-memory fallback
    res.json(inMemoryLatest);
  } catch (error) {
    res.json(inMemoryLatest);
  }
});

// 2. GET /history - Preserves legacy route + query limits & bin filtering
router.get("/history", async (req, res) => {
  try {
    const limit = Math.min(
      Math.max(parseInt(req.query.limit, 10) || 50, 1),
      500
    );

    const { binId } = req.query;

    if (mongoose.connection && mongoose.connection.readyState === 1) {
      const query = binId ? { binId: binId.toUpperCase() } : {};
      const readings = await SensorReading.find(query)
        .sort({ receivedAt: -1 })
        .limit(limit)
        .lean();

      if (readings && readings.length > 0) {
        return res.json(readings);
      }
    }

    res.json(inMemoryHistory.slice(0, limit));
  } catch (error) {
    res.json(inMemoryHistory);
  }
});

// 3. POST /ingest - HTTP Ingestion from ESP32 over Wi-Fi
router.post("/ingest", async (req, res) => {
  try {
    const data = req.body;
    if (!data || !data.binId) {
      return res.status(400).json({ message: "Payload must contain binId." });
    }

    const binId = String(data.binId).toUpperCase().trim();

    // Verify bin exists or auto-register if hardware connected
    let bin = await Bin.findOne({ binId });
    if (!bin) {
      // Create active bin record for this device
      bin = new Bin({
        binId,
        name: `Smart Bin ${binId}`,
        latitude: data.latitude || 22.560308,
        longitude: data.longitude || 88.498582,
        address: "Kolkata IoT Deployment Site",
        locality: "New Town",
        operationalStatus: "ACTIVE"
      });
      await bin.save();
    }

    const fill = data.fillPercentage !== undefined && data.fillPercentage !== null
      ? Math.max(0, Math.min(100, Number(data.fillPercentage)))
      : null;

    const gas = data.gasValue !== undefined && data.gasValue !== null
      ? Number(data.gasValue)
      : null;

    let garbageStatus = "LOW";
    if (fill !== null) {
      if (fill >= THRESHOLDS.FILL_CRITICAL) garbageStatus = "FULL";
      else if (fill >= THRESHOLDS.FILL_OVERFLOW) garbageStatus = "ALMOST FULL";
      else if (fill >= THRESHOLDS.FILL_WARNING) garbageStatus = "MEDIUM";
      else garbageStatus = "LOW";
    }

    const odorStatus = (gas !== null && gas >= THRESHOLDS.ODOR_HIGH_ADC) ? "HIGH" : "NORMAL";

    const reading = new SensorReading({
      binId,
      personDistance: data.personDistance ?? null,
      lidStatus: data.lidStatus || "UNKNOWN",
      garbageDistance: data.garbageDistance ?? null,
      fillPercentage: fill,
      garbageStatus,
      gasValue: gas,
      odorStatus,
      gpsValid: data.gpsValid ?? false,
      latitude: data.latitude ?? bin.latitude,
      longitude: data.longitude ?? bin.longitude,
      satellites: data.satellites ?? 0,
      altitude: data.altitude ?? null,
      batteryLevel: data.batteryLevel ?? 100
    });

    await reading.save();

    // Update current Bin status
    bin.currentFillPercentage = fill ?? bin.currentFillPercentage;
    bin.currentGasValue = gas ?? bin.currentGasValue;
    bin.currentOdorStatus = odorStatus;
    bin.lastReadingAt = new Date();

    if (fill >= THRESHOLDS.FILL_OVERFLOW) {
      bin.operationalStatus = "OVERFLOW";
    } else if (odorStatus === "HIGH") {
      bin.maintenanceStatus = "CLEANING_DUE";
    } else {
      bin.operationalStatus = "ACTIVE";
    }
    await bin.save();

    // Always update live in-memory telemetry immediately
    updateLatestInMemory({
      binId,
      fillPercentage: fill,
      garbageDistance: data.garbageDistance ?? null,
      gasValue: gas,
      odorStatus,
      lidStatus: data.lidStatus || "CLOSED",
      personDistance: data.personDistance ?? null,
      latitude: data.latitude ?? (bin ? bin.latitude : 22.560308),
      longitude: data.longitude ?? (bin ? bin.longitude : 88.498582),
      satellites: data.satellites ?? 6,
      altitude: data.altitude ?? 12.4,
      gpsValid: data.gpsValid ?? true
    });

    res.status(201).json({
      status: "success",
      message: "Telemetry ingested successfully.",
      binId,
      fillPercentage: fill,
      odorStatus,
      receivedAt: reading.receivedAt
    });
  } catch (error) {
    console.error("Sensor ingestion error:", error.message);
    res.status(500).json({ message: "Failed to ingest telemetry." });
  }
});

module.exports = router;
module.exports.updateLatestInMemory = updateLatestInMemory;
