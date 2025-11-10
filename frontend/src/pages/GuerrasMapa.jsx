// src/paginas/GuerrasMapa.jsx
// @ts-nocheck
import { useEffect, useMemo, useRef, useState } from "react";
import axios from "axios";
import 'leaflet/dist/leaflet.css';
import { MapContainer, TileLayer, CircleMarker, Polygon, Popup, useMap } from "react-leaflet";

const base = import.meta.env.VITE_API_URL;

// ---- helpers de geometría ----
function toLatLng([lng, lat]) { return [lat, lng]; }
function polygonToLatLngs(geo) {
    // Soporta Polygon (array de anillos) — toma el anillo exterior
    // GeoJSON: coordinates: [ [ [lng,lat], ... ] , ... ]
    const rings = geo?.coordinates || [];
    const outer = rings[0] || [];
    return outer.map(toLatLng);
}
function getFeatureCenter(geo) {
    if (!geo) return [20, 0];
    if (geo.type === "Point") return toLatLng(geo.coordinates || [0, 0]);
    if (geo.type === "Polygon") {
        const pts = polygonToLatLngs(geo);
        if (pts.length === 0) return [20, 0];
        // centroide simple (promedio)
        const acc = pts.reduce((s, [lat, lng]) => [s[0] + lat, s[1] + lng], [0, 0]);
        return [acc[0] / pts.length, acc[1] / pts.length];
    }
    return [20, 0];
}

// color por estado
function estadoColor(estado) {
    switch (estado) {
        case "ACTIVO": return "#dc2626"; // rojo
        case "EN_SEGUIMIENTO": return "#f59e0b"; // ámbar
        case "FINALIZADO": return "#16a34a"; // verde
        default: return "#374151";
    }
}

// controla vista del mapa desde fuera
function FlyTo({ center, zoom = 6, when }) {
    const map = useMap();
    useEffect(() => { if (center && when) map.flyTo(center, zoom, { duration: 0.8 }); }, [center, when]);
    return null;
}

export default function GuerrasMapa() {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(false);
    const [msg, setMsg] = useState(null);

    // control de centrar a un ítem desde el listado
    const [flyCenter, setFlyCenter] = useState(null);
    const [flyToken, setFlyToken] = useState(0); // truquito para disparar FlyTo

    // guardar refs de popups para abrirlos al click desde lista
    const popupRefs = useRef({}); // { guerraId: L.Popup }

    // filtros simples opcionales
    const [qEstado, setQEstado] = useState(""); // "", ACTIVO, EN_SEGUIMIENTO, FINALIZADO
    const [qTexto, setQTexto] = useState("");

    const load = async () => {
        setLoading(true);
        try {
            const { data } = await axios.get(`${base}/api/humanos/guerras`, { params: { limit: 1000 } });
            const arr = data?.data || data || [];
            setItems(arr);
        } catch {
            setMsg("No se pudo cargar.");
            setTimeout(() => setMsg(null), 2000);
        } finally {
            setLoading(false);
        }
    };
    useEffect(() => { load(); }, []);

    const filtrados = useMemo(() => {
        return items
            .filter(it => !qEstado || it.estado === qEstado)
            .filter(it => {
                if (!qTexto.trim()) return true;
                const t = qTexto.toLowerCase();
                return [it.titulo, it.descripcion, (it.pais || ""), (it.region || ""), (it.ciudad || "")].some(s => (s || "").toLowerCase().includes(t))
                    || (it.actores_involucrados || []).some(a => (a || "").toLowerCase().includes(t))
                    || (it.armamento_usado || []).some(a => (a || "").toLowerCase().includes(t));
            });
    }, [items, qEstado, qTexto]);

    const worldCenter = [20, 0]; // centro por defecto

    const abrirDesdeLista = (g) => {
        const c = getFeatureCenter(g.ubicacion);
        setFlyCenter(c);
        setFlyToken(x => x + 1);
        // abre el popup tras pequeño delay para que el flyTo termine
        setTimeout(() => {
            const ref = popupRefs.current[g._id];
            if (ref && ref._source) {
                try { ref._source.openPopup(); } catch { }
            }
        }, 900);
    };

    return (
        <>
            <style>{`
        .wrap{max-width:1200px;margin:20px auto;padding:0 14px;display:grid;grid-template-columns: 1fr 340px;gap:12px}
        .panel{border:1px solid #e5e7eb;border-radius:14px;background:#fff;overflow:hidden}
        .panel .hd{padding:10px 12px;border-bottom:1px solid #eef2f7;display:flex;gap:8px;align-items:center}
        .panel .bd{padding:10px 12px}
        .filters{display:flex;gap:8px;flex-wrap:wrap}
        .input{border:1px solid #e5e7eb;border-radius:10px;padding:8px 10px}
        .list{display:flex;flex-direction:column;gap:8px;max-height:70vh;overflow:auto}
        .item{border:1px solid #e5e7eb;border-radius:10px;padding:10px;cursor:pointer}
        .item:hover{background:#f9fafb}
        .title{margin:0 0 4px;font-weight:700;color:#111827}
        .meta{color:#6b7280;font-size:.85rem}
        .badge{font-size:.72rem;padding:2px 8px;border-radius:999px;font-weight:700;margin-left:6px}
      `}</style>

            <div className="wrap">
                {/* MAPA */}
                <div className="panel" style={{ minHeight: 520 }}>
                    <div className="hd">
                        <h3 style={{ margin: 0 }}>Mapa de guerras y conflictos</h3>
                        {loading && <span className="badge" style={{ background: "#eef2ff", color: "#3730a3" }}>Cargando…</span>}
                    </div>
                    <div className="bd" style={{ padding: 0 }}>
                        <MapContainer
                            center={worldCenter}
                            zoom={3}
                            minZoom={2}
                            style={{ height: 520, width: "100%" }}
                            worldCopyJump
                        >
                            <TileLayer
                                attribution='&copy; OpenStreetMap contributors'
                                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                            />

                            {/* Control programático de vuelo */}
                            <FlyTo center={flyCenter} when={flyToken} />

                            {filtrados.map(g => {
                                const color = estadoColor(g.estado);
                                if (g.ubicacion?.type === "Polygon") {
                                    const latlngs = polygonToLatLngs(g.ubicacion);
                                    const center = getFeatureCenter(g.ubicacion);
                                    return (
                                        <Polygon key={g._id} positions={latlngs} pathOptions={{ color, weight: 2, fillOpacity: 0.15 }}>
                                            <Popup ref={(p) => (popupRefs.current[g._id] = p)}>
                                                <PopupContent g={g} />
                                            </Popup>
                                            {/* Marcador de centroide visual (círculo pequeño) */}
                                            <CircleMarker center={center} radius={5} pathOptions={{ color, fillColor: color, fillOpacity: .9 }} />
                                        </Polygon>
                                    );
                                }
                                // por defecto: Point
                                const center = getFeatureCenter(g.ubicacion);
                                return (
                                    <CircleMarker
                                        key={g._id}
                                        center={center}
                                        radius={7}
                                        pathOptions={{ color, fillColor: color, fillOpacity: .9, weight: 2 }}
                                    >
                                        <Popup ref={(p) => (popupRefs.current[g._id] = p)}>
                                            <PopupContent g={g} />
                                        </Popup>
                                    </CircleMarker>
                                );
                            })}
                        </MapContainer>
                    </div>
                </div>

                {/* SIDEBAR */}
                <div className="panel">
                    <div className="hd">
                        <div className="filters" style={{ width: "100%" }}>
                            <select className="input" value={qEstado} onChange={e => setQEstado(e.target.value)}>
                                <option value="">Todos los estados</option>
                                <option value="ACTIVO">ACTIVO</option>
                                <option value="EN_SEGUIMIENTO">EN_SEGUIMIENTO</option>
                                <option value="FINALIZADO">FINALIZADO</option>
                            </select>
                            <input
                                className="input" style={{ flex: 1 }}
                                placeholder="Buscar por título, país, actores, armamento…"
                                value={qTexto} onChange={e => setQTexto(e.target.value)}
                            />
                            <button className="input" style={{ cursor: "pointer" }} onClick={load}>Actualizar</button>
                        </div>
                    </div>
                    <div className="bd">
                        <div className="list">
                            {filtrados.map(g => {
                                const c = estadoColor(g.estado);
                                return (
                                    <div key={g._id} className="item" onClick={() => abrirDesdeLista(g)}>
                                        <div className="title">
                                            {g.titulo}
                                            <span className="badge" style={{ background: "#f3f4f6", color: c, border: `1px solid ${c}` }}>{g.estado}</span>
                                        </div>
                                        <div className="meta">
                                            {new Date(g.fecha_inicio).toLocaleDateString()} · {g.ciudad || g.region || g.pais || "s/d"}
                                        </div>
                                        {g.personas_afectadas ? (
                                            <div className="meta">👥 Afectadas: <b>{g.personas_afectadas}</b></div>
                                        ) : null}
                                    </div>
                                );
                            })}
                            {filtrados.length === 0 && <div className="item">Sin registros para los filtros actuales.</div>}
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}

// ---- Contenido del popup (detalle) ----
function PopupContent({ g }) {
    const actores = (g.actores_involucrados || []).join(", ") || "s/d";
    const armas = (g.armamento_usado || []).join(", ") || "s/d";
    const afect = g.personas_afectadas ?? "s/d";
    const muertos = g.afectados?.muertos ?? 0;
    const heridos = g.afectados?.heridos ?? 0;
    const desplaz = g.afectados?.desplazados ?? 0;

    return (
        <div style={{ maxWidth: 280 }}>
            <div style={{ fontWeight: 800, marginBottom: 6 }}>{g.titulo}</div>
            <div style={{ color: "#374151", marginBottom: 6 }}>{g.descripcion || "Sin descripción."}</div>
            <div style={{ fontSize: ".9rem", color: "#6b7280", marginBottom: 6 }}>
                {new Date(g.fecha_inicio).toLocaleString()}
                {g.fecha_fin && <> — {new Date(g.fecha_fin).toLocaleString()}</>}
                <br />
                {g.ciudad || g.region || g.pais || "Ubicación s/d"}
            </div>
            <div style={{ fontSize: ".9rem" }}>
                <div><b>Actores:</b> {actores}</div>
                <div><b>Armamento:</b> {armas}</div>
                <div><b>Personas afectadas:</b> {afect}</div>
                <div style={{ marginTop: 6 }}>
                    <b>Impacto:</b> 🕊️ {muertos} muertos · 🩹 {heridos} heridos · 🏚️ {desplaz} desplazados
                </div>
            </div>
        </div>
    );
}
