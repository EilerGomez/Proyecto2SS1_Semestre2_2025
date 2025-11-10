import "dotenv/config";
import app from "./app.js";
import { conectarMongo } from "./config/mongoose.js";
import path from "path";
import { fileURLToPath } from "url";
import express from "express";
import fs from "fs";

const PORT = process.env.PORT || 4000;

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const uploadsDir = path.join(__dirname, "..", "uploads");
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });
app.use("/uploads", express.static(uploadsDir));

(async () => {
  await conectarMongo(process.env.MONGO_URI);
  app.listen(PORT, () => console.log(`Servidor escuchando en http://localhost:${PORT}`));
})();
