import { Schema, model } from "mongoose";

const DesastreBaseSchema = new Schema({
    tipo_general: { type: String, enum: ["NATURAL", "HUMANO"], required: true },
    subtipo: { type: String, required: true }, // TERREMOTO, INUNDACION, etc.
    titulo: { type: String, required: true },
    descripcion: { type: String, default: "" },
    estado: { type: String, enum: ["ACTIVO", "EN_SEGUIMIENTO", "FINALIZADO"], default: "ACTIVO" },
    fecha_inicio: { type: Date, required: true },
    fecha_fin: { type: Date },
    pais: String,
    region: String,
    ciudad: String,
    ubicacion: { // GeoJSON
        type: { type: String, enum: ["Point", "Polygon"], required: true },
        coordinates: { type: [Number], required: true }
    },
    afectados: {
        muertos: { type: Number, default: 0 },
        heridos: { type: Number, default: 0 },
        desplazados: { type: Number, default: 0 }
    },
    archivos: [{ clave: String, url: String, etiquetas: [String] }],
    caso_raiz: { type: Schema.Types.ObjectId, ref: "Desastre" },
    creado_por: { type: Schema.Types.ObjectId, ref: "Usuario" }
}, { timestamps: { createdAt: "creadoEn", updatedAt: "actualizadoEn" }, discriminatorKey: "subtipo" });

DesastreBaseSchema.index({ ubicacion: "2dsphere" });

export const Desastre = model("Desastre", DesastreBaseSchema);
