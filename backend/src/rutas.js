import { Router } from "express";

import auth from "./modulos/auth/auth.rutas.js";
import usuarios from "./modulos/usuarios/usuarios.rutas.js";

// NATURALES
import terremotos from "./modulos/desastres/naturales/terremotos.rutas.js";
import inundaciones from "./modulos/desastres/naturales/inundaciones.rutas.js";
import incendios from "./modulos/desastres/naturales/incendios.rutas.js";

// HUMANOS
import guerras from "./modulos/desastres/humanos/guerras.rutas.js";
import genocidios from "./modulos/desastres/humanos/genocidios.rutas.js";
import ddhh from "./modulos/desastres/humanos/ddhh.rutas.js";
import hambrunas from "./modulos/desastres/humanos/hambrunas.rutas.js";

import alertas from "./modulos/alertas/alertas.rutas.js";
import catalogo from "./modulos/desastres/catalogo.rutas.js";

import comentariosRouter from "./modulos/comentarios/comentarios.rutas.js";
import comentariosAlertasRouter from "./modulos/alertas/comentarios-alertas.rutas.js";

const r = Router();

r.use("/auth", auth);
r.use("/usuarios", usuarios);

// Naturales
r.use("/naturales/terremotos", terremotos);
r.use("/naturales/inundaciones", inundaciones);
r.use("/naturales/incendios", incendios);

// Humanos
r.use("/humanos/guerras", guerras);
r.use("/humanos/genocidios", genocidios);
r.use("/humanos/ddhh", ddhh);
r.use("/humanos/hambrunas", hambrunas);

//alertas
r.use("/alertas", alertas);

//catalogo de alertas:
r.use("/desastres", catalogo);
r.use("/desastres", comentariosRouter);

r.use("/alertas", comentariosAlertasRouter);




export default r;
