// @ts-nocheck
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.join(__dirname, "..", "..");

export function ensureUploadsDir() {
    const dir = process.env.UPLOADS_DIR || "uploads";
    const abs = path.join(projectRoot, "..", dir);
    if (!fs.existsSync(abs)) fs.mkdirSync(abs, { recursive: true });
    return { abs, dir };
}
