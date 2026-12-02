
const express = require("express");
const router = express.Router();

const Worker = require("../models/Worker");
const Task = require("../models/Task");

router.post("/generate", async (req, res) => {
  try {
    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({
        message: "Gemini API key is missing in .env",
      });
    }

    // Fetch FarmFlow Records
    const totalWorkers = await Worker.countDocuments({
      role: "worker",
      isActive: true,
    });

    const completedTasks = await Task.countDocuments({
      status: "completed",
    });

    const pendingTasks = await Task.countDocuments({
      status: "pending",
    });

    const inProgressTasks = await Task.countDocuments({
      status: "in-progress",
    });

    const totalTasks =
      completedTasks + pendingTasks + inProgressTasks;

    const productivityScore = totalTasks
      ? Math.round((completedTasks / totalTasks) * 100)
      : 0;

    // Connect to Gemini AI
    const { GoogleGenAI } = await import("@google/genai");

    const ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
    });

    // AI Prompt
    const prompt = `
You are an agricultural workforce productivity analyst.

Analyze these FarmFlow records:

Total Workers: ${totalWorkers}
Total Tasks: ${totalTasks}
Completed Tasks: ${completedTasks}
Pending Tasks: ${pendingTasks}
In Progress Tasks: ${inProgressTasks}
Productivity: ${productivityScore}%

Return ONLY valid JSON in this exact structure:

{
  "summary": "Write a short productivity summary in simple English.",
  "recommendations": [
    "First practical recommendation for farm admin",
    "Second practical recommendation for farm admin",
    "Third practical recommendation for farm admin"
  ]
}

Rules:
- Keep summary separate from recommendations.
- Give exactly three practical recommendations.
- Use simple English.
- Base suggestions only on provided records.
- Do not invent worker performance or attendance details.
- Do not include Markdown formatting or code blocks.
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    // Parse Gemini JSON Response
    const aiResult = JSON.parse(response.text);

    const aiSummary =
      aiResult.summary || "No AI summary generated.";

    const recommendations = Array.isArray(aiResult.recommendations)
      ? aiResult.recommendations
      : [];

    // Send Final AI Report
    res.status(200).json({
      message: "AI report generated successfully",
      totalWorkers,
      totalTasks,
      completedTasks,
      pendingTasks,
      inProgressTasks,
      productivityScore,
      aiSummary,
      recommendations,
      generatedAt: new Date(),
    });

  } catch (error) {
    console.error("Gemini AI Error:", error.message);

    res.status(500).json({
      message: "Failed to generate AI report",
      error: error.message,
    });
  }
});

module.exports = router;
