import express from "express";
import pool from "../db.js";

const router = express.Router();

// Add new patient
router.post("/add", async (req, res) => {
  try {
    const { name, age, phone, email } = req.body;

    const newPatient = await pool.query(
      `INSERT INTO patients(name, age, phone, email)
       VALUES($1,$2,$3,$4) RETURNING *`,
      [name, age, phone, email]
    );

    res.json(newPatient.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get all patients
router.get("/", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM patients ORDER BY id DESC"
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;