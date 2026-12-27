const mongoose = require("mongoose");

const vehicleSchema = new mongoose.Schema(
  {
    vehicleId: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      index: true
    },
    registrationNumber: {
      type: String,
      required: true,
      unique: true
    },
    model: {
      type: String,
      default: "Electric Waste Tipper"
    },
    capacityKg: {
      type: Number,
      default: 1500
    },
    assignedOperatorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    },
    fuelType: {
      type: String,
      enum: ["Electric", "CNG", "Diesel"],
      default: "Electric"
    },
    status: {
      type: String,
      enum: ["ACTIVE", "MAINTENANCE", "STANDBY", "OUT_OF_SERVICE"],
      default: "ACTIVE"
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("Vehicle", vehicleSchema);
