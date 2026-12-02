
const mongoose = require("mongoose");

const aiInsightSchema = new mongoose.Schema(
  {
    reportDate: {
      type: Date,
      required: true,
    },

    totalWorkers: {
      type: Number,
      default: 0,
    },

    presentWorkers: {
      type: Number,
      default: 0,
    },

    completedTasks: {
      type: Number,
      default: 0,
    },

    pendingTasks: {
      type: Number,
      default: 0,
    },

    productivityScore: {
      type: Number,
      default: 0,
    },

    aiSummary: {
      type: String,
      required: true,
    },

    recommendations: {
      type: [String],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

const AIInsight = mongoose.model("AIInsight", aiInsightSchema);

module.exports = AIInsight;
