// src/scripts/seed.ts
import pool from "../db";
import bcrypt from "bcryptjs";

async function seed() {
  try {
    // hashed passwords
    const studentPass = bcrypt.hashSync("student123", 10);
    const proctorPass = bcrypt.hashSync("proctor123", 10);
    const wardenPass = bcrypt.hashSync("warden123", 10);

    // upsert helper
    await pool.query(`DELETE FROM proctor_assignments; DELETE FROM users;`);

    const p = await pool.query(
      `INSERT INTO users (name, email, password_hash, role, roll_no) VALUES ($1,$2,$3,$4,$5) RETURNING id`,
      ["Proctor One", "proctor1@example.com", proctorPass, "proctor", null]
    );
    const proctorId = p.rows[0].id;

    const s = await pool.query(
      `INSERT INTO users (name, email, password_hash, role, roll_no) VALUES ($1,$2,$3,$4,$5) RETURNING id`,
      ["Student One", "student1@example.com", studentPass, "student", "S001"]
    );
    const studentId = s.rows[0].id;

    const w = await pool.query(
      `INSERT INTO users (name, email, password_hash, role, roll_no) VALUES ($1,$2,$3,$4,$5) RETURNING id`,
      ["Warden One", "warden1@example.com", wardenPass, "warden", null]
    );
    const wardenId = w.rows[0].id;

    await pool.query(
      `INSERT INTO proctor_assignments (proctor_id, student_id) VALUES ($1,$2) ON CONFLICT DO NOTHING`,
      [proctorId, studentId]
    );

    console.log("Seed completed. Credentials:");
    console.log("Student -> email: student1@example.com, password: student123, role: student");
    console.log("Proctor  -> email: proctor1@example.com, password: proctor123, role: proctor");
    console.log("Warden   -> email: warden1@example.com, password: warden123, role: warden");

    process.exit(0);
  } catch (err) {
    console.error("Seed error:", err);
    process.exit(1);
  }
}

seed();
