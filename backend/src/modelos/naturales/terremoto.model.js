import { Schema, model } from "mongoose";
import { ESTADOS_EVENTO } from "../common/constantes.js";

const TerremotoSchema = new Schema({
    // comunes
    titulo: { type: String, required: true, trim: true },
    descripcion: { type: String, default: "" },
    estado: { type: String, enum: ESTADOS_EVENTO, default: "ACTIVO" },
    fecha_inicio: { type: Date, required: true },
    fecha_fin: { type: Date },
    pais: String, region: String, ciudad: String,
    ubicacion: {
        type: { type: String, enum: ["Point", "Polygon"], required: true },
        coordinates: { type: [Number], required: true }
    },
    afectados: {
        muertos: { type: Number, default: 0 },
        heridos: { type: Number, default: 0 },
        desplazados: { type: Number, default: 0 }
    },
    creado_por: { type: Schema.Types.ObjectId, ref: "Usuario", required: true },

    // específicos
    magnitud: Number,                 // Richter
    profundidad_km: Number,
    distancia_a_poblado_km: Number,
    intensidad_percibida: String
}, { timestamps: { createdAt: "creadoEn", updatedAt: "actualizadoEn" } });

TerremotoSchema.index({ ubicacion: "2dsphere" });
TerremotoSchema.index({ fecha_inicio: -1 });

export default model("Terremoto", TerremotoSchema);
