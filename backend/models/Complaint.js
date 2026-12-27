const mongoose = require("mongoose");

const complaintSchema = new mongoose.Schema(
  {
    complaintId: {
      type: String,
      unique: true,
      index: true,
      default: () => "CMP-" + Date.now().toString(36).toUpperCase() + "-" + Math.floor(1000 + Math.random() * 9000)
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
    category: {
      type: String,
      enum: [
        "Overflowing Dustbin",
        "Illegal Dumping",
        "Damaged Dustbin",
        "Abnormal Odor / Hazardous Fumes",
        "Incorrect Waste Segregation",
        "Uncollected Waste",
        "Missed Collection",
        "Inaccessible Collection Point",
        "Other Service Issue"
      ],
      required: true
    },
    description: {
      type: String,
      required: true
    },
    photoUrl: {
      type: String,
      default: null
    },
    address: {
      type: String,
      required: true
    },
    locality: {
      type: String,
      default: "New Town"
    },
    latitude: {
      type: Number,
      default: null
    },
    longitude: {
      type: Number,
      default: null
    },
    relatedBinId: {
      type: String,
      default: null
    },
    severity: {
      type: String,
      enum: ["LOW", "MEDIUM", "HIGH", "CRITICAL"],
      default: "MEDIUM"
    },
    // Status tracking:
    // Submitted -> Under Review -> Verified -> Assigned -> Investigation in Progress ->
    // Action Required -> Resolution in Progress -> Resolved -> Closed (or Rejected / Duplicate / Reopened)
    status: {
      type: String,
      default: "Submitted",
      index: true
    },
    assignedOperatorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
      index: true
    },
    adminRemarks: {
      type: String,
      default: ""
    },
    resolutionNotes: {
      type: String,
      default: ""
    },
    resolutionEvidencePhoto: {
      type: String,
      default: null
    },
    closedAt: {
      type: Date,
      default: null
    },
    statusTimeline: [
      {
        status: { type: String, required: true },
        timestamp: { type: Date, default: Date.now },
        updatedBy: { type: String, default: "Citizen" },
        remarks: { type: String, default: "" },
        evidencePhoto: { type: String, default: null }
      }
    ]
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("Complaint", complaintSchema);
