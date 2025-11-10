import { Desastre } from "./desastre.base.js";
import { Schema } from "mongoose";

export const Terremoto = Desastre.discriminator("TERREMOTO", new Schema({
    magnitud: Number,
    profundidad_km: Number,
    distancia_a_poblado_km: Number,
    intensidad_percibida: String
}));

export const Inundacion = Desastre.discriminator("INUNDACION", new Schema({
    nivel_agua_metros: Number,
    area_afectada_km2: Number,
    duracion_horas: Number,
    danos: { cultivos: Boolean, carreteras: Boolean, asentamientos: Boolean }
}));

export const Incendio = Desastre.discriminator("INCENDIO", new Schema({
    hectareas_afectadas: Number,
    causa: { type: String, enum: ["NATURAL", "HUMANA", "INDETERMINADA"] },
    nivel_propagacion: { type: String, enum: ["BAJO", "MEDIO", "ALTO"] },
    recursos_desplegados: { bomberos: Number, aviones: Number, camiones: Number },
    condiciones_climaticas: { temperatura: Number, humedad: Number, viento: Number }
}));
