// @ts-nocheck
import { Router } from "express";
import multer from "multer";
import { crearAlmacenamiento } from "./almacenamiento.adaptador.js";
import { analizarImagen } from "../vision/vision.adaptador.js";
import { requiereSesion } from "../../middlewares/requiereSesion.js";
import { requiereRol } from "../../middlewares/rbac.js";

const r = Router();
const upload = multer();
const storage = crearAlmacenamiento();

r.post("/", requiereSesion, requiereRol("PERIODISTA", "ADMIN"), upload.single("file"), async (req, res, next) => {
    try {
        if (!req.file) return res.status(400).json({ error: "Sin archivo" });
        const clave = `${Date.now()}_${req.file.originalname}`;
        const { clave: k, url } = await storage.put(clave, req.file.buffer, req.file.mimetype);
        const { etiquetas } = await analizarImagen(req.file.buffer);
        res.status(201).json({ clave: k, url, etiquetas });
    } catch (e) { next(e); }
});

export default r;
