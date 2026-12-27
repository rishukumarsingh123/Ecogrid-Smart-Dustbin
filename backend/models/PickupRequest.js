
const mongoose = require("mongoose");

const pickupRequestSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true
    },
    phone: {
      type: String,
      required: true
    },
    address: {
      type: String,
      required: true
    },
    note: {
      type: String,
      default: ""
    },
    status: {
      type: String,
      default: "Requested"
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model(
  "PickupRequest",
  pickupRequestSchema
);
