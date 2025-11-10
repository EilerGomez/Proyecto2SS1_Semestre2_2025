// src/paginas/GenocidiosMapa.jsx
// @ts-nocheck
import { useEffect, useMemo, useRef, useState } from "react";
import axios from "axios";
import {
    MapContainer,
    TileLayer,
    CircleMarker,
    Polygon,
    Popup,
    LayersControl,
    useMap,
} from "react-leaflet";
import "leaflet/dist/leaflet.css";

const base = import.meta.env.VITE_API_URL;
const { BaseLayer } = LayersControl;

// ------- helpers -------
const fmtDate = (d) => (d ? new Date(d).toLocaleString() : "s/d");
const num = (n) => (n ?? 0).toLocaleString();

const colorByImpact = (g) => {
    const v = (g.victimas_fatales || 0) + (g.desaparecidos || 0);
    if (v >= 500) return "#ef4444"; // alto
    if (v >= 100) return "#f59e0b"; // medio
    return "#22c55e"; // bajo
};

// Ajusta el mapa a todos los puntos/polígonos
function FitBounds({ pts, polys, trigger }) {
    const map = useMap();
    useEffect(() => {
        const bounds = [];
        pts.forEach(([lat, lng]) => bounds.push([lat, lng]));
        polys.forEach((poly) => poly.forEach(([lat, lng]) => bounds.push([lat, lng])));
        if (bounds.length > 0) {
            map.fitBounds(bounds, { padding: [40, 40] });
        }
    }, [trigger, pts, polys]);
    return null;
}

export default function GenocidiosMapa() {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(false);
    const [msg, setMsg] = useState(null);

    // filtros
    const [q, setQ] = useState("");
    const [from, setFrom] = useState("");
    const [to, setTo] = useState("");
    const [minVictimas, setMinVictimas] = useState(0);

    // selección / panel
    const [sel, setSel] = useState(null);

    // trigger para refit manual
    const [fitKey, setFitKey] = useState(0);

    // ------- cargar datos -------
    const load = async () => {
        setLoading(true);
        try {
            const params = {};
            if (from) params.from = from;
            if (to) params.to = to;
            if (q.trim()) params.q = q.trim();

            const { data } = await axios.get(`${base}/api/humanos/genocidios`, { params });
            const list = data.data ?? data;
            setItems(Array.isArray(list) ? list : []);
            // refit al cargar
            setFitKey((k) => k + 1);
        } catch {
            setItems([]);
            setMsg("No se pudo cargar genocidios.");
            setTimeout(() => setMsg(null), 2200);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { load(); }, []);

    // ------- filtros front -------
    const filtered = useMemo(() => {
        return items.filter((g) => {
            const total = (g.victimas_fatales || 0) + (g.desaparecidos || 0);
            if (total < Number(minVictimas || 0)) return false;
            if (q.trim()) {
                const t = `${g.titulo || ""} ${g.descripcion || ""} ${(g.grupos_afectados || []).join(" ")}`.toLowerCase();
                if (!t.includes(q.trim().toLowerCase())) return false;
            }
            return true;
        });
    }, [items, q, minVictimas]);

    // puntos y polígonos para fitbounds
    const pts = useMemo(() => {
        return filtered
            .filter((g) => g?.ubicacion?.type === "Point" && Array.isArray(g.ubicacion.coordinates))
            .map((g) => [g.ubicacion.coordinates[1], g.ubicacion.coordinates[0]]); // [lat,lng]
    }, [filtered]);

    const polys = useMemo(() => {
        return filtered
            .filter((g) => g?.ubicacion?.type === "Polygon" && Array.isArray(g.ubicacion.coordinates))
            // GeoJSON Polygon: [[[lng,lat],...]]
            .map((g) => g.ubicacion.coordinates[0].map(([lng, lat]) => [lat, lng]));
    }, [filtered]);

    // ------- estilos -------
    const styles = {
        wrap: { maxWidth: 1300, margin: "18px auto", padding: "0 14px" },
        bar: { display: "flex", gap: 8, alignItems: "center", marginBottom: 10, flexWrap: "wrap" },
        input: { padding: "9px 10px", border: "1px solid #e5e7eb", borderRadius: 10 },
        btn: { border: "none", padding: "10px 14px", borderRadius: 10, fontWeight: 700, cursor: "pointer" },
        primary: { background: "#0ea5e9", color: "#fff" },
        ghost: { background: "#f3f4f6" },
        legend: {
            position: "absolute", left: 12, bottom: 14, background: "rgba(17,24,39,.85)",
            color: "#fff", padding: "10px 12px", borderRadius: 10, fontSize: ".85rem", zIndex: 400
        },
        count: {
            position: "absolute", left: 12, bottom: 100, background: "rgba(17,24,39,.85)",
            color: "#fff", padding: "6px 10px", borderRadius: 8, fontSize: ".85rem", zIndex: 400
        },
        panel: {
            position: "absolute", right: 12, top: 12, width: 360, maxWidth: "90vw",
            background: "rgba(17,24,39,.98)", color: "#e5e7eb", borderRadius: 12,
            boxShadow: "0 12px 36px rgba(0,0,0,.4)", zIndex: 401
        },
        row: { display: "grid", gridTemplateColumns: "140px 1fr", gap: 6, padding: "6px 0", borderBottom: "1px solid rgba(255,255,255,.07)" },
        key: { color: "#9ca3af" },
        val: { color: "#f9fafb" },
        pill: { display: "inline-block", padding: "2px 8px", borderRadius: 999, fontWeight: 700, fontSize: ".75rem", marginRight: 6 },
        mapShell: { height: "72vh", position: "relative", borderRadius: 14, overflow: "hidden", border: "1px solid #e5e7eb" }
    };

    return (
        <div style={styles.wrap}>
            <div style={styles.bar}>
                <h2 style={{ margin: 0, marginRight: 8 }}>Genocidios · Mapa</h2>

                <input
                    style={styles.input}
                    placeholder="Buscar (título / grupos…)"
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                />
                <input
                    type="date"
                    style={styles.input}
                    value={from}
                    onChange={(e) => setFrom(e.target.value)}
                    title="Desde"
                />
                <input
                    type="date"
                    style={styles.input}
                    value={to}
                    onChange={(e) => setTo(e.target.value)}
                    title="Hasta"
                />
                <input
                    type="number"
                    min={0}
                    style={{ ...styles.input, width: 130 }}
                    value={minVictimas}
                    onChange={(e) => setMinVictimas(e.target.value)}
                    placeholder="Mín. víctimas"
                    title="Mínimo (fallecidos+desaparecidos)"
                />

                <button style={{ ...styles.btn, ...styles.primary }} onClick={load} disabled={loading}>
                    {loading ? "Cargando…" : "Actualizar"}
                </button>
                <button style={{ ...styles.btn, ...styles.ghost }} onClick={() => setFitKey((k) => k + 1)}>
                    Enfocar todos
                </button>
            </div>

            <div style={styles.mapShell}>
                <MapContainer center={[15.5, -90.3]} zoom={5} style={{ height: "100%", width: "100%" }}>
                    {/* Selector de capas (claro/oscuro) */}
                    <LayersControl position="topright">
                        <BaseLayer checked name="Claro (OSM)">
                            <TileLayer
                                attribution='&copy; OpenStreetMap contributors'
                                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                            />
                        </BaseLayer>
                        <BaseLayer name="Oscuro (Carto)">
                            <TileLayer
                                attribution="&copy; OpenStreetMap & CARTO"
                                url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                            />
                        </BaseLayer>
                    </LayersControl>

                    <FitBounds pts={pts} polys={polys} trigger={fitKey} />

                    {/* PUNTOS */}
                    {filtered.map((g) => {
                        if (g?.ubicacion?.type !== "Point" || !Array.isArray(g.ubicacion.coordinates)) return null;
                        const [lng, lat] = g.ubicacion.coordinates;
                        const color = colorByImpact(g);
                        const radius = Math.max(6, Math.min(18, ((g.victimas_fatales || 0) + (g.desaparecidos || 0)) ** 0.35));
                        return (
                            <CircleMarker
                                key={g._id}
                                center={[lat, lng]}
                                pathOptions={{ color, fillColor: color, fillOpacity: 0.85 }}
                                radius={radius}
                                eventHandlers={{ click: () => setSel(g) }}
                            >
                                <Popup>
                                    <strong>{g.titulo}</strong>
                                    <div style={{ fontSize: ".85rem", marginTop: 6 }}>
                                        {g.ciudad || g.region || g.pais || "s/d"}<br />
                                        <b>Inicio:</b> {fmtDate(g.fecha_inicio)}
                                    </div>
                                </Popup>
                            </CircleMarker>
                        );
                    })}

                    {/* POLÍGONOS */}
                    {filtered.map((g) => {
                        if (g?.ubicacion?.type !== "Polygon" || !Array.isArray(g.ubicacion.coordinates)) return null;
                        const rings = g.ubicacion.coordinates[0].map(([lng, lat]) => [lat, lng]);
                        const color = colorByImpact(g);
                        return (
                            <Polygon
                                key={g._id}
                                positions={rings}
                                pathOptions={{ color, fillColor: color, fillOpacity: 0.25 }}
                                eventHandlers={{ click: () => setSel(g) }}
                            >
                                <Popup>
                                    <strong>{g.titulo}</strong>
                                    <div style={{ fontSize: ".85rem", marginTop: 6 }}>
                                        {g.ciudad || g.region || g.pais || "s/d"}<br />
                                        <b>Inicio:</b> {fmtDate(g.fecha_inicio)}
                                    </div>
                                </Popup>
                            </Polygon>
                        );
                    })}
                </MapContainer>

                {/* contador */}
                <div style={styles.count}>Incidentes: <b>{filtered.length}</b></div>

                {/* leyenda */}
                <div style={styles.legend}>
                    <div style={{ fontWeight: 700, marginBottom: 6 }}>Leyenda</div>
                    <div style={{ display: "grid", gap: 6 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                            <span style={{ width: 12, height: 12, background: "#22c55e", borderRadius: 999 }} />
                            Bajo (&lt; 100)
                        </div>
                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                            <span style={{ width: 12, height: 12, background: "#f59e0b", borderRadius: 999 }} />
                            Medio (100–499)
                        </div>
                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                            <span style={{ width: 12, height: 12, background: "#ef4444", borderRadius: 999 }} />
                            Alto (≥ 500)
                        </div>
                    </div>
                </div>

                {/* panel lateral */}
                {sel && (
                    <div style={styles.panel}>
                        <div style={{ padding: "12px 14px", borderBottom: "1px solid rgba(255,255,255,.08)", display: "flex", alignItems: "center" }}>
                            <div style={{ fontWeight: 800, fontSize: "1rem", flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                                {sel.titulo}
                            </div>
                            <button
                                onClick={() => setSel(null)}
                                style={{ ...styles.btn, ...styles.ghost, background: "#111827", color: "#fff" }}
                            >
                                ✕
                            </button>
                        </div>

                        <div style={{ padding: "10px 14px" }}>
                            <div style={{ marginBottom: 8 }}>
                                <span style={{ ...styles.pill, background: "#0ea5e9", color: "#fff" }}>{sel.estado}</span>
                                {Array.isArray(sel.grupos_afectados) && sel.grupos_afectados.slice(0, 3).map((g) => (
                                    <span key={g} style={{ ...styles.pill, background: "rgba(59,130,246,.15)", color: "#bfdbfe" }}>{g}</span>
                                ))}
                            </div>

                            <div style={styles.row}><div style={styles.key}>Inicio</div><div style={styles.val}>{fmtDate(sel.fecha_inicio)}</div></div>
                            <div style={styles.row}><div style={styles.key}>Fin</div><div style={styles.val}>{fmtDate(sel.fecha_fin)}</div></div>
                            <div style={styles.row}><div style={styles.key}>Ubicación</div>
                                <div style={styles.val}>{sel.ciudad || sel.region || sel.pais || "s/d"}</div>
                            </div>
                            <div style={styles.row}><div style={styles.key}>Víctimas fatales</div><div style={styles.val}>{num(sel.victimas_fatales)}</div></div>
                            <div style={styles.row}><div style={styles.key}>Desaparecidos</div><div style={styles.val}>{num(sel.desaparecidos)}</div></div>
                            <div style={styles.row}><div style={styles.key}>Muertos</div><div style={styles.val}>{num(sel.afectados?.muertos)}</div></div>
                            <div style={styles.row}><div style={styles.key}>Heridos</div><div style={styles.val}>{num(sel.afectados?.heridos)}</div></div>
                            <div style={styles.row}><div style={styles.key}>Desplazados</div><div style={styles.val}>{num(sel.afectados?.desplazados)}</div></div>

                            {Array.isArray(sel.lugares_de_sucesos) && sel.lugares_de_sucesos.length > 0 && (
                                <div style={{ marginTop: 10 }}>
                                    <div style={{ ...styles.key, marginBottom: 6 }}>Lugares de sucesos</div>
                                    <div style={{ border: "1px solid rgba(255,255,255,.08)", borderRadius: 10, overflow: "hidden" }}>
                                        {sel.lugares_de_sucesos.map((l, i) => (
                                            <div key={i} style={{ padding: "8px 10px", borderBottom: "1px solid rgba(255,255,255,.07)" }}>
                                                <div style={{ color: "#f9fafb", fontWeight: 700 }}>{l.lugar}</div>
                                                <div style={{ color: "#d1d5db", fontSize: ".9rem" }}>{l.detalles || "sin detalle"}</div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {sel.descripcion && (
                                <div style={{ marginTop: 10 }}>
                                    <div style={{ ...styles.key, marginBottom: 6 }}>Descripción</div>
                                    <div style={{ color: "#e5e7eb", lineHeight: 1.4 }}>{sel.descripcion}</div>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>

            {msg && <div style={{ marginTop: 10, color: "#991b1b" }}>{msg}</div>}
        </div>
    );
}
