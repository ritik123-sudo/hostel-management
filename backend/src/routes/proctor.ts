// backend/src/routes/proctor.ts
import { Router, Response } from "express";
import pool from "../db";
// 1. FIX: Import AuthenticatedRequest instead of AuthRequest
import { requireAuth, AuthenticatedRequest } from "../middleware/auth";

const router = Router();

/**
 * GET /api/proctor/leaves
 * Returns pending leaves for students assigned to this proctor.
 */
router.get("/leaves", requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  try {
    // 2. FIX: Access role and userId from req.user
    const role = req.user?.role;
    const proctorId = req.user?.sub;

    if (role !== "proctor") {
        return res.status(403).json({ error: "Only proctors allowed" });
    }

    const q = `
      SELECT l.*, u.name as student_name, u.roll_no as student_roll, p.name as proctor_name
      FROM leaves l
      JOIN users u ON u.id = l.student_id
      LEFT JOIN users p ON p.id = l.proctor_id
      WHERE l.proctor_id = $1 AND l.status = 'pending'
      ORDER BY l.created_at ASC
    `;
    const { rows } = await pool.query(q, [proctorId]);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

/**
 * PATCH /api/proctor/leaves/:id
 * Body: { action: "approve" | "reject", remark?: string }
 * Only proctor assigned to that leave (or warden later) can change status.
 */
router.patch("/leaves/:id", requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const id = Number(req.params.id);
    const { action, remark } = req.body;
    
    // 3. FIX: Access role and userId from req.user
    const role = req.user?.role;
    const userId = req.user?.sub;

    if (!["approve", "reject"].includes(action)) return res.status(400).json({ error: "Invalid action" });

    // fetch leave
    const q1 = `SELECT * FROM leaves WHERE id=$1`;
    const { rows } = await pool.query(q1, [id]);
    const leave = rows[0];
    if (!leave) return res.status(404).json({ error: "Leave not found" });

    // only the assigned proctor may approve/reject
    if (role !== "proctor") return res.status(403).json({ error: "Only proctors can perform this action" });
    
    if (leave.proctor_id !== userId) return res.status(403).json({ error: "You are not assigned to this student" });
    
    if (leave.status !== "pending") return res.status(400).json({ error: "Leave is already decided" });

    const newStatus = action === "approve" ? "approved" : "rejected";
    const q2 = `UPDATE leaves SET status=$1, proctor_remark=$2 WHERE id=$3 RETURNING *`;
    const updated = await pool.query(q2, [newStatus, remark || null, id]);
    res.json(updated.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

export default router;