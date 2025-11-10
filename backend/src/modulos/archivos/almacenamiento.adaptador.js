import { Storage } from "@google-cloud/storage";
import { CFG } from "../../config/env.js";
import fs from "node:fs";

let singleton;

export function crearAlmacenamiento() {
    if (singleton) return singleton;

    // Si usas credenciales en base64, escríbelas a un archivo temporal
    if (CFG.GCP_SA_JSON_BASE64 && !process.env.GOOGLE_APPLICATION_CREDENTIALS) {
        const path = "/tmp/gcp-key.json";
        fs.writeFileSync(path, Buffer.from(CFG.GCP_SA_JSON_BASE64, "base64"));
        process.env.GOOGLE_APPLICATION_CREDENTIALS = path;
    }

    if (!CFG.GCS_BUCKET) {
        throw new Error("Falta GCS_BUCKET en .env");
    }

    const storage = new Storage({ projectId: CFG.GCP_PROJECT_ID });
    const bucket = storage.bucket(CFG.GCS_BUCKET);

    singleton = {
        async put(clave, buffer, contentType) {
            const file = bucket.file(clave);
            await file.save(buffer, { contentType, resumable: false, public: true });
            const url = `https://storage.googleapis.com/${CFG.GCS_BUCKET}/${encodeURIComponent(clave)}`;
            return { clave, url };
        }
    };
    return singleton;
}
