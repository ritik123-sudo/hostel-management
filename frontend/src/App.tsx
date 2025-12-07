import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import LoginPage from "./pages/Login";
import StudentDashboard from "./pages/StudentDashboard";
// 1. You successfully imported it here
import ProctorDashboard from "./pages/ProctorDashboard";
import WardenDashboard from "./pages/WardenDashboard";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        
        {/* Student Route */}
        <Route path="/student/dashboard" element={<StudentDashboard />} />
        
        {/* 2. FIX: Replaced the <div> stub with the actual Component */}
        <Route path="/proctor/dashboard" element={<ProctorDashboard />} />
        
        <Route path="/warden/dashboard" element={<WardenDashboard />} />
        
        {/* Fallback Route: Redirects unknown URLs to login */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}