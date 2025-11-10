// @ts-nocheck
import { Schema, model } from "mongoose";

const AlertaSchema = new Schema({
    id_desastre: { type: Schema.Types.ObjectId, required: false }, // referencia “virtual” (ver catálogo)
    mensaje: { type: String, required: true, trim: true, maxlength: 2000 },

    // Geo opcional (Point recomendado)
    ubicacion: {
        type: { type: String, enum: ["Point", "Polygon"], required: false },
        coordinates: { type: [Number], required: false } // [lng, lat]
    },

    sentimiento: { type: String, enum: ["POSITIVO", "NEUTRO", "NEGATIVO"], default: "NEUTRO" },
    estado: { type: String, enum: ["NUEVA", "APROBADA", "RECHAZADA", "DADA_DE_BAJA"], default: "NUEVA" },

    // evidencia opcional (guardamos una sola para simplificar; puedes extender a array)
    url_evidencia: String,
    visible_publico: { type: Boolean, default: false },
    moderacion_flags: [String],       // e.g. ["NSFW","FACES"]
    nsfw_score: { type: Number, default: 0 },
    face_count: { type: Number, default: 0 },

    creadoEn: { type: Date, default: Date.now }
});

AlertaSchema.index({ creadoEn: -1 });
AlertaSchema.index({ "ubicacion": "2dsphere" }, { sparse: true });

export default model("Alerta", AlertaSchema);
