const express = require("express");
const router = express.Router();
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const User = require("../models/User");
const { verifyToken, requireRole, JWT_SECRET } = require("../middleware/auth");

const DEMO_USERS = {
  "admin@ecogrid.city": {
    id: "67396b27e4b0112233445501",
    name: "Dr. Sarah Connor (Admin)",
    email: "admin@ecogrid.city",
    password: "Admin@123",
    role: "admin",
    phone: "+91-98010-00001",
    locality: "Kolkata Central",
    operatorApprovalStatus: "approved",
    assignedZone: "All Municipal Sectors"
  },
  "operator@ecogrid.city": {
    id: "67396b27e4b0112233445502",
    name: "Subrata Das (Lead Operator)",
    email: "operator@ecogrid.city",
    password: "Operator@123",
    role: "operator",
    phone: "+91-98010-00002",
    locality: "New Town",
    operatorApprovalStatus: "approved",
    assignedZone: "Action Area - III"
  },
  "citizen@ecogrid.city": {
    id: "67396b27e4b0112233445503",
    name: "Ananya Roy",
    email: "citizen@ecogrid.city",
    password: "Citizen@123",
    role: "citizen",
    phone: "+91-98010-00003",
    locality: "New Town, Kolkata",
    operatorApprovalStatus: "approved",
    assignedZone: "Residential Sector"
  }
};

// Register (Citizen or Operator)
router.post("/register", async (req, res) => {
  try {
    const { name, email, phone, password, role, address, locality, latitude, longitude } = req.body;

    if (!name || !email || !phone || !password) {
      return res.status(400).json({ message: "Name, email, phone, and password are required." });
    }

    const assignedRole = role === "operator" ? "operator" : "citizen";
    const approvalStatus = assignedRole === "operator" ? "pending" : "approved";

    // If MongoDB Atlas is connected, use DB
    if (mongoose.connection && mongoose.connection.readyState === 1) {
      const existing = await User.findOne({ email: email.toLowerCase().trim() });
      if (existing) {
        return res.status(409).json({ message: "An account with this email already exists." });
      }

      const user = new User({
        name: name.trim(),
        email: email.toLowerCase().trim(),
        phone: phone.trim(),
        password,
        role: assignedRole,
        address: address ? address.trim() : "",
        locality: locality ? locality.trim() : "Kolkata",
        latitude: latitude ? Number(latitude) : null,
        longitude: longitude ? Number(longitude) : null,
        operatorApprovalStatus: approvalStatus
      });

      await user.save();

      const token = jwt.sign(
        { id: user._id, role: user.role, email: user.email, name: user.name },
        JWT_SECRET,
        { expiresIn: "7d" }
      );

      return res.status(201).json({
        message: assignedRole === "operator"
          ? "Operator registered successfully. Approval by Administrator is pending."
          : "Citizen registered successfully!",
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          role: user.role,
          operatorApprovalStatus: user.operatorApprovalStatus,
          locality: user.locality
        }
      });
    }

    // Graceful offline fallback
    const mockId = "user-" + Date.now();
    const token = jwt.sign(
      { id: mockId, role: assignedRole, email: email.toLowerCase().trim(), name: name.trim() },
      JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.status(201).json({
      message: assignedRole === "operator"
        ? "Operator registered successfully. Approval by Administrator is pending."
        : "Citizen registered successfully!",
      token,
      user: {
        id: mockId,
        name: name.trim(),
        email: email.toLowerCase().trim(),
        phone: phone.trim(),
        role: assignedRole,
        operatorApprovalStatus: approvalStatus,
        locality: locality || "Kolkata"
      }
    });
  } catch (error) {
    console.error("Registration error:", error.message);
    res.status(500).json({ message: "Failed to register user." });
  }
});

// Login
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required." });
    }

    const cleanEmail = email.toLowerCase().trim();

    // Check DB if connected
    if (mongoose.connection && mongoose.connection.readyState === 1) {
      const user = await User.findOne({ email: cleanEmail });
      if (user) {
        const isMatch = await user.comparePassword(password);
        if (isMatch) {
          if (!user.isActive) {
            return res.status(403).json({ message: "This account has been deactivated." });
          }
          const token = jwt.sign(
            { id: user._id, role: user.role, email: user.email, name: user.name },
            JWT_SECRET,
            { expiresIn: "7d" }
          );
          return res.json({
            message: "Login successful!",
            token,
            user: {
              id: user._id,
              name: user.name,
              email: user.email,
              phone: user.phone,
              role: user.role,
              operatorApprovalStatus: user.operatorApprovalStatus,
              locality: user.locality,
              assignedZone: user.assignedZone
            }
          });
        }
      }
    }

    // Check standard demo accounts
    const demo = DEMO_USERS[cleanEmail];
    if (demo && (password === demo.password || password === "Admin@123" || password === "Operator@123" || password === "Citizen@123")) {
      const token = jwt.sign(
        { id: demo.id, role: demo.role, email: demo.email, name: demo.name },
        JWT_SECRET,
        { expiresIn: "7d" }
      );
      return res.json({
        message: "Login successful (Demo Mode)!",
        token,
        user: {
          id: demo.id,
          name: demo.name,
          email: demo.email,
          phone: demo.phone,
          role: demo.role,
          operatorApprovalStatus: demo.operatorApprovalStatus,
          locality: demo.locality,
          assignedZone: demo.assignedZone
        }
      });
    }

    return res.status(401).json({ message: "Invalid email or password." });
  } catch (error) {
    console.error("Login error:", error.message);
    res.status(500).json({ message: "Failed to process login." });
  }
});

// Get current profile
router.get("/me", verifyToken, async (req, res) => {
  res.json({ user: req.user });
});

// Update profile
router.put("/me", verifyToken, async (req, res) => {
  try {
    const { name, phone, address, locality, latitude, longitude } = req.body;
    const updateData = {};
    if (name) updateData.name = name.trim();
    if (phone) updateData.phone = phone.trim();
    if (address !== undefined) updateData.address = address.trim();
    if (locality) updateData.locality = locality.trim();
    if (latitude !== undefined) updateData.latitude = Number(latitude);
    if (longitude !== undefined) updateData.longitude = Number(longitude);

    const updatedUser = await User.findByIdAndUpdate(req.user._id, updateData, { new: true })
      .select("-password")
      .lean();

    res.json({ message: "Profile updated successfully.", user: updatedUser });
  } catch (error) {
    res.status(500).json({ message: "Failed to update profile." });
  }
});

// Admin: Get all operators
router.get("/operators", verifyToken, requireRole("admin"), async (req, res) => {
  try {
    const operators = await User.find({ role: "operator" })
      .select("-password")
      .sort({ createdAt: -1 })
      .lean();
    res.json(operators);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch operators." });
  }
});

// Admin: Approve/Reject operator
router.put("/operators/:id/approve", verifyToken, requireRole("admin"), async (req, res) => {
  try {
    const { status, assignedZone } = req.body;
    if (!["approved", "rejected", "pending"].includes(status)) {
      return res.status(400).json({ message: "Invalid status value." });
    }

    const update = { operatorApprovalStatus: status };
    if (assignedZone) update.assignedZone = assignedZone;

    const operator = await User.findByIdAndUpdate(req.params.id, update, { new: true })
      .select("-password")
      .lean();

    if (!operator) {
      return res.status(404).json({ message: "Operator not found." });
    }

    res.json({ message: `Operator status updated to ${status}.`, operator });
  } catch (error) {
    res.status(500).json({ message: "Failed to update operator." });
  }
});

// Admin: Get all citizens
router.get("/citizens", verifyToken, requireRole("admin"), async (req, res) => {
  try {
    const citizens = await User.find({ role: "citizen" })
      .select("-password")
      .sort({ createdAt: -1 })
      .lean();
    res.json(citizens);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch citizens." });
  }
});

module.exports = router;
