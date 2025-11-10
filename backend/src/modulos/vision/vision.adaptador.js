// backend/src/modulos/vision/vision.adaptador.js
// @ts-nocheck
import util from "node:util";
if (!("isNullOrUndefined" in util)) {
    util.isNullOrUndefined = (v) => v === null || v === undefined;
}
import fs from "node:fs/promises";
import path from "node:path";
import mime from "mime-types";
import * as tfnode from "@tensorflow/tfjs-node";
import * as faceapi from "@vladmandic/face-api";
import { createRequire } from "module";

const require = createRequire(import.meta.url);

// Asegura Buffer global (ciertas builds de nsfwjs lo asumen)
if (typeof globalThis.Buffer === "undefined") {
    globalThis.Buffer = require("buffer").Buffer;
}

let _nsfw = null;
async function getNSFW() {
    if (_nsfw) return _nsfw;
    // 1) Intento CommonJS clásico
    try {
        // algunas versiones publican la build CJS en lib/
        _nsfw = require("nsfwjs/lib/index.js");
        return _nsfw;
    } catch { }

    try {
        // otras funcionan con el entry por defecto en require("nsfwjs")
        _nsfw = require("nsfwjs");
        // si viene como { default }, normaliza
        _nsfw = _nsfw.default ? _nsfw.default : _nsfw;
        return _nsfw;
    } catch { }

    // 2) Fallback ESM (puede fallar si aparece el bug de 'buffer/')
    try {
        const m = await import("nsfwjs");
        _nsfw = m.default || m;
        return _nsfw;
    } catch (e) {
        // Último recurso: dile al usuario qué hacer
        throw new Error(
            "No se pudo cargar nsfwjs en este entorno. Prueba instalar '@nsfw-filter/nsfwjs' (fork CJS) y actualizamos el adaptador."
        );
    }
}

let _faceModelsLoaded = false;
async function loadFaceModels() {
    if (_faceModelsLoaded) return;
    const modelsPath = path.join(process.cwd(), "models", "face");
    await faceapi.nets.tinyFaceDetector.loadFromDisk(modelsPath);
    _faceModelsLoaded = true;
}

export async function analizarImagen(filePath) {
    const ext = path.extname(filePath).slice(1);
    const mimeType = mime.lookup(ext) || "";
    const out = { nsfwScore: 0, isNSFW: false, faceCount: 0, hasFaces: false, flags: [] };

    if (!/^image\//.test(mimeType)) return out;

    // --- NSFW ---
    try {
        const nsfw = await getNSFW();
        const img = await fs.readFile(filePath);
        const tensor = tfnode.node.decodeImage(img, 3);
        const model = await nsfw.load();
        const preds = await model.classify(tensor);
        tensor.dispose();

        const nsfwScore = preds
            .filter(p => ["Hentai", "Porn", "Sexy"].includes(p.className))
            .reduce((mx, p) => Math.max(mx, p.probability), 0);

        out.nsfwScore = nsfwScore;
        out.isNSFW = nsfwScore >= 0.6;
        if (out.isNSFW) out.flags.push("NSFW");
    } catch (e) {
        // no bloquees el flujo si falla el modelo
    }

    // --- Rostros ---
    try {
        await loadFaceModels();
        const img = await fs.readFile(filePath);
        const tensor = tfnode.node.decodeImage(img, 3);
        const detections = await faceapi.detectAllFaces(
            tensor,
            new faceapi.TinyFaceDetectorOptions({ scoreThreshold: 0.5 })
        );
        tensor.dispose();

        out.faceCount = detections.length;
        out.hasFaces = out.faceCount > 0;
        if (out.hasFaces) out.flags.push("FACES");
    } catch (e) {
        // ignora si falla
    }

    return out;
}
