const mongoose = require("mongoose");

const transactionSchema = new mongoose.Schema(
  {
    transactionId: {
      type: String,
      unique: true,
      index: true,
      default: () => "TXN-" + Date.now().toString(36).toUpperCase() + "-" + Math.floor(1000 + Math.random() * 9000)
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
    pickupRequestId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "PickupRequest",
      default: null,
      index: true
    },
    amount: {
      type: Number,
      required: true
    },
    currency: {
      type: String,
      default: "INR"
    },
    paymentMethod: {
      type: String,
      enum: ["UPI", "Net Banking", "Card", "Cash On Collection", "Municipal Waiver"],
      default: "UPI"
    },
    paymentStatus: {
      type: String,
      enum: ["PENDING", "SUCCESS", "FAILED", "REFUNDED", "WAIVED"],
      default: "PENDING",
      index: true
    },
    gatewayReference: {
      type: String,
      default: null
    },
    receiptNumber: {
      type: String,
      default: () => "REC-" + Date.now().toString()
    },
    notes: {
      type: String,
      default: ""
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("Transaction", transactionSchema);
