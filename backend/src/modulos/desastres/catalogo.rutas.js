// @ts-nocheck
import { Router } from "express";
import Terremoto from "../../modelos/naturales/terremoto.model.js";
import Inundacion from "../../modelos/naturales/inundacion.model.js";
import Incendio from "../../modelos/naturales/incendio.model.js";
import Guerra from "../../modelos/humanos/guerra.model.js";
import Genocidio from "../../modelos/humanos/genocidio.model.js";
import DDHH from "../../modelos/humanos/ddhh.model.js";
import Hambruna from "../../modelos/humanos/hambruna.model.js";

const r = Router();

r.get("/catalogo", async (_req, res, next) => {
    try {
        const pick = (d, tipo) => ({
            _id: d._id,
            tipo,                       // "TERREMOTO" | ...
            categoria: ["TERREMOTO", "INUNDACION", "INCENDIO"].includes(tipo) ? "NATURAL" : "HUMANO",
            titulo: d.titulo,
            fecha_inicio: d.fecha_inicio,
            lugar: d.ciudad || d.region || d.pais || ""
        });

        const [te, inu, inc, gu, ge, dd, ha] = await Promise.all([
            Terremoto.find({}, { titulo: 1, fecha_inicio: 1, ciudad: 1, region: 1, pais: 1 }),
            Inundacion.find({}, { titulo: 1, fecha_inicio: 1, ciudad: 1, region: 1, pais: 1 }),
            Incendio.find({}, { titulo: 1, fecha_inicio: 1, ciudad: 1, region: 1, pais: 1 }),
            Guerra.find({}, { titulo: 1, fecha_inicio: 1, ciudad: 1, region: 1, pais: 1 }),
            Genocidio.find({}, { titulo: 1, fecha_inicio: 1, ciudad: 1, region: 1, pais: 1 }),
            DDHH.find({}, { titulo: 1, fecha_inicio: 1, ciudad: 1, region: 1, pais: 1 }),
            Hambruna.find({}, { titulo: 1, fecha_inicio: 1, ciudad: 1, region: 1, pais: 1 }),
        ]);

        const data = [
            ...te.map(d => pick(d, "TERREMOTO")),
            ...inu.map(d => pick(d, "INUNDACION")),
            ...inc.map(d => pick(d, "INCENDIO")),
            ...gu.map(d => pick(d, "GUERRA")),
            ...ge.map(d => pick(d, "GENOCIDIO")),
            ...dd.map(d => pick(d, "DDHH")),
            ...ha.map(d => pick(d, "HAMBRUNA")),
        ].sort((a, b) => new Date(b.fecha_inicio) - new Date(a.fecha_inicio));

        res.json(data);
    } catch (e) { next(e); }
});

export default r;
