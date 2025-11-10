import { Desastre } from "./desastre.base.js";
import { Schema } from "mongoose";

export const Guerra = Desastre.discriminator("GUERRA", new Schema({
    actores_involucrados: [String],
    armamento_usado: [String],
    personas_afectadas: Number,
    fecha_monitoreo: Date
}));

export const Genocidio = Desastre.discriminator("GENOCIDIO", new Schema({
    grupos_afectados: [String],
    victimas_fatales: Number,
    desaparecidos: Number,
    lugares_de_sucesos: [{ lugar: String, detalles: String }]
}));

export const DDHH = Desastre.discriminator("DDHH", new Schema({
    tipo_evento: { type: String, enum: ["ASESINATO", "DESAPARICION", "DETENCION"] },
    informacion_publica_victima: { alias: String, edad: Number, genero: String },
    imagenes_relevantes: [{ clave: String, url: String }]
}));

export const Hambruna = Desastre.discriminator("HAMBRUNA", new Schema({
    region_definida: String,
    tasa_poblacion_afectada: Number,
    indice_desnutricion: Number,
    mortalidad_infantil: Number,
    mortalidad_general: Number
}));
