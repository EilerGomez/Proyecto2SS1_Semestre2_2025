// src/paginas/ComentariosAlertasPendientes.jsx
// @ts-nocheck
import { useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext.jsx";

export default function ComentariosAlertasPendientes() {
    const { user } = useAuth();
    const base = import.meta.env.VITE_API_URL;

    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(false);
    const [msg, setMsg] = useState(null);

    const load = async () => {
        setLoading(true);
        try {
            // Endpoint sugerido en el backend:
            // GET /api/alertas/comentarios/moderar?publico=false
            const { data } = await axios.get(`${base}/api/alertas/comentarios/no-publicos`, { withCredentials: true });
            setItems(data?.data || data || []);
        } catch {
            setMsg("No se pudo cargar.");
            setTimeout(() => setMsg(null), 2000);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { load(); }, []);

    const aprobar = async (id) => {
        await axios.patch(`${base}/api/alertas/comentarios/${id}/moderar`, { accion: "ACEPTAR" }, { withCredentials: true });
        await load();
    };
    const rechazar = async (id) => {
        await axios.patch(`${base}/api/alertas/comentarios/${id}/moderar`, { accion: "RECHAZAR" }, { withCredentials: true });
        await load();
    };
    const eliminar = async (id) => {
        const ok = confirm("¿Eliminar comentario?");
        if (!ok) return;
        await axios.delete(`${base}/api/alertas/comentarios/${id}`, { withCredentials: true });
        await load();
    };

    if (!user || user.rol !== "ADMIN") {
        return <div style={{ padding: 16 }}>No autorizado</div>;
    }

    return (
        <>
            <style>{`
        .wrap{max-width:1000px;margin:24px auto;padding:0 16px}
        .top{display:flex;align-items:center;gap:8px;margin-bottom:12px}
        .sp{flex:1}
        .btn{border:none;padding:10px 14px;border-radius:10px;cursor:pointer;font-weight:700}
        .btn.primary{background:#0ea5e9;color:#fff}
        .btn.ghost{background:#f3f4f6}
        .btn.danger{background:#ef4444;color:#fff}
        .list{display:flex;flex-direction:column;gap:12px}
        .item{border:1px solid #e5e7eb;border-radius:12px;padding:12px;background:#fff}
        .head{display:flex;flex-wrap:wrap;gap:8px;align-items:center;color:#6b7280;font-size:.9rem;margin-bottom:6px}
        .sent{font-size:.75rem;font-weight:700;padding:3px 8px;border-radius:999px}
        .actions{display:flex;gap:8px;margin-top:8px;flex-wrap:wrap}
        .id{font-family:ui-monospace, SFMono-Regular, Menlo, monospace;color:#374151}
      `}</style>

            <div className="wrap">
                <div className="top">
                    <h2 style={{ margin: 0 }}>Comentarios de alertas ocultos / pendientes</h2>
                    <div className="sp" />
                    <button className="btn ghost" onClick={load} disabled={loading}>{loading ? "Cargando..." : "Actualizar"}</button>
                </div>

                {msg && <div style={{ marginBottom: 10 }}>{msg}</div>}

                <div className="list">
                    {items.map(c => {
                        const chipBg = c.sentimiento === "POSITIVO" ? "#ecfdf5" : c.sentimiento === "NEGATIVO" ? "#fef2f2" : "#f3f4f6";
                        const chipFg = c.sentimiento === "POSITIVO" ? "#065f46" : c.sentimiento === "NEGATIVO" ? "#991b1b" : "#374151";
                        return (
                            <div className="item" key={c._id}>
                                <div className="head">
                                    <span className="sent" style={{ background: chipBg, color: chipFg }}>{c.sentimiento}</span>
                                    <span>· {new Date(c.creadoEn).toLocaleString()}</span>
                                    <span>· Alerta: <span className="id">{c.id_alerta}</span></span>
                                    {!c.es_publico && <span>· <b>OCULTO</b></span>}
                                </div>
                                <div style={{ color: "#111827" }}>{c.texto}</div>
                                <div className="actions">
                                    <button className="btn primary" onClick={() => aprobar(c._id)}>Aceptar</button>
                                    <button className="btn ghost" onClick={() => rechazar(c._id)}>Mantener oculto</button>
                                    <button className="btn danger" onClick={() => eliminar(c._id)}>Eliminar</button>
                                </div>
                            </div>
                        );
                    })}
                    {items.length === 0 && <div className="item">No hay comentarios pendientes.</div>}
                </div>
            </div>
        </>
    );
}
