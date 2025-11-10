// Contador genérico para autoincrementar secuencias
import { Schema, model } from "mongoose";

const CounterSchema = new Schema({
  _id: { type: String, required: true }, // nombre de la secuencia (e.g., "usuarios")
  seq: { type: Number, default: 0 }
});

export default model("Counter", CounterSchema);
