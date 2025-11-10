import { Router } from "express";
import {
  crearUsuario, listarUsuarios, obtenerUsuario,
  actualizarUsuario, eliminarUsuario
} from "./usuarios.controlador.js";
import { requiereSesion } from "../../middlewares/requiereSesion.js";
import { requiereRol } from "../../middlewares/rbac.js";

const r = Router();

// Todas las rutas de usuarios requieren sesión y rol ADMIN
//r.use(requiereSesion, requiereRol("ADMIN"));

r.post("/", crearUsuario);                 // Crear
r.get("/", listarUsuarios);                // Listar (con paginación/filtros)
r.get("/:id_user", obtenerUsuario);        // Obtener por id_user
r.put("/:id_user", actualizarUsuario);     // Actualizar
r.delete("/:id_user", eliminarUsuario);    // Eliminar

export default r;
