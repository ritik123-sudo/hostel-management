// backend/src/middleware/auth.ts
import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
dotenv.config();

// Support both naming conventions for the secret to be safe
const JWT_SECRET = process.env.ACCESS_TOKEN_SECRET || process.env.JWT_SECRET || "dev_secret";

// 1. FIX: Renamed interface to 'AuthenticatedRequest' to match warden.ts
export interface AuthenticatedRequest extends Request {
  user?: any;
}

export function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const auth = req.headers.authorization;
    if (!auth || !auth.startsWith("Bearer ")) {
      return res.status(401).json({ error: "Missing token" });
    }

    const token = auth.slice(7);
    const decoded = jwt.verify(token, JWT_SECRET);

    // 2. FIX: Assign decoded token to 'req.user'
    // This allows 'req.user.role' (used in Warden) and 'req.user.sub' (used elsewhere) to work.
    req.user = decoded;

    next();
  } catch (err) {
    return res.status(401).json({ error: "Invalid or expired token" });
  }
}