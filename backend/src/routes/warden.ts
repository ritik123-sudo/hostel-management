// backend/src/routes/warden.ts
import { Router, Response } from "express";
import pool from "../db";
import { requireAuth, AuthenticatedRequest } from "../middleware/auth";

const router = Router();

// Middleware: Ensure user is a Warden
const requireWarden = (req: AuthenticatedRequest, res: Response, next: any) => {
  if (req.user?.role !== "warden") {
    return res.status(403).json({ error: "Access denied. Wardens only." });
  }
  next();
};

// --- LEAVES MANAGEMENT ---

// GET: Fetch ALL leaves
router.get("/leaves", requireAuth, requireWarden, async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT l.*, s.name as student_name, s.roll_no, p.name as proctor_name
      FROM leaves l
      JOIN users s ON l.student_id = s.id
      LEFT JOIN users p ON s.proctor_id = p.id
      ORDER BY l.created_at DESC
    `);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

// PATCH: Override Decision
router.patch("/leaves/:id", requireAuth, requireWarden, async (req, res) => {
  const { status, remark } = req.body;
  const { id } = req.params;
  try {
    await pool.query(
      "UPDATE leaves SET status = $1, proctor_remark = $2 WHERE id = $3",
      [status, `[WARDEN OVERRIDE]: ${remark}`, id]
    );
    res.json({ message: "Decision overridden" });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

// --- BLACKLIST MANAGEMENT ---

// GET: Fetch Blacklist
router.get("/blacklist", requireAuth, requireWarden, async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT b.*, s.name, s.roll_no 
      FROM blacklist b
      JOIN users s ON b.student_id = s.id
      ORDER BY b.created_at DESC
    `);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

// POST: Add to Blacklist
router.post("/blacklist", requireAuth, requireWarden, async (req, res) => {
  const { roll_no, reason, start_date, end_date } = req.body;
  try {
    // 1. Find student ID by Roll No
    const studentRes = await pool.query("SELECT id FROM users WHERE roll_no = $1", [roll_no]);
    if (studentRes.rows.length === 0) return res.status(404).json({ error: "Student not found" });
    
    const studentId = studentRes.rows[0].id;

    // 2. Insert into Blacklist
    await pool.query(
      "INSERT INTO blacklist (student_id, reason, start_date, end_date) VALUES ($1, $2, $3, $4)",
      [studentId, reason, start_date, end_date]
    );
    res.json({ message: "Student blacklisted successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

// DELETE: Remove from Blacklist
router.delete("/blacklist/:id", requireAuth, requireWarden, async (req, res) => {
  try {
    await pool.query("DELETE FROM blacklist WHERE id = $1", [req.params.id]);
    res.json({ message: "Removed from blacklist" });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

export default router;