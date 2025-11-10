// @ts-nocheck
import { Router } from "express";
import Genocidio from "../../../modelos/humanos/genocidio.model.js";
import { buildFiltro } from "../../../util/query.js";

const r = Router();

r.post("/", async (req, res, next) => {
    try {
        const data = { ...req.body };
        const doc = await Genocidio.create(data);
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
            Genocidio.find(filtro).sort({ fecha_inicio: -1 }).skip(skip).limit(Number(limit)),
            Genocidio.countDocuments(filtro)
        ]);
        res.json({ total, page: Number(page), limit: Number(limit), data });
    } catch (e) {
        next(e);
    }
});

r.get("/:id", async (req, res, next) => {
    try {
        const doc = await Genocidio.findById(req.params.id);
        if (!doc) return res.status(404).json({ error: "No encontrado" });
        res.json(doc);
    } catch (e) {
        next(e);
    }
});

r.put("/:id", async (req, res, next) => {
    try {
        const doc = await Genocidio.findByIdAndUpdate(req.params.id, req.body, { new: true });
        if (!doc) return res.status(404).json({ error: "No encontrado" });
        res.json(doc);
    } catch (e) {
        next(e);
    }
});

r.patch("/:id/estado", async (req, res, next) => {
    try {
        const doc = await Genocidio.findByIdAndUpdate(req.params.id, { estado: req.body.estado }, { new: true });
        if (!doc) return res.status(404).json({ error: "No encontrado" });
        res.json(doc);
    } catch (e) {
        next(e);
    }
});

r.delete("/:id", async (req, res, next) => {
    try {
        await Genocidio.findByIdAndDelete(req.params.id);
        res.json({ ok: true });
    } catch (e) {
        next(e);
    }
});

export default r;
