const express = require("express");
const path = require("path");
const crypto = require("crypto");
const chalk = require("chalk");
const sqlite3 = require("sqlite3").verbose();

const app = express();
const PORT = 3000;
const DB_PATH = path.join(__dirname, "uwuntu_api.db");

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// === Setup Database ===
const db = new sqlite3.Database(DB_PATH, (err) => {
  if (err) console.error("❌ Database error:", err.message);
  else console.log(chalk.hex("#00ff88")("💾 Database connected: uwuntu_api.db"));
});

// Buat tabel kalau belum ada
db.run(`
  CREATE TABLE IF NOT EXISTS api_keys (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    key TEXT UNIQUE,
    created_at TEXT,
    status TEXT DEFAULT 'active'
  )
`);

function logCyber(message, color = "cyan") {
  const time = new Date().toLocaleTimeString();
  const neon =
    color === "pink"
      ? chalk.hex("#ff007c")
      : color === "blue"
      ? chalk.hex("#00fff0")
      : chalk.hex("#00ff88");
  console.log(neon(`[${time}] ⚡ ${message}`));
}

// === TEST ENDPOINT ===
app.get("/api/test", (req, res) => {
  logCyber("API /api/test requested", "blue");
  res.json({
    status: "ok",
    message: "UwUntu Cyber API aktif dan terkoneksi database!",
    time: new Date().toISOString(),
  });
});

// === GENERATE API KEY ===
app.get("/api/generate-key", (req, res) => {
  const randomBytes = crypto.randomBytes(8).toString("hex").toUpperCase();
  const apiKey = `UWUNTU-API-${randomBytes}`;
  const createdAt = new Date().toISOString();

  db.run(
    `INSERT INTO api_keys (key, created_at) VALUES (?, ?)`,
    [apiKey, createdAt],
    (err) => {
      if (err) {
        console.error("❌ Gagal simpan key:", err.message);
        return res.status(500).json({ error: "Database insert failed" });
      }
      logCyber(`Generated & saved key: ${apiKey}`, "pink");
      res.json({ apiKey, createdAt });
    }
  );
});

// === VALIDATE API KEY ===
app.get("/api/validate", (req, res) => {
  const { key } = req.query;
  logCyber(`API /api/validate requested for key=${key}`, "blue");

  const regex = /^UWUNTU-API-[A-F0-9]{16}$/;
  if (!key)
    return res.status(400).json({ valid: false, reason: "missing_key" });
  if (!regex.test(key))
    return res
      .status(400)
      .json({ valid: false, reason: "invalid_format", message: "Format tidak valid" });

  db.get(`SELECT * FROM api_keys WHERE key = ?`, [key], (err, row) => {
    if (err) {
      console.error("❌ Database error:", err.message);
      return res.status(500).json({ valid: false, reason: "db_error" });
    }

    if (!row)
      return res.status(404).json({
        valid: false,
        reason: "not_found",
        message: "API key tidak ditemukan di database.",
      });

    res.json({
      valid: true,
      key: row.key,
      status: row.status,
      createdAt: row.created_at,
      message: "API key valid dan terdaftar di database.",
    });
  });
});

app.listen(PORT, () => {
  console.clear();
  console.log(chalk.hex("#00fff0")(`\n╔═══════════════════════════════════════════════╗`));
  console.log(chalk.hex("#ff007c")(`║     UwUntu Cyberpunk API Console v3.0 ⚙️      ║`));
  console.log(chalk.hex("#00fff0")(`╚═══════════════════════════════════════════════╝`));
  console.log(chalk.hex("#00ff88")(`🚀  Server aktif di: http://localhost:${PORT}`));
});
