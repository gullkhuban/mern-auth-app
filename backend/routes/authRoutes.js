const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();



router.post("/register", async (req, res) => {
  const { username, email, password } = req.body;

  console.log("Register attempt:", { username, email });

  if (!username || !email || !password)
    return res.status(400).json({ msg: "All fields required" });

  try {
    const existingUser = await User.findOne({
      $or: [{ email: email.toLowerCase() }, { username }]
    });

    if (existingUser) {
      if (existingUser.email === email.toLowerCase()) {
        return res.status(400).json({ msg: "Email already registered" });
      }
      return res.status(400).json({ msg: "Username already taken" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = new User({
      username: username.trim(),
      email: email.toLowerCase().trim(),
      password: hashedPassword
    });

    const savedUser = await user.save();
    console.log("User registered:", savedUser._id, email.toLowerCase());
    res.json({ msg: "User registered successfully" });
  } catch (err) {
    console.error("Register error:", err);
    res.status(500).json({ msg: "Server error: " + err.message });
  }
});

router.post("/login", async (req, res) => {
  console.log("Received request body:", req.body);
  console.log("Request headers:", req.headers);

  const { email, password } = req.body;

  console.log("Login attempt:", { email, password: password ? "***" : "missing" });

  if (!email || !password) {
    console.log("Missing credentials - email:", email, "password:", password);
    return res.status(400).json({ msg: "Email and password required" });
  }

  try {
    const user = await User.findOne({ email: email.toLowerCase().trim() });

    if (!user) {
      console.log("User not found:", email);
      return res.status(400).json({ msg: "Invalid credentials" });
    }

    console.log("User found, comparing passwords...");
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      console.log("Password mismatch for:", email);
      return res.status(400).json({ msg: "Invalid credentials" });
    }

    console.log("Password matched, generating token...");
    const token = jwt.sign(
      { id: user._id },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    console.log("Login successful for:", email);
    res.json({ token });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ msg: "Server error: " + err.message });
  }
});

// DEBUG: return all users (without passwords) - for debugging only
router.get("/debug-users", async (req, res) => {
  try {
    const users = await User.find().select("-password");
    res.json(users);
  } catch (err) {
    res.status(500).json({ msg: "Error: " + err.message });
  }
});

// CLEANUP ENDPOINT - Delete all users (for testing only)
router.delete("/cleanup", async (req, res) => {
  try {
    await User.deleteMany({});
    res.json({ msg: "All users deleted" });
  } catch (err) {
    res.status(500).json({ msg: "Error: " + err.message });
  }
});

module.exports = router;
