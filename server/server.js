const express = require("express");
const cors = require("cors");
const http = require("http");
const { Server } = require("socket.io");
require("dotenv").config();

const connectDB = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const workerRoutes = require("./routes/workerRoutes");
const taskRoutes = require("./routes/taskRoutes");
const attendanceRoutes = require("./routes/attendanceRoutes");
const wageRoutes = require("./routes/wageRoutes");
const aiInsightRoutes = require("./routes/aiInsightRoutes");

const app = express();
const server = http.createServer(app);

// Allowed Frontend URLs
const allowedOrigins = [
  "http://localhost:5173",
  "https://farm-flow-sigma.vercel.app"
];

// Middleware
app.use(cors({
  origin: allowedOrigins,
  methods: ["GET", "POST", "PUT", "DELETE"]
}));

app.use(express.json());

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/workers", workerRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/attendance", attendanceRoutes);
app.use("/api/wages", wageRoutes);
app.use("/api/insights", aiInsightRoutes);

// MongoDB Connection
connectDB();

// Socket.IO Setup
const io = new Server(server, {
  cors: {
    origin: allowedOrigins,
    methods: ["GET", "POST"]
  }
});

// Test API
app.get("/", (req, res) => {
  res.send("Welcome to FarmFlow Backend!");
});

// Socket Connection
io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);
  });
});

// Server
const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`FarmFlow Server running on port ${PORT}`);
});