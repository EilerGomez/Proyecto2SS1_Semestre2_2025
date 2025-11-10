// @ts-nocheck
import { Schema, model } from "mongoose";

const ComentarioAlertaSchema = new Schema({
    id_alerta: { type: Schema.Types.ObjectId, ref: "Alerta", required: true },
    texto: { type: String, required: true, trim: true, maxlength: 2000 },
    sentimiento: { type: String, enum: ["POSITIVO", "NEUTRO", "NEGATIVO"], default: "NEUTRO" },
    es_publico: { type: Boolean, default: true },     // si detecta palabra prohibida => false
    creadoEn: { type: Date, default: Date.now }
});

ComentarioAlertaSchema.index({ id_alerta: 1, creadoEn: -1 });

export default model("ComentarioAlerta", ComentarioAlertaSchema);
