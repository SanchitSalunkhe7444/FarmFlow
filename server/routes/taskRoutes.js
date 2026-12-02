
const express = require("express");
const Task = require("../models/Task");
const Worker = require("../models/Worker");

const router = express.Router();

// Create and Assign Task
router.post("/", async (req, res) => {
  try {
    const {
      title,
      description,
      taskType,
      assignedTo,
      date,
    } = req.body;

    // Validate required fields
    if (!title || !taskType || !assignedTo || !date) {
      return res.status(400).json({
        message: "Please fill all required fields",
      });
    }

    // Check Worker
    const worker = await Worker.findOne({
      _id: assignedTo,
      role: "worker",
      isActive: true,
    });

    if (!worker) {
      return res.status(404).json({
        message: "Active worker not found",
      });
    }

    // Get Admin
    const admin = await Worker.findOne({
      role: "admin",
    });

    if (!admin) {
      return res.status(404).json({
        message: "Admin account not found",
      });
    }

    // Create Task
    const task = await Task.create({
      title,
      description,
      taskType,
      assignedTo,
      assignedBy: admin._id,
      date: new Date(date),
    });

    res.status(201).json({
      message: "Task created and assigned successfully",
      task,
    });

  } catch (error) {
    res.status(500).json({
      message: "Task creation failed",
      error: error.message,
    });
  }
});

// Get Tasks (Admin and Worker)
router.get("/", async (req, res) => {
  try {
    const { workerId } = req.query;

    // Filter tasks for selected worker
    const filter = workerId
      ? { assignedTo: workerId }
      : {};

    const tasks = await Task.find(filter)
      .populate("assignedTo", "name email phone")
      .populate("assignedBy", "name")
      .sort({ createdAt: -1 });

    res.status(200).json({
      message: "Tasks fetched successfully",
      totalTasks: tasks.length,
      tasks,
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch tasks",
      error: error.message,
    });
  }
});

// Update Task Status (Worker)
router.put("/:id/status", async (req, res) => {
  try {
    const { status, workerId } = req.body;

    // Validate status
    if (!["in-progress", "completed"].includes(status)) {
      return res.status(400).json({
        message: "Invalid task status",
      });
    }

    // Validate Worker ID
    if (!workerId) {
      return res.status(400).json({
        message: "Worker ID is required",
      });
    }

    // Find task assigned to this worker
    const task = await Task.findOne({
      _id: req.params.id,
      assignedTo: workerId,
    });

    if (!task) {
      return res.status(404).json({
        message: "Task not found for this worker",
      });
    }

    // Update status
    task.status = status;

    if (status === "completed") {
      task.completedAt = new Date();
    } else {
      task.completedAt = null;
    }

    await task.save();

    res.status(200).json({
      message: "Task status updated successfully",
      task,
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to update task status",
      error: error.message,
    });
  }
});

module.exports = router;
