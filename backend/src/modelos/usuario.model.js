import { Schema, model } from "mongoose";
import Counter from "./counter.model.js";

const ROLES = ["ADMIN", "PERIODISTA", "COMUN"];

const UsuarioSchema = new Schema({
  id_user: { type: Number, unique: true, index: true }, // autoincremental
  nombre:   { type: String, required: true, trim: true },
  username: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true },
  email:    { type: String, required: true, unique: true, lowercase: true, trim: true },
  direccion:{ type: String, default: "" },
  rol:      { type: String, enum: ROLES, required: true, default: "COMUN" },
  creadoEn: { type: Date, default: Date.now }
});

// autoincremento id_user solo al crear (documento nuevo)
UsuarioSchema.pre("save", async function(next) {
  if (!this.isNew || this.id_user) return next();
  const c = await Counter.findOneAndUpdate(
    { _id: "usuarios" },
    { $inc: { seq: 1 } },
    { new: true, upsert: true }
  );
  this.id_user = c.seq;
  next();
});

export const ROLES_USUARIO = ROLES;
export default model("Usuario", UsuarioSchema);
