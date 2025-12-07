// backend/src/routes/leaves.ts
import { Router, Response } from "express";
import pool from "../db";
// 1. FIX: Import AuthenticatedRequest instead of AuthRequest
import { requireAuth, AuthenticatedRequest } from "../middleware/auth";

const router = Router();

/**
 * POST /api/leaves
 * Body: { start_date: "YYYY-MM-DD", end_date: "YYYY-MM-DD", reason: "..." }
 * Creates a leave request for the current student.
 */
router.post("/", requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  try {
    // 2. FIX: Access data from req.user (which comes from the JWT)
    const userId = req.user?.sub; 
    const role = req.user?.role;

    if (role !== "student") {
      return res.status(403).json({ error: "Only students can apply for leave" });
    }

    const { start_date, end_date, reason } = req.body;
    if (!start_date || !end_date) {
      return res.status(400).json({ error: "start_date and end_date required" });
    }

    // Find proctor if assigned
    const pa = await pool.query(
      `SELECT proctor_id FROM proctor_assignments WHERE student_id=$1`, 
      [userId]
    );
    const proctorId = pa.rows[0] ? pa.rows[0].proctor_id : null;

    const q = `
      INSERT INTO leaves (student_id, proctor_id, start_date, end_date, reason, status)
      VALUES ($1, $2, $3, $4, $5, 'pending')
      RETURNING *
    `;
    const { rows } = await pool.query(q, [userId, proctorId, start_date, end_date, reason]);
    res.status(201).json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

/**
 * GET /api/leaves
 * Returns leaves belonging to the authenticated student
 */
router.get("/", requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  try {
    // 3. FIX: Access userId and role from req.user
    const userId = req.user?.sub;
    const role = req.user?.role;

    // students only see their own leaves
    if (role === "student") {
      const q = `
        SELECT l.*, u.name as student_name, p.name as proctor_name 
        FROM leaves l
        LEFT JOIN users u ON u.id = l.student_id
        LEFT JOIN users p ON p.id = l.proctor_id
        WHERE l.student_id=$1 
        ORDER BY l.created_at DESC
      `;
      const { rows } = await pool.query(q, [userId]);
      return res.json(rows);
    } else {
      return res.status(403).json({ error: "Only students can access this endpoint" });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

export default router;