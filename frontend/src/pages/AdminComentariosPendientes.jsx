// @ts-nocheck
import { useEffect, useState } from "react";
import axios from "axios";

const base = import.meta.env.VITE_API_URL;

// Enum EXACTO (como está en tu BD)
const TIPOS = ["terremotos", "innundacions", "incendios", "guerras", "genocidios", "ddhhs", "hambrunas"];

export default function AdminComentariosPendientes() {
    const [items, setItems] = useState([]);
    const [total, setTotal] = useState(0);
    const [page, setPage] = useState(1);
    const [limit, setLimit] = useState(20);
    const [loading, setLoading] = useState(false);
    const [msg, setMsg] = useState(null);

    // filtros
    const [tipo, setTipo] = useState("");
    const [idRef, setIdRef] = useState("");
    const [q, setQ] = useState("");
    const [from, setFrom] = useState("");
    const [to, setTo] = useState("");

    const load = async (p = page) => {
        setLoading(true);
        try {
            const params = { page: p, limit, es_publico: false };
            if (tipo) params.tipo = tipo;
            if (idRef) params.id_referencia = idRef;
            if (q) params.q = q;
            if (from) params.from = from;
            if (to) params.to = to;

            const { data } = await axios.get(`${base}/api/desastres/comentarios/no-publicos`, {
                params, withCredentials: true
            });
            setItems(data.data || []);
            setTotal(data.total || 0);
            setPage(data.page || 1);
            setLimit(data.limit || 20);
        } catch (e) {
            setItems([]);
            setTotal(0);
            setMsg({ type: "error", text: "No se pudo cargar la cola de moderación." });
            setTimeout(() => setMsg(null), 2000);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { load(1); }, []);

    const aprobar = async (idComentario) => {
        try {
            await axios.patch(`${base}/api/desastres/comentarios/${idComentario}/moderar`,
                { accion: "ACEPTAR" }, { withCredentials: true });
            setMsg({ type: "ok", text: "Comentario aprobado y visible al público." });
            load();
        } catch {
            setMsg({ type: "error", text: "No se pudo aprobar." });
        } finally {
            setTimeout(() => setMsg(null), 2000);
        }
    };

    const rechazar = async (idComentario) => {
        try {
            await axios.patch(`${base}/api/desastres/comentarios/${idComentario}/moderar`,
                { accion: "RECHAZAR" }, { withCredentials: true });
            setMsg({ type: "ok", text: "Comentario ocultado." });
            load();
        } catch {
            setMsg({ type: "error", text: "No se pudo ocultar." });
        } finally {
            setTimeout(() => setMsg(null), 2000);
        }
    };

    const eliminar = async (idComentario) => {
        const ok = confirm("¿Eliminar comentario definitivamente?");
        if (!ok) return;
        try {
            await axios.delete(`${base}/api/desastres/comentarios/${idComentario}`, { withCredentials: true });
            setMsg({ type: "ok", text: "Comentario eliminado." });
            load();
        } catch {
            setMsg({ type: "error", text: "No se pudo eliminar." });
        } finally {
            setTimeout(() => setMsg(null), 2000);
        }
    };

    const totalPages = Math.max(1, Math.ceil(total / limit));

    return (
        <>
            <style>{`
        .wrap{max-width:1100px;margin:24px auto;padding:0 16px}
        .h1{margin:0 0 12px;font-size:1.6rem;color:#111827}
        .filters{display:grid;gap:10px;grid-template-columns:repeat(6,1fr);align-items:end;margin-bottom:12px}
        .field{display:flex;flex-direction:column;gap:6px}
        .input{border:1px solid #e5e7eb;border-radius:10px;padding:10px 12px}
        .btn{border:none;padding:10px 14px;border-radius:10px;cursor:pointer;font-weight:700}
        .btn.primary{background:#0ea5e9;color:#fff}
        .btn.ghost{background:#f3f4f6}
        .btn.danger{background:#ef4444;color:#fff}
        .btn[disabled]{opacity:.6;cursor:not-allowed}
        .msg{padding:10px 12px;border-radius:10px;margin-bottom:12px}
        .msg.ok{background:#ecfdf5;color:#065f46;border:1px solid #a7f3d0}
        .msg.error{background:#fef2f2;color:#991b1b;border:1px solid #fecaca}
        .list{display:grid;gap:12px}
        .card{border:1px solid #e5e7eb;border-radius:12px;padding:12px;background:#fff}
        .meta{color:#6b7280;font-size:.9rem;margin-bottom:6px}
        .row{display:flex;gap:8px;flex-wrap:wrap}
        .chip{font-size:.75rem;padding:4px 8px;border-radius:999px;font-weight:700;background:#f3f4f6;color:#374151}
        .pager{display:flex;gap:8px;align-items:center;justify-content:flex-end;margin-top:12px}
        @media(max-width:1000px){.filters{grid-template-columns:repeat(3,1fr)}}
        @media(max-width:640px){.filters{grid-template-columns:1fr}}
      `}</style>

            <div className="wrap">
                <h2 className="h1">Moderación de comentarios</h2>

                {msg && <div className={`msg ${msg.type}`}>{msg.text}</div>}

                <div className="filters">
                    <div className="field">
                        <label>Tipo</label>
                        <select className="input" value={tipo} onChange={e => setTipo(e.target.value)}>
                            <option value="">(todos)</option>
                            {TIPOS.map(t => <option key={t} value={t}>{t}</option>)}
                        </select>
                    </div>
                    <div className="field">
                        <label>ID referencia</label>
                        <input className="input" value={idRef} onChange={e => setIdRef(e.target.value)} placeholder="ObjectId del desastre" />
                    </div>
                    <div className="field">
                        <label>Texto contiene</label>
                        <input className="input" value={q} onChange={e => setQ(e.target.value)} />
                    </div>
                    <div className="field">
                        <label>Desde</label>
                        <input type="date" className="input" value={from} onChange={e => setFrom(e.target.value)} />
                    </div>
                    <div className="field">
                        <label>Hasta</label>
                        <input type="date" className="input" value={to} onChange={e => setTo(e.target.value)} />
                    </div>
                    <div className="field">
                        <button className="btn primary" onClick={() => load(1)} disabled={loading}>
                            {loading ? "Cargando..." : "Aplicar filtros"}
                        </button>
                    </div>
                </div>

                <div className="list">
                    {items.map(c => (
                        <div key={c._id} className="card">
                            <div className="row">
                                <span className="chip">{c.tipo_referencia}</span>
                                <span className="chip">ref: {c.id_referencia}</span>
                                <span className="chip">sent: {c.sentimiento}</span>
                                <span className="chip">público: {String(c.es_publico)}</span>
                            </div>
                            <div className="meta">{new Date(c.creadoEn).toLocaleString()}</div>
                            <div style={{ color: "#111827", marginBottom: 8 }}>{c.texto}</div>
                            <div className="row">
                                <button className="btn primary" onClick={() => aprobar(c._id)}>Aprobar</button>
                                <button className="btn ghost" onClick={() => rechazar(c._id)}>Ocultar</button>
                                <button className="btn danger" onClick={() => eliminar(c._id)}>Eliminar</button>
                            </div>
                        </div>
                    ))}
                    {items.length === 0 && <div className="card">No hay comentarios pendientes.</div>}
                </div>

                <div className="pager">
                    <button className="btn ghost" disabled={page <= 1} onClick={() => { setPage(p => p - 1); load(page - 1); }}>« Anterior</button>
                    <span>Página {page} de {Math.max(1, Math.ceil(total / limit))}</span>
                    <button className="btn ghost" disabled={page >= Math.ceil(total / limit)} onClick={() => { setPage(p => p + 1); load(page + 1); }}>Siguiente »</button>
                </div>
            </div>
        </>
    );
}
