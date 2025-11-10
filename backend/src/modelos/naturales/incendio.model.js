import { Schema, model } from "mongoose";
import { ESTADOS_EVENTO } from "../common/constantes.js";

const IncendioSchema = new Schema({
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
    hectareas_afectadas: Number,
    causa: { type: String, enum: ["NATURAL", "HUMANA", "INDETERMINADA"] },
    nivel_propagacion: { type: String, enum: ["BAJO", "MEDIO", "ALTO"] },
    recursos_desplegados: { bomberos: Number, aviones: Number, camiones: Number },
    condiciones_climaticas: { temperatura: Number, humedad: Number, viento: Number }
}, { timestamps: true });

IncendioSchema.index({ ubicacion: "2dsphere" });
IncendioSchema.index({ fecha_inicio: -1 });

export default model("Incendio", IncendioSchema);
