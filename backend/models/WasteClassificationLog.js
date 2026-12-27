const mongoose = require("mongoose");

const wasteClassificationLogSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    },
    imageUrl: {
      type: String,
      required: true
    },
    imageHash: {
      type: String,
      default: null
    },
    detectedMaterial: {
      type: String,
      required: true
    },
    wasteCategory: {
      type: String,
      required: true,
      index: true
    },
    confidenceScore: {
      type: Number,
      required: true
    },
    isUncertain: {
      type: Boolean,
      default: false
    },
    recommendedDisposal: {
      type: String,
      required: true
    },
    recommendedBinType: {
      type: String,
      required: true
    },
    recyclingGuidance: {
      type: String,
      default: ""
    },
    safetyInstructions: {
      type: String,
      default: ""
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("WasteClassificationLog", wasteClassificationLogSchema);
