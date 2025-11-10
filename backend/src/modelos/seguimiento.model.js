import { Schema, model } from "mongoose";
export default model("Seguimiento", new Schema({
    id_desastre: { type: Schema.Types.ObjectId, ref: "Desastre", required: true },
    autor: { type: Schema.Types.ObjectId, ref: "Usuario", required: true },
    detalle: String,
    creadoEn: { type: Date, default: Date.now }
}));
