// @ts-nocheck
import { Router } from "express";
import Inundacion from "../../../modelos/naturales/inundacion.model.js";
import { requiereSesion } from "../../../middlewares/requiereSesion.js";
import { requiereRol } from "../../../middlewares/rbac.js";
import { buildFiltro } from "../../../util/query.js";

const r = Router();

// Crear
r.post("/", requiereSesion, requiereRol("PERIODISTA", "ADMIN"), async (req, res, next) => {
    try {
        const data = { ...req.body };
        const doc = await Inundacion.create(data);
        res.status(201).json(doc);
    } catch (e) {
        next(e);
    }
});

// Listar
r.get("/", async (req, res, next) => {
    try {
        const { page = 1, limit = 1000 } = req.query;
        const filtro = buildFiltro(req);
        const skip = (Number(page) - 1) * Number(limit);
        const [data, total] = await Promise.all([
            Inundacion.find(filtro).sort({ fecha_inicio: -1 }).skip(skip).limit(Number(limit)),
            Inundacion.countDocuments(filtro)
        ]);
        res.json({ total, page: Number(page), limit: Number(limit), data });
    } catch (e) {
        next(e);
    }
});

// Detalle
r.get("/:id", async (req, res, next) => {
    try {
        const doc = await Inundacion.findById(req.params.id);
        if (!doc) return res.status(404).json({ error: "No encontrado" });
        res.json(doc);
    } catch (e) {
        next(e);
    }
});

// Actualizar
r.put("/:id", requiereSesion, requiereRol("PERIODISTA", "ADMIN"), async (req, res, next) => {
    try {
        const doc = await Inundacion.findByIdAndUpdate(req.params.id, req.body, { new: true });
        if (!doc) return res.status(404).json({ error: "No encontrado" });
        res.json(doc);
    } catch (e) {
        next(e);
    }
});

// Cambiar estado
r.patch("/:id/estado", requiereSesion, requiereRol("PERIODISTA", "ADMIN"), async (req, res, next) => {
    try {
        const doc = await Inundacion.findByIdAndUpdate(req.params.id, { estado: req.body.estado }, { new: true });
        if (!doc) return res.status(404).json({ error: "No encontrado" });
        res.json(doc);
    } catch (e) {
        next(e);
    }
});

// Eliminar
r.delete("/:id", requiereSesion, requiereRol("ADMIN"), async (req, res, next) => {
    try {
        await Inundacion.findByIdAndDelete(req.params.id);
        res.json({ ok: true });
    } catch (e) {
        next(e);
    }
});

export default r;
