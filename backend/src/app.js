import "./config/env.js";
import express from "express";
import cors from "cors";
import rutas from "./rutas.js";
import { usarSesion } from "./config/session.js";
// …resto de imports…
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const uploadsDir = process.env.UPLOADS_DIR || "uploads";


const ORIGIN = process.env.FRONT_ORIGIN || "http://localhost:5173";

const app = express();
app.use("/archivos", express.static(path.join(__dirname, "..", uploadsDir)));

app.set("trust proxy", 1); // si algún día pones proxy/ingress
app.use(cors({
    origin: ORIGIN,
    credentials: true,         // ← permite enviar/recibir cookies
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true })); // ← por si algún cliente envía form-url-encoded

usarSesion(app);

app.use("/api", rutas);

export default app;
