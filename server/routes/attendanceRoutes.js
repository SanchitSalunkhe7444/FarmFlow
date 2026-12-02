
const express = require("express");
const Attendance = require("../models/Attendance");
const Worker = require("../models/Worker");

const router = express.Router();

// Get Today's Date (Start of Day)
const getToday = () => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return today;
};

// Worker Check-In
router.post("/check-in", async (req, res) => {
  try {
    const { workerId } = req.body;

    if (!workerId) {
      return res.status(400).json({
        message: "Worker ID is required",
      });
    }

    const worker = await Worker.findOne({
      _id: workerId,
      role: "worker",
      isActive: true,
    });

    if (!worker) {
      return res.status(404).json({
        message: "Active worker not found",
      });
    }

    const today = getToday();

    const existingAttendance = await Attendance.findOne({
      worker: workerId,
      date: today,
    });

    if (existingAttendance) {
      return res.status(400).json({
        message: "Attendance already marked for today",
      });
    }

    const attendance = await Attendance.create({
      worker: workerId,
      date: today,
      checkIn: new Date(),
      status: "present",
    });

    res.status(201).json({
      message: "Check-in successful!",
      attendance,
    });
  } catch (error) {
    res.status(500).json({
      message: "Check-in failed",
      error: error.message,
    });
  }
});

// Worker Check-Out
router.put("/check-out", async (req, res) => {
  try {
    const { workerId } = req.body;

    if (!workerId) {
      return res.status(400).json({
        message: "Worker ID is required",
      });
    }

    const attendance = await Attendance.findOne({
      worker: workerId,
      date: getToday(),
    });

    if (!attendance) {
      return res.status(404).json({
        message: "Please check in first",
      });
    }

    if (attendance.checkOut) {
      return res.status(400).json({
        message: "You have already checked out today",
      });
    }

    const checkOut = new Date();

    const totalHours =
      (checkOut - attendance.checkIn) / (1000 * 60 * 60);

    attendance.checkOut = checkOut;
    attendance.totalHours = Number(totalHours.toFixed(2));

    await attendance.save();

    res.status(200).json({
      message: "Check-out successful!",
      attendance,
    });
  } catch (error) {
    res.status(500).json({
      message: "Check-out failed",
      error: error.message,
    });
  }
});

// ADMIN: Get All Workers' Today's Attendance
router.get("/admin/all", async (req, res) => {
  try {
    const today = getToday();

    // Get all active workers
    const workers = await Worker.find({
      role: "worker",
      isActive: true,
    }).select("name email phone dailyWage");

    // Get today's attendance records
    const attendanceRecords = await Attendance.find({
      date: today,
    }).populate("worker", "name email");

    // Match attendance with workers
    const attendanceList = workers.map((worker) => {
      const record = attendanceRecords.find(
        (attendance) =>
          attendance.worker &&
          attendance.worker._id.toString() === worker._id.toString()
      );

      return {
        worker: {
          _id: worker._id,
          name: worker.name,
          email: worker.email,
          phone: worker.phone,
        },
        date: today,
        checkIn: record?.checkIn || null,
        checkOut: record?.checkOut || null,
        totalHours: record?.totalHours || 0,
        status: record ? record.status : "absent",
      };
    });

    // Attendance Summary
    const totalWorkers = attendanceList.length;

    const presentWorkers = attendanceList.filter(
      (item) => item.status === "present"
    ).length;

    const absentWorkers = attendanceList.filter(
      (item) => item.status === "absent"
    ).length;

    const checkedOutWorkers = attendanceList.filter(
      (item) => item.checkOut !== null
    ).length;

    res.status(200).json({
      message: "Today's attendance fetched successfully",
      summary: {
        totalWorkers,
        presentWorkers,
        absentWorkers,
        checkedOutWorkers,
      },
      attendance: attendanceList,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch admin attendance",
      error: error.message,
    });
  }
});

// Get Today's Attendance for Individual Worker
router.get("/:workerId", async (req, res) => {
  try {
    const attendance = await Attendance.findOne({
      worker: req.params.workerId,
      date: getToday(),
    }).populate("worker", "name email");

    res.status(200).json({
      message: "Attendance fetched successfully",
      attendance,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch attendance",
      error: error.message,
    });
  }
});

module.exports = router;
