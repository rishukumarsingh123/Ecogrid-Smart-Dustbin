const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema(
  {
    recipientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
    role: {
      type: String,
      enum: ["admin", "operator", "citizen"],
      required: true,
      index: true
    },
    title: {
      type: String,
      required: true
    },
    message: {
      type: String,
      required: true
    },
    type: {
      type: String,
      enum: [
        "PICKUP_SUBMITTED",
        "PICKUP_APPROVED",
        "OPERATOR_ASSIGNED",
        "COLLECTION_EN_ROUTE",
        "COLLECTION_COMPLETED",
        "COMPLAINT_UPDATE",
        "OVERFLOW_ALERT",
        "ODOR_ANOMALY",
        "SCHEDULE_UPDATE",
        "SYSTEM_ALERT"
      ],
      default: "SYSTEM_ALERT"
    },
    isRead: {
      type: Boolean,
      default: false,
      index: true
    },
    referenceId: {
      type: String,
      default: null
    },
    referenceModel: {
      type: String,
      default: null
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("Notification", notificationSchema);
