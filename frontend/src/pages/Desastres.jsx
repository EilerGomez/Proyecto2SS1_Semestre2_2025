// src/paginas/Desastres.jsx
// @ts-nocheck
import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext.jsx";

const base = import.meta.env.VITE_API_URL;

// ------------------ Config de subtipos ------------------
const CATS = {
    NATURAL: ["TERREMOTO", "INUNDACION", "INCENDIO"],
    HUMANO: ["GUERRA", "GENOCIDIO", "DDHH", "HAMBRUNA"],
};

// Mapa de endpoints REST por subtipo (CRUD de desastres)
const REST = {
    TERREMOTO: `${base}/api/naturales/terremotos`,
    INUNDACION: `${base}/api/naturales/inundaciones`,
    INCENDIO: `${base}/api/naturales/incendios`,
    GUERRA: `${base}/api/humanos/guerras`,
    GENOCIDIO: `${base}/api/humanos/genocidios`,
    DDHH: `${base}/api/humanos/ddhh`,
    HAMBRUNA: `${base}/api/humanos/hambrunas`,
};

// Helpers REST
const apiList = (type) => axios.get(REST[type]);
const apiCreate = (type, payload) => axios.post(REST[type], payload);
const apiUpdate = (type, id, payload) => axios.put(`${REST[type]}/${id}`, payload);
const apiDelete = (type, id) => axios.delete(`${REST[type]}/${id}`);

// Definición de campos específicos por subtipo
const SUBTYPE_ENDPOINTS = {
    TERREMOTO: {
        list: () => apiList("TERREMOTO"),
        create: (p) => apiCreate("TERREMOTO", p),
        update: (id, p) => apiUpdate("TERREMOTO", id, p),
        remove: (id) => apiDelete("TERREMOTO", id),
        general: "NATURAL",
        fields: [
            { key: "magnitud", label: "Magnitud (Richter)", type: "number", min: 0, max: 10, step: "0.1" },
            { key: "profundidad_km", label: "Profundidad (km)", type: "number", min: 0, step: "0.1" },
            { key: "distancia_a_poblado_km", label: "Dist. a poblado (km)", type: "number", min: 0, step: "0.1" },
            { key: "intensidad_percibida", label: "Intensidad percibida", type: "text" },
        ],
    },
    INUNDACION: {
        list: () => apiList("INUNDACION"),
        create: (p) => apiCreate("INUNDACION", p),
        update: (id, p) => apiUpdate("INUNDACION", id, p),
        remove: (id) => apiDelete("INUNDACION", id),
        general: "NATURAL",
        fields: [
            { key: "nivel_agua_m", label: "Nivel del agua (m)", type: "number", min: 0, step: "0.01" },
            { key: "area_afectada_km2", label: "Área afectada (km²)", type: "number", min: 0, step: "0.01" },
            { key: "duracion_horas", label: "Duración (horas)", type: "number", min: 0, step: "1" },
            { key: "danos.cultivos", label: "Daños a cultivos", type: "bool" },
            { key: "danos.carreteras", label: "Daños a carreteras", type: "bool" },
            { key: "danos.asentamientos", label: "Daños a asentamientos", type: "bool" },
        ],
    },
    INCENDIO: {
        list: () => apiList("INCENDIO"),
        create: (p) => apiCreate("INCENDIO", p),
        update: (id, p) => apiUpdate("INCENDIO", id, p),
        remove: (id) => apiDelete("INCENDIO", id),
        general: "NATURAL",
        fields: [
            { key: "hectareas_afectadas", label: "Hectáreas afectadas", type: "number", min: 0, step: "1" },
            { key: "causa", label: "Causa", type: "select", options: ["NATURAL", "HUMANA", "INDETERMINADA"] },
            { key: "nivel_propagacion", label: "Nivel propagación", type: "select", options: ["BAJO", "MEDIO", "ALTO"] },
            { key: "recursos_desplegados.bomberos", label: "Bomberos", type: "number", min: 0, step: "1" },
            { key: "recursos_desplegados.aviones", label: "Aviones", type: "number", min: 0, step: "1" },
            { key: "recursos_desplegados.camiones", label: "Camiones", type: "number", min: 0, step: "1" },
            { key: "condiciones_climaticas.temperatura", label: "Temp (°C)", type: "number", step: "0.1" },
            { key: "condiciones_climaticas.humedad", label: "Humedad (%)", type: "number", min: 0, max: 100, step: "0.1" },
            { key: "condiciones_climaticas.viento", label: "Viento (km/h)", type: "number", min: 0, step: "0.1" },
        ],
    },
    GUERRA: {
        list: () => apiList("GUERRA"),
        create: (p) => apiCreate("GUERRA", p),
        update: (id, p) => apiUpdate("GUERRA", id, p),
        remove: (id) => apiDelete("GUERRA", id),
        general: "HUMANO",
        fields: [
            { key: "actores_involucrados", label: "Actores (coma)", type: "tags" },
            { key: "armamento_usado", label: "Armamento (coma)", type: "tags" },
            { key: "personas_afectadas", label: "Personas afectadas", type: "number", min: 0, step: "1" },
            { key: "fecha_monitoreo", label: "Fecha de monitoreo", type: "date" },
        ],
    },
    GENOCIDIO: {
        list: () => apiList("GENOCIDIO"),
        create: (p) => apiCreate("GENOCIDIO", p),
        update: (id, p) => apiUpdate("GENOCIDIO", id, p),
        remove: (id) => apiDelete("GENOCIDIO", id),
        general: "HUMANO",
        fields: [
            { key: "grupos_afectados", label: "Grupos (coma)", type: "tags" },
            { key: "victimas_fatales", label: "Víctimas fatales", type: "number", min: 0, step: "1" },
            { key: "desaparecidos", label: "Desaparecidos", type: "number", min: 0, step: "1" },
            { key: "lugares_de_sucesos", label: "Lugares (lugar:detalle;...)", type: "pairs" },
        ],
    },
    DDHH: {
        list: () => apiList("DDHH"),
        create: (p) => apiCreate("DDHH", p),
        update: (id, p) => apiUpdate("DDHH", id, p),
        remove: (id) => apiDelete("DDHH", id),
        general: "HUMANO",
        fields: [
            { key: "tipo_evento", label: "Tipo evento", type: "select", options: ["ASESINATO", "DESAPARICION", "DETENCION"] },
            { key: "informacion_publica_victima.alias", label: "Alias", type: "text" },
            { key: "informacion_publica_victima.edad", label: "Edad", type: "number", min: 0, step: "1" },
            { key: "informacion_publica_victima.genero", label: "Género", type: "text" },
        ],
    },
    HAMBRUNA: {
        list: () => apiList("HAMBRUNA"),
        create: (p) => apiCreate("HAMBRUNA", p),
        update: (id, p) => apiUpdate("HAMBRUNA", id, p),
        remove: (id) => apiDelete("HAMBRUNA", id),
        general: "HUMANO",
        fields: [
            { key: "region_definida", label: "Región definida", type: "text" },
            { key: "tasa_poblacion_afectada", label: "Tasa población afectada", type: "number", min: 0, step: "0.01" },
            { key: "indice_desnutricion", label: "Índice desnutrición", type: "number", min: 0, step: "0.01" },
            { key: "mortalidad_infantil", label: "Mortalidad infantil", type: "number", min: 0, step: "0.01" },
            { key: "mortalidad_general", label: "Mortalidad general", type: "number", min: 0, step: "0.01" },
        ],
    },
};

// ------------------ Utils deep set/get ------------------
function setDeep(obj, path, value) {
    const keys = path.split(".");
    let cur = obj;
    keys.forEach((k, i) => {
        if (i === keys.length - 1) cur[k] = value;
        else cur = (cur[k] ??= {});
    });
}
function getDeep(obj, path, def = "") {
    return path.split(".").reduce((acc, k) => (acc && acc[k] !== undefined ? acc[k] : undefined), obj) ?? def;
}

// ------------------ Base form + validación coords ------------------
const baseForm = () => ({
    titulo: "", descripcion: "", estado: "ACTIVO",
    fecha_inicio: "", fecha_fin: "",
    pais: "", region: "", ciudad: "",
    lat: "", lng: "",
    afectados_muertos: 0, afectados_heridos: 0, afectados_desplazados: 0,
});

function validarCoordenadas(lat, lng) {
    if (lat === "" || lng === "") return null;
    const latN = Number(lat), lngN = Number(lng);
    if (Number.isNaN(latN) || Number.isNaN(lngN)) return "Lat/Lng deben ser números.";
    if (lngN < -180 || lngN > 180) return "Longitud fuera de rango (−180 a 180).";
    if (latN < -90 || latN > 90) return "Latitud fuera de rango (−90 a 90).";
    return null;
}

// ------------------ Comentarios: mapeo plural EXACTO de tu enum ------------------
const tipoToPluralPath = (t) => {
    const key = String(t || "").toUpperCase();
    switch (key) {
        case "TERREMOTO": return "terremotos";
        case "INUNDACION": return "inundacions"; // <- tal cual tu enum
        case "INCENDIO": return "incendios";
        case "GUERRA": return "guerras";
        case "GENOCIDIO": return "genocidios";
        case "DDHH": return "ddhhs";
        case "HAMBRUNA": return "hambrunas";
        default: return ""; // para detectar errores
    }
};

// =======================================================
//                      COMPONENTE
// =======================================================
export default function Desastres() {
    const { user } = useAuth(); // { nombre, rol, id, ... }
    const canWrite = !!user && (user.rol === "ADMIN" || user.rol === "PERIODISTA");
    const isAdmin = !!user && user.rol === "ADMIN";
    const isPeriodista = !!user && user.rol === "PERIODISTA";

    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(false);
    const [msg, setMsg] = useState(null);

    // Modal crear/editar
    const [open, setOpen] = useState(false);
    const [busy, setBusy] = useState(false);
    const [categoria, setCategoria] = useState("NATURAL");
    const [subtipo, setSubtipo] = useState("TERREMOTO");
    const [form, setForm] = useState(baseForm());
    const [editMode, setEditMode] = useState(false);
    const [editItem, setEditItem] = useState(null);
    const [coordError, setCoordError] = useState(null);

    // Modal comentarios
    const [openComentarios, setOpenComentarios] = useState(false);
    const [comentSel, setComentSel] = useState(null); // { _id, __type, ... }
    const [comentarios, setComentarios] = useState([]);
    const [comentText, setComentText] = useState("");
    const [comentBusy, setComentBusy] = useState(false);

    // Subtipos por categoría
    const subtiposDisponibles = useMemo(() => CATS[categoria], [categoria]);
    useEffect(() => {
        if (!subtiposDisponibles.includes(subtipo)) setSubtipo(subtiposDisponibles[0]);
    }, [categoria]);

    // --------- Cargar feed unificado ----------
    const loadAll = async () => {
        setLoading(true);
        try {
            const [te, inu, inc, gu, ge, dd, ha] = await Promise.all([
                SUBTYPE_ENDPOINTS.TERREMOTO.list(),
                SUBTYPE_ENDPOINTS.INUNDACION.list(),
                SUBTYPE_ENDPOINTS.INCENDIO.list(),
                SUBTYPE_ENDPOINTS.GUERRA.list(),
                SUBTYPE_ENDPOINTS.GENOCIDIO.list(),
                SUBTYPE_ENDPOINTS.DDHH.list(),
                SUBTYPE_ENDPOINTS.HAMBRUNA.list(),
            ]);

            const mapList = (res, type) =>
                (res.data.data || res.data).map((d) => ({ ...d, __type: type, __general: SUBTYPE_ENDPOINTS[type].general }));

            const all = [
                ...mapList(te, "TERREMOTO"),
                ...mapList(inu, "INUNDACION"),
                ...mapList(inc, "INCENDIO"),
                ...mapList(gu, "GUERRA"),
                ...mapList(ge, "GENOCIDIO"),
                ...mapList(dd, "DDHH"),
                ...mapList(ha, "HAMBRUNA"),
            ].sort((a, b) => new Date(b.fecha_inicio) - new Date(a.fecha_inicio));

            setItems(all);
        } catch {
            setMsg({ type: "error", text: "No se pudo cargar el listado." });
        } finally {
            setLoading(false);
            setTimeout(() => setMsg(null), 2500);
        }
    };
    useEffect(() => { loadAll(); }, []);

    // ----------------- Abrir/Editar -----------------
    const abrirNuevo = () => {
        if (!canWrite) return;
        setEditMode(false);
        setEditItem(null);
        setCategoria("NATURAL");
        setSubtipo("TERREMOTO");
        setForm(baseForm());
        setCoordError(null);
        setOpen(true);
    };

    const abrirEditar = (it) => {
        if (!canWrite) return;
        setEditMode(true);
        setEditItem(it);
        setCategoria(SUBTYPE_ENDPOINTS[it.__type].general);
        setSubtipo(it.__type);

        const f = baseForm();
        f.titulo = it.titulo || "";
        f.descripcion = it.descripcion || "";
        f.estado = it.estado || "ACTIVO";
        f.fecha_inicio = it.fecha_inicio ? new Date(it.fecha_inicio).toISOString().slice(0, 16) : "";
        f.fecha_fin = it.fecha_fin ? new Date(it.fecha_fin).toISOString().slice(0, 16) : "";
        f.pais = it.pais || ""; f.region = it.region || ""; f.ciudad = it.ciudad || "";
        if (it.ubicacion?.type === "Point" && Array.isArray(it.ubicacion.coordinates)) {
            f.lng = it.ubicacion.coordinates[0]; f.lat = it.ubicacion.coordinates[1];
        }
        f.afectados_muertos = it.afectados?.muertos || 0;
        f.afectados_heridos = it.afectados?.heridos || 0;
        f.afectados_desplazados = it.afectados?.desplazados || 0;

        const cfg = SUBTYPE_ENDPOINTS[it.__type].fields;
        cfg.forEach(field => {
            const val = getDeep(it, field.key, field.type === "bool" ? false : "");
            setDeep(f, field.key, val);
        });

        setForm(f);
        setCoordError(validarCoordenadas(f.lat, f.lng));
        setOpen(true);
    };

    const cerrar = () => {
        if (busy) return;
        setOpen(false);
        setEditMode(false);
        setEditItem(null);
        setForm(baseForm());
        setCoordError(null);
    };

    // ----------------- OnChange -----------------
    const onChangeCommon = (k, v) => setForm(prev => ({ ...prev, [k]: v }));
    const onChangeSpecific = (path, raw, type) => {
        let v = raw;
        if (type === "number") v = (raw === "" ? "" : Number(raw));
        if (type === "bool") v = Boolean(raw);
        setForm(prev => {
            const c = structuredClone(prev);
            setDeep(c, path, v);
            return c;
        });
    };

    // --------------- Build payload ---------------
    const buildPayload = () => {
        const userStr = localStorage.getItem("user");
        const me = userStr ? JSON.parse(userStr) : null;
        const creado_por = me?.id || null;

        const payload = {
            titulo: form.titulo,
            descripcion: form.descripcion,
            estado: form.estado,
            fecha_inicio: form.fecha_inicio ? new Date(form.fecha_inicio) : undefined,
            fecha_fin: form.fecha_fin ? new Date(form.fecha_fin) : undefined,
            pais: form.pais, region: form.region, ciudad: form.ciudad,
            ubicacion: (form.lat !== "" && form.lng !== "") ? { type: "Point", coordinates: [Number(form.lng), Number(form.lat)] } : undefined,
            afectados: {
                muertos: Number(form.afectados_muertos || 0),
                heridos: Number(form.afectados_heridos || 0),
                desplazados: Number(form.afectados_desplazados || 0),
            },
            creado_por,
        };

        SUBTYPE_ENDPOINTS[subtipo].fields.forEach(fld => {
            const val = getDeep(form, fld.key, "");
            if (fld.type === "tags") {
                const arr = (typeof val === "string" ? val : "").split(",").map(s => s.trim()).filter(Boolean);
                setDeep(payload, fld.key, arr);
            } else if (fld.type === "pairs") {
                const list = (typeof val === "string" ? val : "")
                    .split(";").map(s => s.trim()).filter(Boolean)
                    .map(pair => {
                        const [lugar, detalles] = pair.split(":").map(x => (x || "").trim());
                        return { lugar, detalles };
                    });
                setDeep(payload, fld.key, list);
            } else if (fld.type === "bool") {
                setDeep(payload, fld.key, Boolean(val));
            } else if (fld.type === "number") {
                setDeep(payload, fld.key, (val === "" ? undefined : Number(val)));
            } else {
                setDeep(payload, fld.key, val);
            }
        });

        return payload;
    };

    // ----------------- Guardar / Borrar -----------------
    const guardar = async (e) => {
        e.preventDefault();
        if (!canWrite) return;
        const err = validarCoordenadas(form.lat, form.lng);
        if (err) { setCoordError(err); return; }

        setBusy(true);
        try {
            const payload = buildPayload();
            if (editMode) {
                await SUBTYPE_ENDPOINTS[subtipo].update(editItem._id, payload);
                setMsg({ type: "ok", text: "Desastre actualizado." });
            } else {
                await SUBTYPE_ENDPOINTS[subtipo].create(payload);
                setMsg({ type: "ok", text: "Desastre creado." });
            }
            await loadAll();
            cerrar();
        } catch (err) {
            const text = err?.response?.data?.error || "No se pudo guardar.";
            setMsg({ type: "error", text });
        } finally {
            setBusy(false);
            setTimeout(() => setMsg(null), 2500);
        }
    };

    const borrar = async (it) => {
        if (!canWrite) return;
        const ok = confirm(`¿Eliminar ${it.__type} "${it.titulo}"?`);
        if (!ok) return;
        try {
            await SUBTYPE_ENDPOINTS[it.__type].remove(it._id);
            setMsg({ type: "ok", text: "Eliminado." });
            loadAll();
        } catch {
            setMsg({ type: "error", text: "No se pudo eliminar." });
        } finally {
            setTimeout(() => setMsg(null), 2000);
        }
    };

    // ----------------- Comentarios -----------------
    const colorSent = (s) => s === "POSITIVO" ? "#065f46" : s === "NEGATIVO" ? "#991b1b" : "#374151";
    const bgSent = (s) => s === "POSITIVO" ? "#ecfdf5" : s === "NEGATIVO" ? "#fef2f2" : "#f3f4f6";

    const loadComentarios = async (it) => {
        const tipoPlural = tipoToPluralPath(it.__type);
        if (!tipoPlural) return setComentarios([]);
        const soloPublicos = !(isAdmin || isPeriodista);
        try {
            const { data } = await axios.get(
                `${base}/api/desastres/${tipoPlural}/${it._id}/comentarios?soloPublicos=${soloPublicos ? "true" : "false"}`,
                { withCredentials: true }
            );
            setComentarios(data);
        } catch {
            setComentarios([]);
        }
    };

    const abrirComentarios = async (it) => {
        setComentSel(it);
        setOpenComentarios(true);
        await loadComentarios(it);
    };

    const enviarComentario = async (e) => {
        e.preventDefault();
        if (!comentSel || !comentText.trim()) return;
        setComentBusy(true);
        try {
            const tipoPlural = tipoToPluralPath(comentSel.__type);
            await axios.post(
                `${base}/api/desastres/${tipoPlural}/${comentSel._id}/comentarios`,
                { texto: comentText.trim() }
            );
            setComentText("");
            await loadComentarios(comentSel);
        } catch {
            // ignore
        } finally {
            setComentBusy(false);
        }
    };

    const moderarComentario = async (idComentario, accion /* "APROBAR" | "RECHAZAR" */) => {
        try {
            const tipoPlural = tipoToPluralPath(comentSel.__type);
            await axios.patch(
                `${base}/api/desastres/comentarios/${idComentario}/moderar`,
                { accion },
                { withCredentials: true }
            );
            await loadComentarios(comentSel);
        } catch {
            // ignore
        }
    };

    // =======================================================
    //                          UI
    // =======================================================
    return (
        <>
            <style>{`
        .wrap { max-width: 1100px; margin: 24px auto; padding: 0 16px; }
        .top { display:flex; align-items:center; gap:12px; margin-bottom:16px; }
        .title { margin:0; font-size:1.6rem; color:#111827; }
        .spacer { flex:1; }
        .btn { border:none; padding:10px 14px; border-radius:10px; cursor:pointer; font-weight:700; }
        .btn.primary { background:#0ea5e9; color:#fff; }
        .btn.ghost { background:#f3f4f6; color:#111827; }
        .btn.danger { background:#ef4444; color:#fff; }
        .btn:hover { filter: brightness(.95); }
        .btn[disabled] { opacity:.6; cursor:not-allowed; }

        .msg { padding:10px 12px; border-radius:10px; margin-bottom:12px; font-size:.95rem; }
        .msg.ok { background:#ecfdf5; color:#065f46; border:1px solid #a7f3d0; }
        .msg.error { background:#fef2f2; color:#991b1b; border:1px solid #fecaca; }

        .news { display:grid; gap:14px; }
        .card { border:1px solid #e5e7eb; border-radius:14px; background:#fff; padding:16px; transition: box-shadow .15s ease, transform .05s ease; }
        .card:hover { box-shadow:0 10px 28px rgba(0,0,0,.08); transform: translateY(-1px); }
        .hline { display:flex; align-items:center; gap:8px; }
        .badge { font-size:.75rem; padding:4px 8px; border-radius:999px; font-weight:700; }
        .b-nat { background:#dbeafe; color:#1e40af; }
        .b-hum { background:#fee2e2; color:#991b1b; }
        .subtype { color:#6b7280; font-weight:700; }
        .h1 { margin:6px 0; font-size:1.2rem; color:#111827; }
        .meta { color:#6b7280; font-size:.9rem; margin-bottom:6px; }
        .stats { display:flex; gap:12px; color:#374151; font-size:.9rem; flex-wrap: wrap; }
        .actions { display:flex; gap:8px; margin-top:10px; }
        .empty { padding:18px; color:#6b7280; border:1px dashed #e5e7eb; border-radius:14px; background:#fafafa; }

        /* Modal genérico con scroll interno */
        .overlay {
          position: fixed; inset: 0; background: rgba(0,0,0,.25);
          display: flex; align-items: center; justify-content: center; padding: 12px; z-index: 30;
        }
        .modal {
          background:#fff; width:100%; max-width:880px; border-radius:16px;
          box-shadow:0 12px 36px rgba(0,0,0,.2);
          display:flex; flex-direction:column;
          max-height:90vh; overscroll-behavior: contain;
        }
        .modal-header { padding:16px 18px 8px; border-bottom:1px solid #eef2f7; }
        .modal-body { padding:18px; overflow-y:auto; max-height: calc(90vh - 70px - 62px); }
        .modal-footer { padding:12px 18px 16px; border-top:1px solid #eef2f7; display:flex; gap:8px; justify-content:flex-end; }

        .grid { display:grid; gap:10px; grid-template-columns: repeat(2, 1fr); }
        .field { display:flex; flex-direction:column; gap:6px; }
        .input { width:100%; padding:10px 12px; border:1px solid #e5e7eb; border-radius:10px; font-size:.95rem; }
        .lbl { font-weight:600; color:#374151; }
        .chk { display:flex; align-items:center; gap:6px; }

        /* Modal comentarios */
        .comments-list { display:flex; flex-direction:column; gap:10px; }
        .comment { border:1px solid #e5e7eb; border-radius:12px; padding:10px 12px; background:#fff; }
        .comment-head { display:flex; align-items:center; gap:8px; margin-bottom:6px; font-size:.85rem; color:#6b7280; }
        .sent { font-size:.75rem; font-weight:700; padding:3px 8px; border-radius:999px; }
        .comment-actions { display:flex; gap:8px; margin-top:6px; }

        @media (max-width: 900px) {
          .grid { grid-template-columns: 1fr; }
          .modal { max-height:95vh; }
          .modal-body { max-height: calc(95vh - 70px - 62px); }
        }
      `}</style>

            <div className="top wrap">
                <h1 className="title">Desastres</h1>
                <div className="spacer" />
                <button className="btn ghost" onClick={loadAll} disabled={loading}>
                    {loading ? "Cargando..." : "Actualizar"}
                </button>
                {canWrite && <button className="btn primary" onClick={abrirNuevo}>Nuevo</button>}
            </div>

            <div className="wrap">
                {msg && <div className={`msg ${msg.type}`}>{msg.text}</div>}

                {items.length === 0 ? (
                    <div className="empty">Aún no hay registros.</div>
                ) : (
                    <div className="news">
                        {items.map((it) => (
                            <article className="card" key={`${it.__type}-${it._id}`}>
                                <div className="hline">
                                    <span className={`badge ${it.__general === "NATURAL" ? "b-nat" : "b-hum"}`}>{it.__general}</span>
                                    <span className="subtype">{it.__type}</span>
                                </div>
                                <h3 className="h1">{it.titulo}</h3>
                                <div className="meta">
                                    {new Date(it.fecha_inicio).toLocaleString()} · {it.ciudad || it.region || it.pais || "s/d"}
                                </div>
                                <p style={{ margin: "8px 0 10px", color: "#374151" }}>
                                    {it.descripcion || "Sin descripción."}
                                </p>

                                <div className="stats">
                                    <span>🕊️ {it.afectados?.muertos ?? 0} muertos</span>
                                    <span>🩹 {it.afectados?.heridos ?? 0} heridos</span>
                                    <span>🏚️ {it.afectados?.desplazados ?? 0} desplazados</span>
                                    <span>· Estado: <b>{it.estado}</b></span>
                                </div>

                                <div className="actions">
                                    <button className="btn ghost" onClick={() => abrirComentarios(it)}>Comentarios</button>
                                    {canWrite && (
                                        <>
                                            <button className="btn ghost" onClick={() => abrirEditar(it)}>Editar</button>
                                            <button className="btn danger" onClick={() => borrar(it)}>Eliminar</button>
                                        </>
                                    )}
                                </div>
                            </article>
                        ))}
                    </div>
                )}
            </div>

            {/* ---------------- Modal Crear/Editar ---------------- */}
            {open && (
                <div className="overlay" onClick={(e) => { if (e.target.classList.contains("overlay")) cerrar(); }}>
                    <div className="modal">
                        <div className="modal-header">
                            <h3 style={{ margin: 0 }}>{editMode ? "Editar desastre" : "Nuevo desastre"}</h3>
                            <p style={{ marginTop: 4, color: "#6b7280" }}>
                                {editMode ? `Tipo: ${subtipo} · Categoría: ${categoria}` : "Selecciona categoría y subtipo"}
                            </p>
                        </div>

                        <form onSubmit={guardar}>
                            <div className="modal-body">
                                <div className="grid">
                                    {/* Categoría/Subtipo (bloqueado en edición) */}
                                    <div className="field">
                                        <label className="lbl">Categoría</label>
                                        <select className="input" disabled={editMode} value={categoria} onChange={(e) => setCategoria(e.target.value)}>
                                            <option value="NATURAL">NATURAL</option>
                                            <option value="HUMANO">HUMANO</option>
                                        </select>
                                    </div>
                                    <div className="field">
                                        <label className="lbl">Subtipo</label>
                                        <select className="input" disabled={editMode} value={subtipo} onChange={(e) => setSubtipo(e.target.value)}>
                                            {CATS[categoria].map(t => <option key={t} value={t}>{t}</option>)}
                                        </select>
                                    </div>

                                    {/* Comunes */}
                                    <div className="field">
                                        <label className="lbl">Título</label>
                                        <input className="input" value={form.titulo} onChange={e => onChangeCommon("titulo", e.target.value)} />
                                    </div>
                                    <div className="field">
                                        <label className="lbl">Estado</label>
                                        <select className="input" value={form.estado} onChange={e => onChangeCommon("estado", e.target.value)}>
                                            <option>ACTIVO</option>
                                            <option>EN_SEGUIMIENTO</option>
                                            <option>FINALIZADO</option>
                                        </select>
                                    </div>

                                    <div className="field">
                                        <label className="lbl">Fecha inicio</label>
                                        <input type="datetime-local" className="input" value={form.fecha_inicio}
                                            onChange={e => onChangeCommon("fecha_inicio", e.target.value)} />
                                    </div>
                                    <div className="field">
                                        <label className="lbl">Fecha fin</label>
                                        <input type="datetime-local" className="input" value={form.fecha_fin}
                                            onChange={e => onChangeCommon("fecha_fin", e.target.value)} />
                                    </div>

                                    <div className="field">
                                        <label className="lbl">País</label>
                                        <input className="input" value={form.pais} onChange={e => onChangeCommon("pais", e.target.value)} />
                                    </div>
                                    <div className="field">
                                        <label className="lbl">Región</label>
                                        <input className="input" value={form.region} onChange={e => onChangeCommon("region", e.target.value)} />
                                    </div>
                                    <div className="field">
                                        <label className="lbl">Ciudad</label>
                                        <input className="input" value={form.ciudad} onChange={e => onChangeCommon("ciudad", e.target.value)} />
                                    </div>

                                    {/* Lat/Lng con rango */}
                                    <div className="field">
                                        <label className="lbl">Latitud</label>
                                        <input
                                            type="number" className="input" value={form.lat}
                                            onChange={e => { const v = e.target.value; onChangeCommon("lat", v); setCoordError(validarCoordenadas(v, form.lng)); }}
                                            onBlur={e => { let v = Number(e.target.value); if (!Number.isNaN(v)) { if (v < -90) v = -90; if (v > 90) v = 90; onChangeCommon("lat", String(v)); setCoordError(validarCoordenadas(v, form.lng)); } }}
                                            min={-90} max={90} step="0.000001" placeholder="ej. 15.31"
                                        />
                                    </div>
                                    <div className="field">
                                        <label className="lbl">Longitud</label>
                                        <input
                                            type="number" className="input" value={form.lng}
                                            onChange={e => { const v = e.target.value; onChangeCommon("lng", v); setCoordError(validarCoordenadas(form.lat, v)); }}
                                            onBlur={e => { let v = Number(e.target.value); if (!Number.isNaN(v)) { if (v < -180) v = -180; if (v > 180) v = 180; onChangeCommon("lng", String(v)); setCoordError(validarCoordenadas(form.lat, v)); } }}
                                            min={-180} max={180} step="0.000001" placeholder="ej. -91.47"
                                        />
                                    </div>

                                    <div className="field">
                                        <label className="lbl">Muertos</label>
                                        <input type="number" className="input" value={form.afectados_muertos}
                                            onChange={e => onChangeCommon("afectados_muertos", e.target.value)} min={0} step="1" />
                                    </div>
                                    <div className="field">
                                        <label className="lbl">Heridos</label>
                                        <input type="number" className="input" value={form.afectados_heridos}
                                            onChange={e => onChangeCommon("afectados_heridos", e.target.value)} min={0} step="1" />
                                    </div>
                                    <div className="field">
                                        <label className="lbl">Desplazados</label>
                                        <input type="number" className="input" value={form.afectados_desplazados}
                                            onChange={e => onChangeCommon("afectados_desplazados", e.target.value)} min={0} step="1" />
                                    </div>

                                    <div className="field" style={{ gridColumn: "1 / -1" }}>
                                        <label className="lbl">Descripción</label>
                                        <textarea className="input" rows={3} value={form.descripcion}
                                            onChange={e => onChangeCommon("descripcion", e.target.value)} />
                                    </div>

                                    {coordError && (
                                        <div className="msg error" style={{ gridColumn: "1 / -1" }}>{coordError}</div>
                                    )}

                                    {/* Específicos dinámicos */}
                                    <div className="field" style={{ gridColumn: "1 / -1" }}>
                                        <label className="lbl">Datos específicos ({subtipo})</label>
                                        <div className="grid">
                                            {SUBTYPE_ENDPOINTS[subtipo].fields.map(f => {
                                                const val = getDeep(form, f.key, f.type === "bool" ? false : "");
                                                if (f.type === "select") {
                                                    return (
                                                        <div className="field" key={f.key}>
                                                            <label>{f.label}</label>
                                                            <select className="input" value={val} onChange={e => onChangeSpecific(f.key, e.target.value, f.type)}>
                                                                <option value="">-- seleccionar --</option>
                                                                {f.options.map(op => <option key={op} value={op}>{op}</option>)}
                                                            </select>
                                                        </div>
                                                    );
                                                }
                                                if (f.type === "bool") {
                                                    return (
                                                        <div className="field" key={f.key}>
                                                            <label className="chk">
                                                                <input type="checkbox" checked={!!val} onChange={e => onChangeSpecific(f.key, e.target.checked, f.type)} /> {f.label}
                                                            </label>
                                                        </div>
                                                    );
                                                }
                                                if (f.type === "date") {
                                                    return (
                                                        <div className="field" key={f.key}>
                                                            <label>{f.label}</label>
                                                            <input type="datetime-local" className="input" value={val} onChange={e => onChangeSpecific(f.key, e.target.value, f.type)} />
                                                        </div>
                                                    );
                                                }
                                                return (
                                                    <div className="field" key={f.key}>
                                                        <label>{f.label}</label>
                                                        <input
                                                            className="input"
                                                            type={f.type === "number" ? "number" : "text"}
                                                            value={val}
                                                            min={f.min}
                                                            max={f.max}
                                                            step={f.step || (f.type === "number" ? "0.01" : undefined)}
                                                            onChange={(e) => onChangeSpecific(f.key, e.target.value, f.type)}
                                                        />
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="modal-footer">
                                <button type="button" className="btn ghost" onClick={cerrar} disabled={busy}>Cancelar</button>
                                <button type="submit" className="btn primary" disabled={busy || !canWrite || !!coordError}>
                                    {busy ? (editMode ? "Guardando..." : "Creando...") : (editMode ? "Guardar cambios" : "Crear")}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* ---------------- Modal Comentarios ---------------- */}
            {openComentarios && comentSel && (
                <div className="overlay" onClick={(e) => { if (e.target.classList.contains("overlay")) setOpenComentarios(false); }}>
                    <div className="modal" style={{ maxWidth: 760 }}>
                        <div className="modal-header">
                            <h3 style={{ margin: 0 }}>Comentarios · {comentSel.__type} · {comentSel.titulo}</h3>
                            <p style={{ marginTop: 4, color: "#6b7280" }}>
                                {new Date(comentSel.fecha_inicio).toLocaleString()} · {comentSel.ciudad || comentSel.region || comentSel.pais || "s/d"}
                            </p>
                        </div>

                        <div className="modal-body">
                            {/* Form nuevo comentario */}
                            <form onSubmit={enviarComentario} style={{ marginBottom: 12 }}>
                                <div className="field">
                                    <label className="lbl">Nuevo comentario</label>
                                    <textarea
                                        className="input"
                                        rows={2}
                                        placeholder="Escribe tu comentario (si contiene lenguaje inapropiado podría quedar oculto)"
                                        value={comentText}
                                        onChange={e => setComentText(e.target.value)}
                                    />
                                </div>
                                <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
                                    <button type="button" className="btn ghost" onClick={() => setOpenComentarios(false)}>Cerrar</button>
                                    <button type="submit" className="btn primary" disabled={comentBusy || !comentText.trim()}>
                                        {comentBusy ? "Enviando..." : "Publicar"}
                                    </button>
                                </div>
                            </form>

                            {/* Listado */}
                            <div className="comments-list">
                                {comentarios.map(c => {
                                    const chipStyle = { background: bgSent(c.sentimiento), color: colorSent(c.sentimiento) };
                                    return (
                                        <div className="comment" key={c._id}>
                                            <div className="comment-head">
                                                <span className="sent" style={chipStyle}>{c.sentimiento}</span>
                                                <span>· {new Date(c.creadoEn).toLocaleString()}</span>
                                                <span>· {c.es_publico ? "PÚBLICO" : "OCULTO"}</span>
                                            </div>
                                            <div style={{ color: "#111827" }}>{c.texto}</div>

                                            {isAdmin && (
                                                <div className="comment-actions">
                                                    {!c.es_publico && (
                                                        <button className="btn primary" onClick={() => moderarComentario(c._id, "APROBAR")}>Aceptar</button>
                                                    )}
                                                    {c.es_publico && (
                                                        <button className="btn danger" onClick={() => moderarComentario(c._id, "RECHAZAR")}>Ocultar</button>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                                {comentarios.length === 0 && <div className="empty">Aún no hay comentarios.</div>}
                            </div>
                        </div>

                        <div className="modal-footer">
                            <button className="btn ghost" onClick={() => setOpenComentarios(false)}>Cerrar</button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
