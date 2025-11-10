import axios from "axios";

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL + "/api",
    withCredentials: true // ← importante para sesiones
});

// Helpers de auth
export const loginApi = (username, password) =>
    api.post("/auth/login", { username, password });

export const yoApi = () => api.get("/auth/yo");
export const logoutApi = () => api.post("/auth/logout");

// Usuarios
export const listarUsuarios = () => api.get("/usuarios");
export const crearUsuario = (payload) => api.post("/usuarios", payload);
export const actualizarUsuario = (id_user, payload) => api.put(`/usuarios/${id_user}`, payload);
export const eliminarUsuario = (id_user) => api.delete(`/usuarios/${id_user}`);


// Desastres (base)
export const listarDesastres = (params) => api.get("/desastres", { params });
export const crearDesastre = (payload) => api.post("/desastres", payload);

// Alertas
export const listarAlertas = (params) => api.get("/alertas", { params });
export const moderarAlerta = (id, accion) =>
    api.patch(`/alertas/${id}/moderar`, { accion });

export default api;
