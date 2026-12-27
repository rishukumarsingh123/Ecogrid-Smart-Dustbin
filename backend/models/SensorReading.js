
const mongoose = require("mongoose");

const sensorReadingSchema = new mongoose.Schema({
  binId: {
    type: String,
    required: true,
    default: "ECOGRID_001"
  },

  personDistance: {
    type: Number,
    default: null
  },

  lidStatus: {
    type: String,
    default: "UNKNOWN"
  },

  garbageDistance: {
    type: Number,
    default: null
  },

  fillPercentage: {
    type: Number,
    default: null
  },

  garbageStatus: {
    type: String,
    default: "UNKNOWN"
  },

  gasValue: {
    type: Number,
    default: null
  },

  odorStatus: {
    type: String,
    default: "UNKNOWN"
  },

  gpsValid: {
    type: Boolean,
    default: false
  },

  latitude: {
    type: Number,
    default: null
  },

  longitude: {
    type: Number,
    default: null
  },

  satellites: {
    type: Number,
    default: 0
  },

  altitude: {
    type: Number,
    default: null
  },

  receivedAt: {
    type: Date,
    default: Date.now,
    expires: 86400
  }

});

// Automatically delete documents 24 hours after receivedAt.
sensorReadingSchema.index(
  { receivedAt: 1 },
  { expireAfterSeconds: 86400 }
);

module.exports = mongoose.model(
  "SensorReading",
  sensorReadingSchema
);
