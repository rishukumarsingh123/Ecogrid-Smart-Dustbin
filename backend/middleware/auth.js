const jwt = require("jsonwebtoken");
const User = require("../models/User");

const JWT_SECRET = process.env.JWT_SECRET || "ecogrid-production-secret-key-kolkata-2026";

async function verifyToken(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Authentication required. Bearer token missing." });
  }

  const token = authHeader.split(" ")[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    let user = null;
    const mongoose = require("mongoose");
    if (mongoose.connection && mongoose.connection.readyState === 1) {
      try {
        user = await User.findById(decoded.id).select("-password").lean();
      } catch (err) {
        user = null;
      }
    }
    if (!user && decoded.id) {
      user = {
        _id: decoded.id,
        id: decoded.id,
        role: decoded.role || "citizen",
        name: decoded.name || "EcoGrid User",
        email: decoded.email || "user@ecogrid.city",
        isActive: true
      };
    }
    if (!user) {
      return res.status(401).json({ message: "User account no longer exists." });
    }
    if (!user.isActive) {
      return res.status(403).json({ message: "Account has been deactivated." });
    }
    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({ message: "Invalid or expired authentication token." });
  }
}

function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: "Authentication required." });
    }
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        message: `Forbidden. Role '${req.user.role}' is not authorized. Required: [${roles.join(", ")}]`
      });
    }
    next();
  };
}

async function optionalAuth(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    req.user = null;
    return next();
  }
  const token = authHeader.split(" ")[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    let user = null;
    const mongoose = require("mongoose");
    if (mongoose.connection && mongoose.connection.readyState === 1) {
      try {
        user = await User.findById(decoded.id).select("-password").lean();
      } catch (err) {
        user = null;
      }
    }
    if (!user && decoded.id) {
      user = {
        _id: decoded.id,
        id: decoded.id,
        role: decoded.role || "citizen",
        name: decoded.name || "EcoGrid User",
        email: decoded.email || "user@ecogrid.city",
        isActive: true
      };
    }
    req.user = user;
  } catch {
    req.user = null;
  }
  next();
}

module.exports = {
  verifyToken,
  requireRole,
  optionalAuth,
  JWT_SECRET
};
