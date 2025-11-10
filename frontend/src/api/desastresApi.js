import axios from "axios";

const api = axios.create({
    baseURL: (import.meta.env.VITE_API_URL || "http://localhost:3000") + "/api",
    withCredentials: true,
});

// --------- NATURALES ----------
export const listTerremotos = (params = {}) => api.get("/naturales/terremotos", { params });
export const createTerremoto = (payload) => api.post("/naturales/terremotos", payload);
export const updateTerremoto = (id, payload) => api.put(`/naturales/terremotos/${id}`, payload);
export const deleteTerremoto = (id) => api.delete(`/naturales/terremotos/${id}`);

export const listInundaciones = (params = {}) => api.get("/naturales/inundaciones", { params });
export const createInundacion = (payload) => api.post("/naturales/inundaciones", payload);
export const updateInundacion = (id, payload) => api.put(`/naturales/inundaciones/${id}`, payload);
export const deleteInundacion = (id) => api.delete(`/naturales/inundaciones/${id}`);

export const listIncendios = (params = {}) => api.get("/naturales/incendios", { params });
export const createIncendio = (payload) => api.post("/naturales/incendios", payload);
export const updateIncendio = (id, payload) => api.put(`/naturales/incendios/${id}`, payload);
export const deleteIncendio = (id) => api.delete(`/naturales/incendios/${id}`);

// --------- HUMANOS ----------
export const listGuerras = (params = {}) => api.get("/humanos/guerras", { params });
export const createGuerra = (payload) => api.post("/humanos/guerras", payload);
export const updateGuerra = (id, payload) => api.put(`/humanos/guerras/${id}`, payload);
export const deleteGuerra = (id) => api.delete(`/humanos/guerras/${id}`);

export const listGenocidios = (params = {}) => api.get("/humanos/genocidios", { params });
export const createGenocidio = (payload) => api.post("/humanos/genocidios", payload);
export const updateGenocidio = (id, payload) => api.put(`/humanos/genocidios/${id}`, payload);
export const deleteGenocidio = (id) => api.delete(`/humanos/genocidios/${id}`);

export const listDDHH = (params = {}) => api.get("/humanos/ddhh", { params });
export const createDDHH = (payload) => api.post("/humanos/ddhh", payload);
export const updateDDHH = (id, payload) => api.put(`/humanos/ddhh/${id}`, payload);
export const deleteDDHH = (id) => api.delete(`/humanos/ddhh/${id}`);

export const listHambrunas = (params = {}) => api.get("/humanos/hambrunas", { params });
export const createHambruna = (payload) => api.post("/humanos/hambrunas", payload);
export const updateHambruna = (id, payload) => api.put(`/humanos/hambrunas/${id}`, payload);
export const deleteHambruna = (id) => api.delete(`/humanos/hambrunas/${id}`);

export default api;
