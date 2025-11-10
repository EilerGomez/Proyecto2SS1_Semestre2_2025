import { Schema, model } from "mongoose";

const ComentarioSchema = new Schema({
    // Identificación del desastre concreto (por ejemplo: terremoto, guerra, etc.)
    id_referencia: { type: Schema.Types.ObjectId, required: true },

    tipo_referencia: {
        type: String,
        required: true,
        enum: ["terremotos", "inundacions", "incendios", "guerras", "genocidios", "ddhhs", "hambrunas"],
    },

    texto: { type: String, required: true },
    sentimiento: { type: String, enum: ["POSITIVO", "NEUTRO", "NEGATIVO"], default: "NEUTRO" },
    es_publico: { type: Boolean, default: true },
    creadoEn: { type: Date, default: Date.now },
});

export default model("Comentario", ComentarioSchema);
