import Usuario, { ROLES_USUARIO } from "../../modelos/usuario.model.js";
import { hashPassword } from "../../util/contraseñas.js";

// Sanitiza salida (no enviar hash)
function toDTO(u) {
  return {
    id_user: u.id_user,
    nombre: u.nombre,
    username: u.username,
    email: u.email,
    direccion: u.direccion,
    rol: u.rol,
    creadoEn: u.creadoEn
  };
}

// POST /api/usuarios
export async function crearUsuario(req, res, next) {
  try {
    const { nombre, username, password, email, direccion, rol } = req.body;

    if (!nombre || !username || !password || !email)
      return res.status(400).json({ error: "Faltan campos obligatorios" });

    if (rol && !ROLES_USUARIO.includes(rol))
      return res.status(400).json({ error: "Rol inválido" });

    const existsU = await Usuario.findOne({ $or: [{ username }, { email }] });
    if (existsU) return res.status(409).json({ error: "Username o email ya existen" });

    const passwordHash = await hashPassword(password);

    const u = await Usuario.create({
      nombre, username, passwordHash, email, direccion: direccion || "", rol: rol || "COMUN"
    });
    return res.status(201).json(toDTO(u));
  } catch (e) { next(e); }
}

// GET /api/usuarios
export async function listarUsuarios(req, res, next) {
  try {
    const { q, rol, page = 1, limit = 100 } = req.query;
    const filtro = {};
    if (rol) filtro.rol = rol;
    if (q) filtro.$or = [
      { nombre: { $regex: q, $options: "i" } },
      { username: { $regex: q, $options: "i" } },
      { email: { $regex: q, $options: "i" } }
    ];
    const skip = (Number(page) - 1) * Number(limit);
    const [items, total] = await Promise.all([
      Usuario.find(filtro).sort({ creadoEn: -1 }).skip(skip).limit(Number(limit)),
      Usuario.countDocuments(filtro)
    ]);
    res.json({ total, page: Number(page), limit: Number(limit), data: items.map(toDTO) });
  } catch (e) { next(e); }
}

// GET /api/usuarios/:id_user
export async function obtenerUsuario(req, res, next) {
  try {
    const { id_user } = req.params;
    const u = await Usuario.findOne({ id_user: Number(id_user) });
    if (!u) return res.status(404).json({ error: "No encontrado" });
    res.json(toDTO(u));
  } catch (e) { next(e); }
}

// PUT /api/usuarios/:id_user
export async function actualizarUsuario(req, res, next) {
  try {
    const { id_user } = req.params;
    const { nombre, username, password, email, direccion, rol } = req.body;

    const u = await Usuario.findOne({ id_user: Number(id_user) });
    if (!u) return res.status(404).json({ error: "No encontrado" });

    if (rol && !ROLES_USUARIO.includes(rol))
      return res.status(400).json({ error: "Rol inválido" });

    // Validar conflictos de username/email con otros usuarios
    if (username && username !== u.username) {
      const existUsername = await Usuario.findOne({ username });
      if (existUsername) return res.status(409).json({ error: "Username ya en uso" });
      u.username = username;
    }
    if (email && email !== u.email) {
      const existEmail = await Usuario.findOne({ email });
      if (existEmail) return res.status(409).json({ error: "Email ya en uso" });
      u.email = email;
    }

    if (nombre !== undefined) u.nombre = nombre;
    if (direccion !== undefined) u.direccion = direccion;
    if (rol !== undefined) u.rol = rol;
    if (password) u.passwordHash = await hashPassword(password);

    await u.save();
    res.json(toDTO(u));
  } catch (e) { next(e); }
}

// DELETE /api/usuarios/:id_user
export async function eliminarUsuario(req, res, next) {
  try {
    const { id_user } = req.params;
    const u = await Usuario.findOneAndDelete({ id_user: Number(id_user) });
    if (!u) return res.status(404).json({ error: "No encontrado" });
    res.json({ ok: true });
  } catch (e) { next(e); }
}
