console.log("Server file started");

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const User = require("./models/User");

const app = express();

// Middleware
app.use(cors({
  origin: "http://localhost:3000",
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);

// Database connection
mongoose
  .connect(process.env.MONGO_URI)
  .then(async () => {
    console.log("MongoDB Connected😁🎉");
    // Clear all users on startup
    await User.deleteMany({});
    console.log("Database cleared - ready for fresh registration");
  })
  .catch(err => console.log("MongoDB connection error:", err));

app.listen(5000, () => {
  console.log("Server running on port 5000");
});

// Cleanup route
app.get("/api/auth/cleanup", (req, res) => {
  // Your cleanup logic here
  res.send("Cleanup route");
});
