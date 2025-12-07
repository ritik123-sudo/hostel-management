// backend/src/index.ts
import dotenv from "dotenv";
// 1. Initialize dotenv BEFORE importing other files
dotenv.config();

import express, { Express, Request, Response } from "express";
import cookieParser from "cookie-parser";
import cors from "cors";

// Import routes after dotenv is configured
import authRoutes from "./routes/auth";
import meRoutes from "./routes/me";
import leavesRoutes from "./routes/leaves";
import proctorRoutes from "./routes/proctor";
import wardenRoutes from "./routes/warden"; // Added for Warden Dashboard

const app: Express = express();

// 2. Middleware
app.use(cors({ 
  origin: process.env.CLIENT_URL || "http://localhost:5173", 
  credentials: true 
}));
app.use(express.json());
app.use(cookieParser());

// 3. Route Definitions
app.use("/api/auth", authRoutes);
app.use("/api/me", meRoutes);
app.use("/api/leaves", leavesRoutes);
app.use("/api/proctor", proctorRoutes);
app.use("/api/warden", wardenRoutes); // Register Warden routes

// Base route for health check
app.get("/", (_req: Request, res: Response) => {
  res.send("Hostel-management backend running");
});

const port = process.env.PORT || 4000;

// 4. Listen should be the LAST thing the script does
app.listen(port, () => {
  console.log(`Server listening on ${port}`);
});