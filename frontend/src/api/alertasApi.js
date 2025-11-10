import axios from "axios";

const API = import.meta.env.VITE_API_URL;

// FEED público
export const listAlertasPublic = (page = 1, limit = 20) =>
    axios.get(`${API}/api/alertas/public`, { params: { page, limit } });

// Moderación (interno)
export const listAlertasAll = (params = {}) =>
    axios.get(`${API}/api/alertas`, { params });

export const moderarAlerta = (id, accion) =>
    axios.patch(`${API}/api/alertas/${id}/moderar`, { accion });

// Crear (flujo: subir evidencia opcional → crear alerta)
export const subirEvidencia = (file) => {
    const fd = new FormData();
    fd.append("evidencia", file);
    return axios.post(`${API}/api/archivos/subir`, fd, {
        headers: { "Content-Type": "multipart/form-data" },
    });
};

export const crearAlerta = (payload) =>
    axios.post(`${API}/api/alertas`, payload);
