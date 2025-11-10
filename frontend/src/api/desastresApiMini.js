// catalogo desastres
// desastresApiMini.js
import api from "./api";
export const listarDesastresCatalogo = () => api.get("/desastres/catalogo");