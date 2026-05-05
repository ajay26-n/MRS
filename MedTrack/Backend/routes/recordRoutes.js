import express from "express";
import pool from "../db.js";
import crypto from "crypto";
import QRCode from "qrcode";

const router = express.Router();

// =========================
// ADD RECORD
// =========================
router.post("/add", async (req, res) => {
  try {
    const { patient_id, doctor_id, hospital_id, diagnosis, prescription } = req.body;

    // 1️⃣ Create record hash
    const dataString = `${patient_id}-${doctor_id}-${hospital_id}-${diagnosis}-${prescription}-${Date.now()}`;

    const record_hash = crypto
      .createHash("sha256")
      .update(dataString)
      .digest("hex");

    // 2️⃣ Insert medical record
    const newRecord = await pool.query(
      `INSERT INTO medical_records
       (patient_id, doctor_id, hospital_id, diagnosis, prescription, record_hash)
       VALUES ($1,$2,$3,$4,$5,$6)
       RETURNING *`,
      [patient_id, doctor_id, hospital_id, diagnosis, prescription, record_hash]
    );

    const record = newRecord.rows[0];

    // 3️⃣ Get previous block
    const previousBlock = await pool.query(
      "SELECT block_hash FROM blockchain_records ORDER BY id DESC LIMIT 1"
    );

    const previous_hash = previousBlock.rows.length
      ? previousBlock.rows[0].block_hash
      : "GENESIS";

    // 4️⃣ Create new block hash
    const block_hash = crypto
      .createHash("sha256")
      .update(record_hash + previous_hash)
      .digest("hex");

    // 5️⃣ Insert blockchain block
    await pool.query(
      `INSERT INTO blockchain_records
       (record_id, record_hash, previous_hash, block_hash)
       VALUES ($1,$2,$3,$4)`,
      [record.id, record_hash, previous_hash, block_hash]
    );

    console.log("✅ Blockchain block created");

    // 6️⃣ Generate QR
    const qrData = `http://localhost:5173/scan/${record.id}`;
    const qrImage = await QRCode.toDataURL(qrData);

    res.json({
      ...record,
      qr: qrImage
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// =========================
// VERIFY RECORD
// =========================
router.get("/verify/:id", async (req, res) => {
  try {
    const { id } = req.params;

    // 1️⃣ Get DB record hash
    const record = await pool.query(
      "SELECT record_hash FROM medical_records WHERE id=$1",
      [id]
    );

    if (!record.rows.length)
      return res.status(404).json({ error: "Record not found in database" });

    const dbHash = record.rows[0].record_hash;

    // 2️⃣ Get blockchain record hash
    const chainRecord = await pool.query(
      "SELECT record_hash FROM blockchain_records WHERE record_id=$1",
      [id]
    );

    if (!chainRecord.rows.length)
      return res.status(404).json({ error: "Record not found on blockchain" });

    const blockchainHash = chainRecord.rows[0].record_hash;

    // 3️⃣ Compare hashes
    const verified = dbHash === blockchainHash;

    res.json({
      dbHash,
      blockchainHash,
      verified,
      message: verified
        ? "✅ Record is authentic and untampered."
        : "⚠ Data has been tampered!"
    });

  } catch (err) {
    console.error("VERIFY ERROR:", err);
    res.status(500).json({ error: "Verification failed" });
  }
});

router.get("/blockchain/validate", async (req, res) => {
  try {
    const blocks = await pool.query(
      "SELECT * FROM blockchain_records ORDER BY id ASC"
    );

    if (blocks.rows.length === 0) {
      return res.json({
        totalBlocks: 0,
        chainValid: true,
        message: "No blocks in chain"
      });
    }

    let isValid = true;

    for (let i = 1; i < blocks.rows.length; i++) {
      const current = blocks.rows[i];
      const previous = blocks.rows[i - 1];

      if (current.previous_hash !== previous.block_hash) {
        isValid = false;
        break;
      }
    }

    res.json({
      totalBlocks: blocks.rows.length,
      chainValid: isValid,
      message: isValid
        ? "✅ Blockchain integrity is valid."
        : "⚠ Blockchain has been compromised!"
    });

  } catch (err) {
    console.error("CHAIN VALIDATION ERROR:", err);
    res.status(500).json({ error: "Chain validation failed" });
  }
});

export default router;