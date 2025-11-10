// @ts-nocheck
import { Router } from "express";
import Guerra from "../../../modelos/humanos/guerra.model.js";
import { requiereSesion } from "../../../middlewares/requiereSesion.js";
import { requiereRol } from "../../../middlewares/rbac.js";
import { buildFiltro } from "../../../util/query.js";

const r = Router();

r.post("/", async (req, res, next) => {
    try {
        const data = { ...req.body };
        const doc = await Guerra.create(data);
        res.status(201).json(doc);
    } catch (e) {
        next(e);
    }
});

r.get("/", async (req, res, next) => {
    try {
        const { page = 1, limit = 1000 } = req.query;
        const filtro = buildFiltro(req);
        const skip = (Number(page) - 1) * Number(limit);
        const [data, total] = await Promise.all([
            Guerra.find(filtro).sort({ fecha_inicio: -1 }).skip(skip).limit(Number(limit)),
            Guerra.countDocuments(filtro)
        ]);
        res.json({ total, page: Number(page), limit: Number(limit), data });
    } catch (e) {
        next(e);
    }
});

r.get("/:id", async (req, res, next) => {
    try {
        const doc = await Guerra.findById(req.params.id);
        if (!doc) return res.status(404).json({ error: "No encontrado" });
        res.json(doc);
    } catch (e) {
        next(e);
    }
});

r.put("/:id", async (req, res, next) => {
    try {
        const doc = await Guerra.findByIdAndUpdate(req.params.id, req.body, { new: true });
        if (!doc) return res.status(404).json({ error: "No encontrado" });
        res.json(doc);
    } catch (e) {
        next(e);
    }
});

r.patch("/:id/estado", async (req, res, next) => {
    try {
        const doc = await Guerra.findByIdAndUpdate(req.params.id, { estado: req.body.estado }, { new: true });
        if (!doc) return res.status(404).json({ error: "No encontrado" });
        res.json(doc);
    } catch (e) {
        next(e);
    }
});

r.delete("/:id", async (req, res, next) => {
    try {
        await Guerra.findByIdAndDelete(req.params.id);
        res.json({ ok: true });
    } catch (e) {
        next(e);
    }
});

export default r;
