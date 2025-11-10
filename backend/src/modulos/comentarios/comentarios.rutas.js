// @ts-nocheck
import { Router } from "express";
import Comentario from "../../modelos/comentario.model.js";
import { clasificarSentimiento } from "../nlp/nlp.adaptador.js";
import { requiereSesion } from "../../middlewares/requiereSesion.js";
import { requiereRol } from "../../middlewares/rbac.js";

const r = Router();

const PALABRAS_PROHIBIDAS = ["sexo", "asesinato", "violacion", "porn", "matar", "genocidio", "muerto"];
const contienePalabrasProhibidas = (texto = "") =>
    PALABRAS_PROHIBIDAS.some(p => texto.toLowerCase().includes(p));

// 🔹 Crear comentario (recibe tipo y id)
r.post("/:tipo/:id/comentarios", async (req, res, next) => {
    try {
        const { texto } = req.body;
        const { tipo, id } = req.params;
        console.log(tipo, id)
        if (!texto?.trim()) return res.status(400).json({ error: "Texto requerido" });

        const sentimiento = await clasificarSentimiento(texto);
        const tieneProhibidas = contienePalabrasProhibidas(texto);

        const c = await Comentario.create({
            id_referencia: id,
            tipo_referencia: tipo,
            texto: texto.trim(),
            sentimiento,
            es_publico: !tieneProhibidas,
        });

        res.status(201).json(c);
    } catch (e) {
        console.log(e)
        next(e);
    }
});

// 🔹 Obtener comentarios de un desastre concreto
r.get("/:tipo/:id/comentarios", requiereSesion.optional ?? ((req, res, next) => next()), async (req, res, next) => {
    try {
        const { tipo, id } = req.params;
        const user = req.user || null;
        const filtro = { id_referencia: id, tipo_referencia: tipo };

        if (!user || !["ADMIN", "PERIODISTA"].includes(user.rol)) {
            filtro.es_publico = true;
        }

        const items = await Comentario.find(filtro).sort({ creadoEn: -1 });
        res.json(items);
    } catch (e) {
        next(e);
    }
});

// 🔹 Moderar comentario
r.patch("/comentarios/:id/moderar", requiereSesion, requiereRol("ADMIN"), async (req, res, next) => {
    try {
        const { accion } = req.body;
        const nuevoEstado = accion === "ACEPTAR";
        const c = await Comentario.findByIdAndUpdate(req.params.id, { es_publico: nuevoEstado }, { new: true });
        if (!c) return res.status(404).json({ error: "No encontrado" });
        res.json(c);
    } catch (e) {
        next(e);
    }
});

// 🔹 Eliminar comentario
r.delete("/comentarios/:id", requiereSesion, requiereRol("ADMIN"), async (req, res, next) => {
    try {
        await Comentario.findByIdAndDelete(req.params.id);
        res.json({ ok: true });
    } catch (e) {
        next(e);
    }
});

// 🔹 Listar comentarios NO públicos (solo ADMIN), con filtros y paginación
r.get("/comentarios/no-publicos", requiereSesion, requiereRol("ADMIN"), async (req, res, next) => {
    try {
        const {
            page = 1,
            limit = 20,
            tipo,           // ej: "terremotos","innundacions",...
            id_referencia,  // opcional: ObjectId del desastre específico
            q,              // opcional: búsqueda textual en "texto"
            from,           // opcional: ISO date
            to              // opcional: ISO date
        } = req.query;

        const filtro = { es_publico: false };
        if (tipo) filtro.tipo_referencia = tipo;
        if (id_referencia) filtro.id_referencia = id_referencia;
        if (q && q.trim()) filtro.texto = { $regex: q.trim(), $options: "i" };
        if (from || to) {
            filtro.creadoEn = {};
            if (from) filtro.creadoEn.$gte = new Date(from);
            if (to) filtro.creadoEn.$lte = new Date(to);
        }

        const skip = (Number(page) - 1) * Number(limit);

        const [data, total] = await Promise.all([
            Comentario.find(filtro).sort({ creadoEn: -1 }).skip(skip).limit(Number(limit)),
            Comentario.countDocuments(filtro),
        ]);

        res.json({ total, page: Number(page), limit: Number(limit), data });
    } catch (e) {
        next(e);
    }
});


export default r;
