const mongoose = require("mongoose");

const binSchema = new mongoose.Schema(
  {
    binId: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
      index: true
    },
    name: {
      type: String,
      required: true,
      trim: true
    },
    binType: {
      type: String,
      enum: ["Standard Municipal", "Smart IoT Compact", "Solar Compactor", "Community Drop-off"],
      default: "Standard Municipal"
    },
    wasteCategory: {
      type: String,
      enum: [
        "Organic / Biodegradable Waste",
        "Plastic Waste",
        "Paper and Cardboard",
        "Metal Waste",
        "Glass Waste",
        "E-Waste",
        "Hazardous Waste",
        "Sanitary and Biomedical",
        "Textile Waste",
        "Construction and Demolition",
        "Mixed / General Waste"
      ],
      default: "Mixed / General Waste"
    },
    capacityLiters: {
      type: Number,
      default: 120
    },
    internalHeightCm: {
      type: Number,
      default: 100.0 // Default reference height H
    },
    address: {
      type: String,
      required: true
    },
    locality: {
      type: String,
      default: "New Town, Kolkata"
    },
    area: {
      type: String,
      default: "Action Area - III"
    },
    latitude: {
      type: Number,
      required: true
    },
    longitude: {
      type: Number,
      required: true
    },
    hardwareDeviceId: {
      type: String,
      default: null,
      index: true
    },
    deviceToken: {
      type: String,
      default: () => "ECO-" + Math.random().toString(36).substring(2, 10).toUpperCase()
    },
    assignedOperatorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
      index: true
    },
    assignedVehicleId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Vehicle",
      default: null
    },
    currentFillPercentage: {
      type: Number,
      default: 0
    },
    currentGasValue: {
      type: Number,
      default: 0
    },
    currentOdorStatus: {
      type: String,
      default: "NORMAL"
    },
    lastReadingAt: {
      type: Date,
      default: null
    },
    operationalStatus: {
      type: String,
      enum: ["ACTIVE", "INACTIVE", "MAINTENANCE_REQUIRED", "OVERFLOW", "OFFLINE"],
      default: "ACTIVE"
    },
    maintenanceStatus: {
      type: String,
      enum: ["OK", "CLEANING_DUE", "SENSOR_FAULT", "DAMAGED_LID"],
      default: "OK"
    }
  },
  {
    timestamps: true
  }
);

binSchema.index({ latitude: 1, longitude: 1 });

module.exports = mongoose.model("Bin", binSchema);
