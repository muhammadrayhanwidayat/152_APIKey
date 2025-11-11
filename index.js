const express = require("express");
const path = require("path");
const crypto = require("crypto");
const chalk = require("chalk");

const app = express();
const PORT = 3000;

// Simpan API keys yang pernah dibuat (sementara dalam memori)
const validKeys = new Set();

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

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
    message: "UwUntu Cyber API aktif!",
    time: new Date().toISOString(),
  });
});

// === RANDOM GENERATOR ===
app.get("/api/random", (req, res) => {
  logCyber("API /api/random requested", "pink");
  const randomNumber = Math.floor(Math.random() * 1000000);
  const randomHex = Math.random().toString(16).substring(2, 10);
  const charset =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  const randomToken = Array.from({ length: 12 }, () =>
    charset[Math.floor(Math.random() * charset.length)]
  ).join("");
  res.json({ randomNumber, randomHex, randomToken, time: new Date().toISOString() });
});

// === GENERATE API KEY ===
app.get("/api/generate-key", (req, res) => {
  logCyber("API /api/generate-key requested", "pink");
  const randomBytes = crypto.randomBytes(8).toString("hex").toUpperCase();
  const apiKey = `UWUNTU-API-${randomBytes}`;
  validKeys.add(apiKey); // simpan key ke memory
  res.json({ apiKey, createdAt: new Date().toISOString() });
});

// === VALIDATE API KEY ===
app.get("/api/validate", (req, res) => {
  const { key } = req.query;
  logCyber(`API /api/validate requested with key=${key}`, "blue");

  // validasi format dasar
  const regex = /^UWUNTU-API-[A-F0-9]{16}$/;

  if (!key) {
    return res.status(400).json({
      valid: false,
      reason: "missing_key",
      message: "Parameter 'key' wajib diisi.",
    });
  }

  if (!regex.test(key)) {
    return res.status(400).json({
      valid: false,
      reason: "invalid_format",
      message: "Format key tidak valid. Harus seperti UWUNTU-API-XXXXXXXXXXXXXXX.",
    });
  }

  if (!validKeys.has(key)) {
    return res.status(403).json({
      valid: false,
      reason: "not_found",
      message: "API key tidak dikenal atau belum pernah dibuat.",
    });
  }

  // jika semua ok
  res.json({
    valid: true,
    key,
    issuedAt: "session_memory",
    message: "API key valid dan aktif.",
  });
});

app.listen(PORT, () => {
  console.clear();
  console.log(chalk.hex("#00fff0")(`\n╔═══════════════════════════════════════════════╗`));
  console.log(chalk.hex("#ff007c")(`║     UwUntu Cyberpunk API Console v2.1 ⚙️      ║`));
  console.log(chalk.hex("#00fff0")(`╚═══════════════════════════════════════════════╝`));
  console.log(chalk.hex("#00ff88")(`🚀  Server aktif di: http://localhost:${PORT}`));
});
