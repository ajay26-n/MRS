import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import pool from "./db.js";
import patientRoutes from "./routes/patientRoutes.js";
import recordRoutes from "./routes/recordRoutes.js";
import otpRoutes from "./routes/otpRoutes.js";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

app.use("/patients", patientRoutes);
app.use("/records", recordRoutes);
app.use("/otp", otpRoutes);


app.get("/", (req, res) => {
  res.send("Backend running...");
});

app.get("/test-db", async (req, res) => {
  try {
    const result = await pool.query("SELECT NOW()");
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(process.env.PORT, () => {
  console.log(`Server running on port ${process.env.PORT}`);
});

