const express = require("express");
const router = express.Router();
const Notification = require("../models/Notification");
const { verifyToken } = require("../middleware/auth");

// Get notifications for authenticated user
router.get("/", verifyToken, async (req, res) => {
  try {
    const notifications = await Notification.find({ recipientId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(50)
      .lean();
    const unreadCount = await Notification.countDocuments({ recipientId: req.user._id, isRead: false });

    res.json({ notifications, unreadCount });
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch notifications." });
  }
});

// Mark single notification as read
router.put("/:id/read", verifyToken, async (req, res) => {
  try {
    await Notification.updateOne({ _id: req.params.id, recipientId: req.user._id }, { isRead: true });
    res.json({ message: "Notification marked as read." });
  } catch (error) {
    res.status(500).json({ message: "Failed to update notification." });
  }
});

// Mark all as read
router.put("/read-all", verifyToken, async (req, res) => {
  try {
    await Notification.updateMany({ recipientId: req.user._id, isRead: false }, { isRead: true });
    res.json({ message: "All notifications marked as read." });
  } catch (error) {
    res.status(500).json({ message: "Failed to mark all as read." });
  }
});

module.exports = router;
