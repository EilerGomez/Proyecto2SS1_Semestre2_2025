// @ts-nocheck

import { Router } from "express";
import multer from "multer";
import path from "path";

import Alerta from "../../modelos/alerta.model.js";
import { clasificarSentimiento } from "../nlp/nlp.adaptador.js"; // ya lo tienes
import { requiereSesion } from "../../middlewares/requiereSesion.js";
import { requiereRol } from "../../middlewares/rbac.js";
import { ensureUploadsDir } from "../archivos/almacenamiento.local.js";
import { analizarImagen } from "../vision/vision.adaptador.js";

const r = Router();

// Multer (local)
const { abs: uploadsAbs } = ensureUploadsDir();
const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, uploadsAbs),
    filename: (req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`)
});
const upload = multer({
    storage,
    limits: { fileSize: 15 * 1024 * 1024 },
});

// Crear alerta (anónima). Evidencia opcional (image/pdf).
r.post("/", upload.single("evidencia"), async (req, res, next) => {
    try {
        const { id_desastre, mensaje, ubicacion, sentimiento: sentimientoIn } = req.body;
        if (!mensaje || !mensaje.trim()) {
            return res.status(400).json({ error: "El mensaje es obligatorio" });
        }

        // Sentimiento (NLP)
        // Sentimiento: usa el del front si es válido; si no, clasifica
        const VALID = ["POSITIVO", "NEUTRO", "NEGATIVO"];
        const sentimiento = VALID.includes((sentimientoIn || "").toUpperCase())
            ? sentimientoIn.toUpperCase()
            : (await clasificarSentimiento(mensaje));
        // Evidencia
        let url_evidencia = undefined;
        let visible_publico = false;

        if (req.file) {
            // URL pública servida por /archivos
            const fileName = path.basename(req.file.filename);
            url_evidencia = `/uploads/${fileName}`;

            // Analiza NSFW para marcar visibilidad pública
            const { isNSFW } = await analizarImagen(req.file.path);
            if (isNSFW) visible_publico = false;
        }

        // Ubicación opcional (espera {type, coordinates} desde el front)
        let ubic = undefined;
        if (ubicacion) {
            try {
                const u = typeof ubicacion === "string" ? JSON.parse(ubicacion) : ubicacion;
                // valida rango si gustas aquí
                ubic = u;
            } catch { /* ignore */ }
        }

        const doc = await Alerta.create({
            id_desastre: id_desastre || undefined,
            mensaje: mensaje.trim(),
            ubicacion: ubic,
            sentimiento,
            estado: "NUEVA",
            visible_publico,
            url_evidencia
        });

        res.status(201).json(doc);
    } catch (e) { next(e); }
});

// Listado protegido (periodista/admin)
r.get("/", async (req, res, next) => {
    try {
        const { sentimiento, from, to, page = 1, limit = 20 } = req.query;
        const filtro = {};
        if (sentimiento) filtro.sentimiento = sentimiento;
        if (from || to) {
            filtro.creadoEn = {};
            if (from) filtro.creadoEn.$gte = new Date(from);
            if (to) filtro.creadoEn.$lte = new Date(to);
        }

        const skip = (Number(page) - 1) * Number(limit);
        const [data, total] = await Promise.all([
            Alerta.find(filtro).sort({ creadoEn: -1 }).skip(skip).limit(Number(limit)),
            Alerta.countDocuments(filtro)
        ]);
        res.json({ total, page: Number(page), limit: Number(limit), data });
    } catch (e) { next(e); }
});

// Feed público (sólo visibles)
r.get("/public", async (req, res, next) => {
    try {
        const { page = 1, limit = 20 } = req.query;
        const skip = (Number(page) - 1) * Number(limit);
        const [data, total] = await Promise.all([
            Alerta.find({ visible_publico: true }).sort({ creadoEn: -1 }).skip(skip).limit(Number(limit)),
            Alerta.countDocuments({ visible_publico: true })
        ]);
        res.json({ total, page: Number(page), limit: Number(limit), data });
    } catch (e) { next(e); }
});

// Moderación
r.patch("/:id/moderar", async (req, res, next) => {
    try {
        const { accion } = req.body; // NUEVA|APROBADA|RECHAZADA|DADA_DE_BAJA
        const a = await Alerta.findByIdAndUpdate(
            req.params.id,
            { estado: accion, visible_publico: accion === "APROBADA" },
            { new: true }
        );
        if (!a) return res.status(404).json({ error: "No encontrada" });
        res.json(a);
    } catch (e) { next(e); }
});

export default r;
