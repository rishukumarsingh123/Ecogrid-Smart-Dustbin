const mongoose = require("mongoose");

const collectionScheduleSchema = new mongoose.Schema(
  {
    scheduleId: {
      type: String,
      unique: true,
      index: true,
      default: () => "SCH-" + Date.now().toString(36).toUpperCase()
    },
    assignedOperatorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
    assignedVehicleId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Vehicle",
      default: null
    },
    binsToCollect: [
      {
        binId: { type: String, required: true },
        sequenceOrder: { type: Number, default: 1 },
        fillAtDispatch: { type: Number, default: 0 },
        isCollected: { type: Boolean, default: false },
        collectedAt: { type: Date, default: null }
      }
    ],
    totalDistanceKm: {
      type: Number,
      default: 0
    },
    estimatedDurationMinutes: {
      type: Number,
      default: 0
    },
    status: {
      type: String,
      enum: ["SCHEDULED", "IN_PROGRESS", "COMPLETED", "CANCELLED"],
      default: "SCHEDULED",
      index: true
    },
    scheduledDate: {
      type: Date,
      required: true
    },
    aiGenerated: {
      type: Boolean,
      default: false
    },
    optimizationReason: {
      type: String,
      default: ""
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("CollectionSchedule", collectionScheduleSchema);
