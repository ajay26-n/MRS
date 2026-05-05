import express from "express";
import pool from "../db.js";
import nodemailer from "nodemailer";

const router = express.Router();

// ==========================
// EMAIL TRANSPORTER
// ==========================
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: "ddzedx1@gmail.com",
    pass: "deluwgakajtxedml"
  }
});

// ==========================
// SEND OTP
// ==========================
router.post("/send", async (req, res) => {
  try {
    const { record_id } = req.body;

    if (!record_id)
      return res.status(400).json({ error: "Record ID required" });

    // 🔹 Find patient_id from record
    const rec = await pool.query(
      "SELECT patient_id FROM medical_records WHERE id=$1",
      [record_id]
    );

    if (!rec.rows.length)
      return res.status(404).json({ error: "Record not found" });

    const patient_id = rec.rows[0].patient_id;

    // 🔹 Fetch patient email
    const patient = await pool.query(
      "SELECT email FROM patients WHERE id=$1",
      [patient_id]
    );

    if (!patient.rows.length)
      return res.status(404).json({ error: "Patient not found" });

    const email = patient.rows[0].email;

    // 🔥 Delete old OTPs first (VERY IMPORTANT)
    await pool.query(
      "DELETE FROM otp_verifications WHERE patient_id=$1",
      [patient_id]
    );

    // 🔹 Generate OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiry = new Date(Date.now() + 5 * 60000); // 5 mins

    // 🔹 Insert new OTP
    await pool.query(
      "INSERT INTO otp_verifications(patient_id, otp, expires_at) VALUES ($1,$2,$3)",
      [patient_id, otp, expiry]
    );

    // 🔹 Send Email
    await transporter.sendMail({
      from: "ddzedx1@gmail.com",
      to: email,
      subject: "Medical Record Access OTP",
      text: `Your OTP is: ${otp}. It is valid for 5 minutes.`
    });

    res.json({ message: "OTP sent successfully" });

  } catch (err) {
    console.error("SEND OTP ERROR:", err);
    res.status(500).json({ error: "Failed to send OTP" });
  }
});

// ==========================
// VERIFY OTP
// ==========================
router.post("/verify", async (req, res) => {
  try {
    const { record_id } = req.body;
    let { otp } = req.body;

    if (!record_id || !otp)
      return res.status(400).json({ error: "Record ID and OTP required" });

    otp = otp.trim();

    // 1️⃣ Get patient_id from record
    const rec = await pool.query(
      "SELECT patient_id FROM medical_records WHERE id=$1",
      [record_id]
    );

    if (!rec.rows.length)
      return res.status(404).json({ error: "Record not found" });

    const patient_id = rec.rows[0].patient_id;

    // 2️⃣ Get latest OTP (NO expiry check for demo)
    const result = await pool.query(
      `SELECT otp FROM otp_verifications
       WHERE patient_id=$1
       ORDER BY created_at DESC
       LIMIT 1`,
      [patient_id]
    );

    if (!result.rows.length)
      return res.status(400).json({ error: "No OTP found" });

    const dbOtp = result.rows[0].otp;

    console.log("DB OTP:", dbOtp);
    console.log("Entered OTP:", otp);

    if (dbOtp !== otp){
      return res.status(400).json({ error: "Invalid OTP" })};

    // 3️⃣ Fetch medical record
    const data = await pool.query(
      `SELECT 
         r.*, 
         p.name AS patient_name,
         d.name AS doctor_name,
         h.name AS hospital_name
       FROM medical_records r
       JOIN patients p ON r.patient_id = p.id
       JOIN doctors d ON r.doctor_id = d.id
       JOIN hospitals h ON r.hospital_id = h.id
       WHERE r.id=$1`,
      [record_id]
    );

    // 4️⃣ Optional: delete OTP after use (safe)
    console.log(data);
    return res.json(data.rows[0]);

  } catch (err) {
    console.error("VERIFY OTP ERROR:", err);
    res.status(500).json({ error: "OTP verification failed" });
  }
});
export default router;