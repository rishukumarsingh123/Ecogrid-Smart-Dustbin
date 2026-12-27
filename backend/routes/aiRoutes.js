const express = require("express");
const router = express.Router();
const path = require("path");
const fs = require("fs");
const mongoose = require("mongoose");
const upload = require("../middleware/upload");
const { runPythonInference } = require("../services/aiBridge");
const SensorReading = require("../models/SensorReading");
const Bin = require("../models/Bin");
const Complaint = require("../models/Complaint");
const User = require("../models/User");
const Vehicle = require("../models/Vehicle");
const WasteClassificationLog = require("../models/WasteClassificationLog");
const { optionalAuth, verifyToken, requireRole } = require("../middleware/auth");

// 1. Feature 1: AI Waste Prediction
router.post("/predict-fill", async (req, res) => {
  try {
    const { binId, currentFillPercentage, hour, dayOfWeek } = req.body;
    if (currentFillPercentage === undefined) {
      return res.status(400).json({ message: "currentFillPercentage is required." });
    }

    const result = await runPythonInference("fill_predictor", "predict", {
      current_fill: Number(currentFillPercentage),
      hour: hour !== undefined ? Number(hour) : new Date().getHours(),
      day_of_week: dayOfWeek !== undefined ? Number(dayOfWeek) : new Date().getDay()
    });

    result.binId = binId || "ECOGRID_001";
    res.json(result);
  } catch (error) {
    console.error("Fill prediction error:", error.message);
    res.status(500).json({ message: "Failed to generate fill prediction.", error: error.message });
  }
});

// 2. Feature 3: AI Waste Classification with image upload or sample item
router.post("/classify-waste", optionalAuth, upload.single("image"), async (req, res) => {
  try {
    let imagePath = null;
    let imageUrl = null;

    if (req.file) {
      imagePath = req.file.path;
      imageUrl = `/uploads/${req.file.filename}`;
    } else if (req.body && (req.body.sampleName || req.body.sample)) {
      const sample = (req.body.sampleName || req.body.sample).replace(/[^a-zA-Z0-9_-]/g, "");
      const sampleFile = path.join(__dirname, "../..", "frontend", "assets", "samples", `${sample}.png`);
      if (fs.existsSync(sampleFile)) {
        imagePath = sampleFile;
        imageUrl = `/assets/samples/${sample}.png`;
      }
    }

    if (!imagePath) {
      return res.status(400).json({ message: "An image file or sample item is required for waste classification." });
    }

    const result = await runPythonInference("waste_classifier", "classify_image", {
      image_path_or_bytes: imagePath
    });

    if (result.error) {
      return res.status(400).json({ message: result.error });
    }

    // Persist classification log if DB connected
    let logId = "log-" + Date.now();
    if (mongoose.connection && mongoose.connection.readyState === 1) {
      try {
        const log = new WasteClassificationLog({
          userId: req.user ? req.user._id : null,
          imageUrl: imageUrl || "/uploads/sample.png",
          detectedMaterial: result.raw_top_class,
          wasteCategory: result.detected_category,
          confidenceScore: result.confidence_score,
          isUncertain: result.is_uncertain,
          recommendedDisposal: result.disposal_method,
          recommendedBinType: result.recommended_bin_type,
          recyclingGuidance: result.recycling_recommendation,
          safetyInstructions: result.safety_instructions
        });
        await log.save();
        logId = log._id;
      } catch (logErr) {
        console.warn("Log save skipped:", logErr.message);
      }
    }

    res.json({
      ...result,
      imageUrl: imageUrl || "/uploads/sample.png",
      logId
    });
  } catch (error) {
    console.error("Waste classification error:", error.message);
    res.status(500).json({ message: "Failed to classify waste image.", error: error.message });
  }
});

// 3. Feature 4: Odor Anomaly Detection
router.post("/detect-odor-anomaly", async (req, res) => {
  try {
    const { binId, gasValue, recentReadings } = req.body;
    if (gasValue === undefined) {
      return res.status(400).json({ message: "gasValue is required." });
    }

    const result = await runPythonInference("odor_detector", "detect", {
      gas_adc: Number(gasValue),
      recent_readings: recentReadings || []
    });

    result.binId = binId || "ECOGRID_001";
    res.json(result);
  } catch (error) {
    console.error("Odor anomaly error:", error.message);
    res.status(500).json({ message: "Failed to detect odor anomaly.", error: error.message });
  }
});

// 4. Feature 2: Route Optimization
router.post("/optimize-route", async (req, res) => {
  try {
    let { bins, vehicleCapacityKg, depot } = req.body;

    if (!bins || !Array.isArray(bins) || bins.length === 0) {
      if (mongoose.connection && mongoose.connection.readyState === 1) {
        bins = await Bin.find({
          operationalStatus: { $ne: "INACTIVE" },
          $or: [
            { currentFillPercentage: { $gte: 70 } },
            { currentOdorStatus: "HIGH" },
            { operationalStatus: "OVERFLOW" }
          ]
        }).lean();
      } else {
        bins = [
          { binId: "ECO-KOL-003", name: "Eco Park Gate 1", address: "Major Arterial Road, Action Area II", latitude: 22.595430, longitude: 88.468210, currentFillPercentage: 85, currentOdorStatus: "HIGH", capacityLiters: 120 },
          { binId: "ECO-KOL-001", name: "Action Area III Node", address: "Street 789, Action Area III", latitude: 22.560308, longitude: 88.498582, currentFillPercentage: 68, currentOdorStatus: "NORMAL", capacityLiters: 120 }
        ];
      }
    }

    if (!bins || bins.length === 0) {
      return res.json({
        route: [],
        total_distance_km: 0.0,
        estimated_duration_minutes: 0,
        total_bins_serviced: 0,
        message: "No dustbins currently require urgent collection."
      });
    }

    const result = await runPythonInference("route_optimizer", "optimize_route", {
      bins_to_collect: bins,
      vehicle_capacity_kg: vehicleCapacityKg ? Number(vehicleCapacityKg) : 1500.0,
      depot: depot || null
    });

    res.json(result);
  } catch (error) {
    console.error("Route optimization error:", error.message);
    res.status(500).json({ message: "Failed to optimize collection route.", error: error.message });
  }
});

// 5. Feature 6: Hotspot Detection (Uses authentic database records)
router.get("/hotspots", async (req, res) => {
  try {
    let incidentRecords = [];

    if (mongoose.connection && mongoose.connection.readyState === 1) {
      const overflowReadings = await SensorReading.find({
        fillPercentage: { $gte: 80 },
        latitude: { $ne: null },
        longitude: { $ne: null }
      })
        .limit(200)
        .lean();

      const complaints = await Complaint.find({
        latitude: { $ne: null },
        longitude: { $ne: null }
      })
        .limit(200)
        .lean();

      incidentRecords = [
        ...overflowReadings.map((r) => ({
          latitude: r.latitude,
          longitude: r.longitude,
          type: "OVERFLOW",
          timestamp: r.receivedAt
        })),
        ...complaints.map((c) => ({
          latitude: c.latitude,
          longitude: c.longitude,
          type: "COMPLAINT",
          timestamp: c.createdAt
        }))
      ];
    } else {
      incidentRecords = [
        { latitude: 22.560308, longitude: 88.498582, type: "OVERFLOW", timestamp: new Date() },
        { latitude: 22.561200, longitude: 88.499400, type: "OVERFLOW", timestamp: new Date() },
        { latitude: 22.595430, longitude: 88.468210, type: "COMPLAINT", timestamp: new Date() },
        { latitude: 22.596200, longitude: 88.469100, type: "COMPLAINT", timestamp: new Date() }
      ];
    }

    if (incidentRecords.length < 2) {
      return res.json({
        clusters: [],
        total_incidents_analyzed: incidentRecords.length,
        message: "Insufficient operational incident records to form clusters (minimum 2 required)."
      });
    }

    const result = await runPythonInference("hotspot_detector", "detect_hotspots", {
      incident_records: incidentRecords
    });

    res.json(result);
  } catch (error) {
    console.error("Hotspot detection error:", error.message);
    res.status(500).json({ message: "Failed to detect hotspots.", error: error.message });
  }
});

// 6. Feature 7: Predictive Collection Scheduling
router.get("/predictive-schedule", verifyToken, requireRole("admin", "operator"), async (req, res) => {
  try {
    const bins = await Bin.find({ operationalStatus: { $ne: "INACTIVE" } }).lean();
    const operators = await User.find({ role: "operator", isActive: true }).select("-password").lean();
    const vehicles = await Vehicle.find({ status: "ACTIVE" }).lean();

    const urgentBins = [];
    for (const b of bins) {
      const fill = Number(b.currentFillPercentage || 0);
      const odor = String(b.currentOdorStatus || "NORMAL").toUpperCase();

      let h80 = 24.0;
      try {
        const pred = await runPythonInference("fill_predictor", "predict", { current_fill: fill });
        h80 = pred.hours_to_80_percent;
      } catch (err) {
        h80 = fill >= 80 ? 0 : 12;
      }

      if (fill >= 75 || odor === "HIGH" || h80 <= 5.0) {
        urgentBins.push({
          ...b,
          hours_to_full: h80,
          scheduled_reason: fill >= 80 ? "Fill threshold breached (>=80%)" : (
            odor === "HIGH" ? "Odor hazard detected" : `Predicted overflow within ${h80} hours`
          )
        });
      }
    }

    let routePlan = null;
    if (urgentBins.length > 0) {
      routePlan = await runPythonInference("route_optimizer", "optimize_route", {
        bins_to_collect: urgentBins,
        vehicle_capacity_kg: vehicles.length > 0 ? vehicles[0].capacityKg : 1500.0
      });
    }

    res.json({
      schedule_id: "SCH-" + Date.now().toString(36).toUpperCase(),
      generated_at: new Date(),
      total_bins_to_collect: urgentBins.length,
      urgent_bins: urgentBins,
      route_plan: routePlan,
      assigned_operator: operators.length > 0 ? operators[0] : null,
      assigned_vehicle: vehicles.length > 0 ? vehicles[0] : null,
      generation_rationale: `Intelligent scheduling: Identified ${urgentBins.length} bins requiring condition-based pickup.`
    });
  } catch (error) {
    console.error("Predictive schedule error:", error.message);
    res.status(500).json({ message: "Failed to generate predictive schedule.", error: error.message });
  }
});

// 7. Get Model Evaluation Reports (Feature verification metrics)
router.get("/metrics", (req, res) => {
  try {
    const modelsDir = path.join(__dirname, "../../ai_service/models");
    const fillMetrics = JSON.parse(fs.readFileSync(path.join(modelsDir, "fill_predictor_metrics.json"), "utf8"));
    const odorMetrics = JSON.parse(fs.readFileSync(path.join(modelsDir, "odor_anomaly_metrics.json"), "utf8"));
    const wasteMetrics = JSON.parse(fs.readFileSync(path.join(modelsDir, "waste_classifier_metrics.json"), "utf8"));

    res.json({
      fill_predictor: fillMetrics,
      odor_anomaly: odorMetrics,
      waste_classifier: wasteMetrics
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to read model evaluation metrics." });
  }
});

module.exports = router;
