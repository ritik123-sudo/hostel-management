// backend/src/routes/me.ts
import { Router, Response } from "express";
import pool from "../db";
// 1. FIX: Import AuthenticatedRequest instead of AuthRequest
import { requireAuth, AuthenticatedRequest } from "../middleware/auth";

const router = Router();

router.get("/", requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  try {
    // 2. FIX: Access userId from req.user.sub (from the JWT token)
    const userId = req.user?.sub;

    if (!userId) {
        return res.status(400).json({ error: "Invalid token data" });
    }

    const q = `
      SELECT u.id, u.name, u.email, u.roll_no, u.role, u.is_active,
             p.id as proctor_id, p.name as proctor_name, p.email as proctor_email
      FROM users u
      LEFT JOIN proctor_assignments pa ON pa.student_id = u.id
      LEFT JOIN users p ON p.id = pa.proctor_id
      WHERE u.id = $1
    `;
    const { rows } = await pool.query(q, [userId]);
    const r = rows[0];
    if (!r) return res.status(404).json({ error: "User not found" });

    const resp = {
      id: r.id,
      name: r.name,
      email: r.email,
      roll_no: r.roll_no,
      role: r.role,
      is_active: r.is_active,
      proctor: r.proctor_id ? { id: r.proctor_id, name: r.proctor_name, email: r.proctor_email } : null
    };

    res.json(resp);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

export default router;