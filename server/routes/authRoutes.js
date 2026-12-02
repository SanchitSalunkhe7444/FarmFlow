
const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const Worker = require("../models/Worker");

const router = express.Router();

// Worker Registration
router.post("/register", async (req, res) => {
  try {
    const { name, email, password, phone, dailyWage } = req.body;

    if (!name || !email || !password || !phone) {
      return res.status(400).json({
        message: "Please fill all required fields",
      });
    }

    const existingWorker = await Worker.findOne({ email });

    if (existingWorker) {
      return res.status(409).json({
        message: "Email already registered",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const worker = await Worker.create({
      name,
      email,
      password: hashedPassword,
      phone,
      dailyWage: dailyWage || 0,
      role: "worker",
    });

    res.status(201).json({
      message: "Worker registered successfully",
      worker: {
        id: worker._id,
        name: worker.name,
        email: worker.email,
        role: worker.role,
      },
    });
  } catch (error) {
    res.status(500).json({
      message: "Registration failed",
      error: error.message,
    });
  }
});

// Login
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const worker = await Worker.findOne({ email });

    if (!worker || !worker.isActive) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    const isMatch = await bcrypt.compare(
      password,
      worker.password
    );

    if (!isMatch) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    const token = jwt.sign(
      {
        id: worker._id,
        role: worker.role,
      },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.status(200).json({
      message: "Login successful",
      token,
      worker: {
        id: worker._id,
        name: worker.name,
        email: worker.email,
        role: worker.role,
      },
    });
  } catch (error) {
    res.status(500).json({
      message: "Login failed",
      error: error.message,
    });
  }
});

module.exports = router;
