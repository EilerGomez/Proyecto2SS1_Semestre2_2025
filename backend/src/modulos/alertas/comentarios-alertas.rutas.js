// @ts-nocheck
import { Router } from "express";
import ComentarioAlerta from "../../modelos/comentario-alerta.model.js";
import { clasificarSentimiento } from "../nlp/nlp.adaptador.js";
import { requiereSesion } from "../../middlewares/requiereSesion.js";
import { requiereRol } from "../../middlewares/rbac.js";

const r = Router();

// Palabras a filtrar (ajústalas a tu criterio)
const PALABRAS_PROHIBIDAS = ["sexo", "violacion", "porn", "asesinato", "matar", "genocidio", "muerto"];
const contieneProhibidas = (t = "") => PALABRAS_PROHIBIDAS.some(p => t.toLowerCase().includes(p));

/**
 * Crear comentario en una alerta (público/anónimo)
 * POST /api/alertas/:id/comentarios
 * body: { texto: string }
 */
r.post("/:id/comentarios", async (req, res, next) => {
    try {
        const { id } = req.params;
        const { texto } = req.body;
        if (!texto?.trim()) return res.status(400).json({ error: "Texto requerido" });

        const sentimiento = await clasificarSentimiento(texto);
        const publico = !contieneProhibidas(texto);

        const c = await ComentarioAlerta.create({
            id_alerta: id,
            texto: texto.trim(),
            sentimiento,
            es_publico: publico
        });

        res.status(201).json(c);
    } catch (e) { next(e); }
});

/**
 * Listar comentarios de una alerta
 * GET /api/alertas/:id/comentarios
 * - Usuarios COMUN/anon: solo es_publico=true
 * - ADMIN/PERIODISTA: todos
 */
r.get("/:id/comentarios", requiereSesion.optional ?? ((req, res, next) => next()), async (req, res, next) => {
    try {
        const { id } = req.params;
        const user = req.user || null;
        const q = { id_alerta: id };
        if (!user || !["ADMIN", "PERIODISTA"].includes(user?.rol)) q.es_publico = true;

        const items = await ComentarioAlerta.find(q).sort({ creadoEn: -1 });
        res.json(items);
    } catch (e) { next(e); }
});

/**
 * Moderar (aprobar/ocultar) un comentario de alerta
 * PATCH /api/alertas/comentarios/:id/moderar
 * body: { accion: "ACEPTAR" | "RECHAZAR" }
 */
r.patch("/comentarios/:id/moderar", async (req, res, next) => {
    try {
        const { accion } = req.body;
        const es_publico = accion === "ACEPTAR";
        const doc = await ComentarioAlerta.findByIdAndUpdate(req.params.id, { es_publico }, { new: true });
        if (!doc) return res.status(404).json({ error: "No encontrado" });
        res.json(doc);
    } catch (e) { next(e); }
});

/**
 * Eliminar comentario
 * DELETE /api/alertas/comentarios/:id
 */
r.delete("/comentarios/:id", async (req, res, next) => {
    try {
        await ComentarioAlerta.findByIdAndDelete(req.params.id);
        res.json({ ok: true });
    } catch (e) { next(e); }
});

/**
 * Listado de NO públicos (cola de moderación para ADMIN)
 * GET /api/alertas/comentarios/no-publicos?page=1&limit=20&id_alerta=<id>&q=texto&from=YYYY-MM-DD&to=YYYY-MM-DD
 */
r.get("/comentarios/no-publicos", async (req, res, next) => {
    try {
        const { page = 1, limit = 20, id_alerta, q, from, to } = req.query;
        const filtro = { es_publico: false };
        if (id_alerta) filtro.id_alerta = id_alerta;
        if (q?.trim()) filtro.texto = { $regex: q.trim(), $options: "i" };
        if (from || to) {
            filtro.creadoEn = {};
            if (from) filtro.creadoEn.$gte = new Date(from);
            if (to) filtro.creadoEn.$lte = new Date(to);
        }

        const skip = (Number(page) - 1) * Number(limit);
        const [data, total] = await Promise.all([
            ComentarioAlerta.find(filtro).sort({ creadoEn: -1 }).skip(skip).limit(Number(limit)),
            ComentarioAlerta.countDocuments(filtro),
        ]);
        res.json({ total, page: Number(page), limit: Number(limit), data });
    } catch (e) { next(e); }
});

export default r;
