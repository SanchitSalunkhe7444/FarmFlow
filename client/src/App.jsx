
import { Routes, Route } from "react-router-dom";

import Login from "./pages/Login";
import Register from "./pages/Register";
import AdminDashboard from "./pages/AdminDashboard";
import WorkerDashboard from "./pages/WorkerDashboard";
import Attendance from "./pages/Attendance";
import AdminAttendance from "./pages/AdminAttendance";
import TaskManagement from "./pages/TaskManagement";
import WageManagement from "./pages/WageManagement";
import AIInsights from "./pages/AIInsights";
import Profile from "./pages/Profile";

import "./App.css";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Login />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route path="/admin" element={<AdminDashboard />} />
      <Route path="/worker" element={<WorkerDashboard />} />

      <Route path="/attendance" element={<Attendance />} />
      <Route path="/admin-attendance" element={<AdminAttendance />} />

      <Route path="/tasks" element={<TaskManagement />} />
      <Route path="/wages" element={<WageManagement />} />
      <Route path="/insights" element={<AIInsights />} />
      <Route path="/profile" element={<Profile />} />
    </Routes>
  );
}

export default App;
