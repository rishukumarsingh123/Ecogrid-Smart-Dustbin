const express = require("express");
const router = express.Router();
const Transaction = require("../models/Transaction");
const PickupRequest = require("../models/PickupRequest");
const { verifyToken, requireRole } = require("../middleware/auth");

// Get transactions (Citizen sees theirs, Admin sees all)
router.get("/", verifyToken, async (req, res) => {
  try {
    const query = req.user.role === "admin" ? {} : { userId: req.user._id };
    const transactions = await Transaction.find(query)
      .populate("userId", "name email phone")
      .populate("pickupRequestId", "requestId address wasteCategory")
      .sort({ createdAt: -1 })
      .lean();
    res.json(transactions);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch transactions." });
  }
});

// Citizen: Record payment / generate receipt for pickup
router.post("/", verifyToken, async (req, res) => {
  try {
    const { pickupRequestId, amount, paymentMethod } = req.body;

    if (!amount) {
      return res.status(400).json({ message: "Amount is required." });
    }

    let pickup = null;
    if (pickupRequestId) {
      pickup = await PickupRequest.findById(pickupRequestId);
    }

    const transaction = new Transaction({
      userId: req.user._id,
      pickupRequestId: pickup ? pickup._id : null,
      amount: Number(amount),
      paymentMethod: paymentMethod || "UPI",
      paymentStatus: "SUCCESS",
      gatewayReference: "ECO-PAY-" + Math.floor(100000 + Math.random() * 900000),
      notes: pickup ? `Payment for Waste Pickup ${pickup.requestId}` : "Municipal sanitation contribution"
    });

    await transaction.save();

    res.status(201).json({
      message: "Payment processed and receipt generated.",
      transaction
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to process transaction." });
  }
});

module.exports = router;
