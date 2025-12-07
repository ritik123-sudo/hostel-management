import { Router, Request, Response } from "express";
import pool from "../db";
import bcrypt from "bcryptjs"; // If this fails, try changing to "bcrypt"
import jwt from "jsonwebtoken";
import dotenv from "dotenv";

dotenv.config();

const router = Router();

router.post("/login", async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    // 1. debug log to see exactly what is being checked
    console.log("Auth Route received:", { email, password });

    // 2. Validate input
    if (!email || !password) {
      console.log("Validation failed: Missing email or password");
      return res.status(400).json({ error: "Missing fields" });
    }

    // 3. Find user in DB
    const userResult = await pool.query("SELECT * FROM users WHERE email = $1", [email]);
    const user = userResult.rows[0];

    if (!user) {
      return res.status(401).json({ error: "Invalid credentials (user not found)" });
    }

    // 4. Compare Password
    // Note: If you seeded the DB with plain text passwords for testing, 
    // this check might fail unless we handle both cases.
    let isValid = false;
    
    // Check if password is hashed (starts with $2) or plain text (for initial seed data)
    if (user.password.startsWith("$2")) {
        isValid = await bcrypt.compare(password, user.password);
    } else {
        isValid = (password === user.password); // Fallback for plain text seed data
    }

    if (!isValid) {
      return res.status(401).json({ error: "Invalid credentials (wrong password)" });
    }

    // 5. Generate Token
    const token = jwt.sign(
      { sub: user.id, email: user.email, role: user.role },
      process.env.ACCESS_TOKEN_SECRET || "dev_secret",
      { expiresIn: "15m" } // Short life for security
    );

    // 6. Send Response
    res.json({ accessToken: token, user: { id: user.id, name: user.name, role: user.role } });

  } catch (err) {
    console.error("Login Error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

export default router;