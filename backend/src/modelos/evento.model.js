import { Schema, model } from "mongoose";

export const TIPOS_GENERALES = ["NATURAL", "HUMANO"];
export const ESTADOS_EVENTO = ["ACTIVO", "EN_SEGUIMIENTO", "FINALIZADO"];

const EventoSchema = new Schema({
    tipo_general: { type: String, enum: TIPOS_GENERALES, required: true }, // NATURAL|HUMANO
    subtipo: { type: String, required: true }, // TERREMOTO|INUNDACION|INCENDIO|GUERRA|...
    titulo: { type: String, required: true, trim: true },
    descripcion: { type: String, default: "" },
    estado: { type: String, enum: ESTADOS_EVENTO, default: "ACTIVO" },
    fecha_inicio: { type: Date, required: true },
    fecha_fin: { type: Date },
    // Ubicación
    pais: String,
    region: String,
    ciudad: String,
    ubicacion: { // GeoJSON Point o Polygon
        type: { type: String, enum: ["Point", "Polygon"], required: true },
        coordinates: { type: [Number], required: true }
    },
    // Agregados generales
    afectados: {
        muertos: { type: Number, default: 0 },
        heridos: { type: Number, default: 0 },
        desplazados: { type: Number, default: 0 }
    },
    // Trazabilidad
    creado_por: { type: Schema.Types.ObjectId, ref: "Usuario", required: true }
}, { timestamps: { createdAt: "creadoEn", updatedAt: "actualizadoEn" } });

EventoSchema.index({ ubicacion: "2dsphere" });
EventoSchema.index({ subtipo: 1, fecha_inicio: -1 });

export default model("Evento", EventoSchema);
