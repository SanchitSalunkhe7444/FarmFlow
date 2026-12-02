
const express = require("express");
const Worker = require("../models/Worker");

const router = express.Router();

// Get All Workers
router.get("/", async (req, res) => {
  try {
    const workers = await Worker.find({ role: "worker" })
      .select("-password")
      .sort({ createdAt: -1 });

    res.status(200).json({
      message: "Workers fetched successfully",
      workers,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch workers",
      error: error.message,
    });
  }
});

// Update Worker
router.put("/:id", async (req, res) => {
  try {
    const { name, email, phone, dailyWage, isActive } = req.body;

    const worker = await Worker.findOneAndUpdate(
      { _id: req.params.id, role: "worker" },
      { name, email, phone, dailyWage, isActive },
      { new: true, runValidators: true }
    ).select("-password");

    if (!worker) {
      return res.status(404).json({
        message: "Worker not found",
      });
    }

    res.status(200).json({
      message: "Worker updated successfully",
      worker,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to update worker",
      error: error.message,
    });
  }
});

// Delete Worker
router.delete("/:id", async (req, res) => {
  try {
    const worker = await Worker.findOneAndDelete({
      _id: req.params.id,
      role: "worker",
    });

    if (!worker) {
      return res.status(404).json({
        message: "Worker not found",
      });
    }

    res.status(200).json({
      message: "Worker deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to delete worker",
      error: error.message,
    });
  }
});

module.exports = router;
