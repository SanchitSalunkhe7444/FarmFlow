
const express = require("express");
const Wage = require("../models/Wage");
const Worker = require("../models/Worker");
const Attendance = require("../models/Attendance");

const router = express.Router();

// Generate Monthly Wages
router.post("/generate", async (req, res) => {
  try {
    const { month, year } = req.body;

    if (!month || !year || month < 1 || month > 12) {
      return res.status(400).json({
        message: "Valid month and year are required",
      });
    }

    const workers = await Worker.find({
      role: "worker",
      isActive: true,
    });

    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 1);

    const results = [];

    for (const worker of workers) {
      const attendanceRecords = await Attendance.find({
        worker: worker._id,
        date: { $gte: startDate, $lt: endDate },
      });

      const presentDays = attendanceRecords.reduce((total, record) => {
        if (record.status === "present") return total + 1;
        if (record.status === "half-day") return total + 0.5;
        return total;
      }, 0);

      const totalDays = attendanceRecords.length;
      const totalAmount = presentDays * worker.dailyWage;

      const wage = await Wage.findOneAndUpdate(
        {
          worker: worker._id,
          month,
          year,
        },
        {
          worker: worker._id,
          month,
          year,
          totalDays,
          presentDays,
          dailyWage: worker.dailyWage,
          totalAmount,
        },
        {
          new: true,
          upsert: true,
          runValidators: true,
        }
      );

      results.push(wage);
    }

    res.status(200).json({
      message: "Monthly wages generated successfully",
      totalWorkers: results.length,
      wages: results,
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to generate wages",
      error: error.message,
    });
  }
});


// Record Worker Payment
router.put("/pay/:id", async (req, res) => {
  try {
    const { amount } = req.body;

    if (!amount || Number(amount) <= 0) {
      return res.status(400).json({
        message: "Please enter a valid payment amount",
      });
    }

    const wage = await Wage.findById(req.params.id);

    if (!wage) {
      return res.status(404).json({
        message: "Wage record not found",
      });
    }

    const pendingAmount = wage.totalAmount - wage.paidAmount;

    if (Number(amount) > pendingAmount) {
      return res.status(400).json({
        message: "Payment cannot exceed pending amount",
      });
    }

    wage.paidAmount += Number(amount);
    wage.paymentStatus =
      wage.paidAmount >= wage.totalAmount ? "paid" : "partial";

    if (wage.paymentStatus === "paid") {
      wage.paymentDate = new Date();
    }

    await wage.save();

    res.status(200).json({
      message: "Payment recorded successfully",
      wage,
    });
  } catch (error) {
    res.status(500).json({
      message: "Payment failed",
      error: error.message,
    });
  }
});

// Get Monthly Wages
router.get("/", async (req, res) => {
  try {
    const { month, year } = req.query;

    const filter = {};

    if (month) filter.month = Number(month);
    if (year) filter.year = Number(year);

    const wages = await Wage.find(filter)
      .populate("worker", "name email phone")
      .sort({ createdAt: -1 });

    res.status(200).json({
      message: "Wages fetched successfully",
      totalWages: wages.length,
      wages,
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch wages",
      error: error.message,
    });
  }
});

module.exports = router;
