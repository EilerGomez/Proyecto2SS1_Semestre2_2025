import { Router } from "express";
import Seguimiento from "../../modelos/seguimiento.model.js";
import { requiereSesion } from "../../middlewares/requiereSesion.js";
import { requiereRol } from "../../middlewares/rbac.js";

const r = Router();

r.post("/:id/seguimientos", requiereSesion, requiereRol("PERIODISTA", "ADMIN"), async (req, res, next) => {
    try {
        const doc = await Seguimiento.create({
            // @ts-ignore
            id_desastre: req.params.id, autor: req.session.usuario.id, detalle: req.body.detalle
        });
        res.status(201).json(doc);
    } catch (e) { next(e); }
});

r.get("/:id/seguimientos", async (req, res, next) => {
    try {
        const items = await Seguimiento.find({ id_desastre: req.params.id }).sort({ creadoEn: -1 });
        res.json(items);
    } catch (e) { next(e); }
});

export default r;
