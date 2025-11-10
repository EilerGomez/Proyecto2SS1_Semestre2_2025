// src/paginas/AlertasModeracion.jsx
// @ts-nocheck
import { useEffect, useState } from "react";
import { listAlertasAll, moderarAlerta, subirEvidencia, crearAlerta } from "../api/alertasApi.js";
import { useAuth } from "../context/AuthContext.jsx";
import axios from "axios";

export default function AlertasModeracion() {
    const { user } = useAuth(); // ADMIN / PERIODISTA
    const [items, setItems] = useState([]);
    const [msg, setMsg] = useState(null);
    const [busy, setBusy] = useState(false);
    const base = import.meta.env.VITE_API_URL;

    // crear alerta (simple)
    const [open, setOpen] = useState(false);
    const [mensaje, setMensaje] = useState("");
    const [idDesastre, setIdDesastre] = useState(""); // opcional
    const [file, setFile] = useState(null);

    // modal de comentarios
    const [openC, setOpenC] = useState(false);
    const [sel, setSel] = useState(null); // alerta seleccionada
    const [comentarios, setComentarios] = useState([]);
    const [cText, setCText] = useState("");
    const [cBusy, setCBusy] = useState(false);

    const load = async () => {
        try {
            const { data } = await listAlertasAll({ page: 1, limit: 50 });
            setItems(data.data ?? data);
        } catch {
            setMsg("No se pudo cargar.");
            setTimeout(() => setMsg(null), 2000);
        }
    };
    useEffect(() => { load(); }, []);

    const acc = async (id, accion) => {
        setBusy(true);
        try {
            await moderarAlerta(id, accion); // "APROBADA" | "RECHAZADA" | "DADA_DE_BAJA"
            setMsg(`Alerta ${accion}`);
            await load();
        } catch {
            setMsg("No se pudo actualizar estado");
        } finally {
            setBusy(false);
            setTimeout(() => setMsg(null), 1500);
        }
    };

    const crear = async (e) => {
        e.preventDefault();
        setBusy(true);
        try {
            let payload = { mensaje: mensaje.trim() };
            if (idDesastre) payload.id_desastre = idDesastre;

            if (file) {
                const { data: up } = await subirEvidencia(file);
                payload = {
                    ...payload,
                    url_evidencia: up.url,
                    visible_publico: up.visible_publico,
                    moderacion_flags: up.moderacion_flags,
                    nsfw_score: up.nsfw_score,
                    face_count: up.face_count,
                };
            }

            await crearAlerta(payload);
            setMsg("Alerta creada");
            setOpen(false);
            setMensaje(""); setIdDesastre(""); setFile(null);
            await load();
        } catch {
            setMsg("No se pudo crear");
        } finally {
            setBusy(false);
            setTimeout(() => setMsg(null), 1500);
        }
    };

    // ---- Comentarios de ALERTA ----
    const cargarComentarios = async (alertaId) => {
        try {
            const { data } = await axios.get(`${base}/api/alertas/${alertaId}/comentarios`, { withCredentials: true });
            setComentarios(data || []);
        } catch {
            setComentarios([]);
        }
    };

    const abrirComentarios = async (a) => {
        setSel(a);
        setOpenC(true);
        await cargarComentarios(a._id);
    };

    const enviarComentario = async (e) => {
        e.preventDefault();
        if (!sel || !cText.trim()) return;
        setCBusy(true);
        try {
            await axios.post(`${base}/api/alertas/${sel._id}/comentarios`, { texto: cText.trim() }, { withCredentials: true });
            setCText("");
            await cargarComentarios(sel._id);
        } catch {
            // ignore
        } finally {
            setCBusy(false);
        }
    };

    const moderarComentario = async (idComentario, accion /* ACEPTAR | RECHAZAR */) => {
        try {
            await axios.patch(`${base}/api/alertas/comentarios/${idComentario}/moderar`, { accion }, { withCredentials: true });
            await cargarComentarios(sel._id);
        } catch {
            // ignore
        }
    };

    const eliminarComentario = async (idComentario) => {
        const ok = confirm("¿Eliminar comentario?");
        if (!ok) return;
        try {
            await axios.delete(`${base}/api/alertas/comentarios/${idComentario}`, { withCredentials: true });
            await cargarComentarios(sel._id);
        } catch {
            // ignore
        }
    };

    if (!user || (user.rol !== "ADMIN" && user.rol !== "PERIODISTA")) {
        return <div style={{ padding: 16 }}>No autorizado</div>;
    }

    return (
        <>
            <style>{`
        .wrap{max-width:1100px;margin:24px auto;padding:0 16px}
        .top{display:flex;gap:8px;align-items:center;margin-bottom:12px}
        .sp{flex:1}
        .btn{border:none;padding:10px 14px;border-radius:10px;cursor:pointer;font-weight:700}
        .btn.primary{background:#0ea5e9;color:#fff}
        .btn.ghost{background:#f3f4f6}
        .btn.danger{background:#ef4444;color:#fff}
        .btn.comment{background:#dbeafe;color:#1e40af;border:1px solid #93c5fd}
        .grid{display:grid;gap:14px}
        .card{border:1px solid #e5e7eb;border-radius:14px;background:#fff;padding:16px}
        .h1{margin:0 0 6px;font-size:1.1rem;color:#111827}
        .meta{color:#6b7280;font-size:.9rem;margin-bottom:8px}
        .flags{display:flex;gap:6px;flex-wrap:wrap;margin:.25rem 0}
        .badge{font-size:.75rem;padding:4px 8px;border-radius:999px;font-weight:700;background:#eef2ff;color:#3730a3}
        .thumb img{max-width:100%;border-radius:10px;display:block}
        .blur{filter: blur(14px)}
        .overlay{position:fixed;inset:0;background:rgba(0,0,0,.25);display:flex;align-items:center;justify-content:center;z-index:30;padding:12px}
        .modal{background:#fff;max-width:780px;width:100%;border-radius:16px;display:flex;flex-direction:column;max-height:90vh;box-shadow:0 12px 36px rgba(0,0,0,.2)}
        .modal-header{padding:16px 18px 8px;border-bottom:1px solid #eef2f7}
        .modal-body{padding:18px;overflow-y:auto;max-height:calc(90vh - 70px - 62px)}
        .modal-footer{padding:12px 18px 16px;border-top:1px solid #eef2f7;display:flex;gap:8px;justify-content:flex-end}
        .field{display:flex;flex-direction:column;gap:6px;margin-bottom:10px}
        .input{border:1px solid #e5e7eb;border-radius:10px;padding:10px 12px}
        .actions{display:flex;gap:8px;margin-top:8px;flex-wrap:wrap}
        .right{display:flex;gap:8px;justify-content:flex-end;margin-top:12px}

        .comments-list{display:flex;flex-direction:column;gap:10px}
        .comment{border:1px solid #e5e7eb;border-radius:12px;padding:10px 12px;background:#fff}
        .comment-head{display:flex;align-items:center;gap:8px;margin-bottom:6px;font-size:.85rem;color:#6b7280}
        .sent{font-size:.75rem;font-weight:700;padding:3px 8px;border-radius:999px}
      `}</style>

            <div className="wrap">
                <div className="top">
                    <h2 style={{ margin: 0 }}>Moderación de alertas</h2>
                    <div className="sp" />
                    <button className="btn ghost" onClick={load} disabled={busy}>Actualizar</button>
                    <button className="btn primary" onClick={() => setOpen(true)}>Nueva alerta</button>
                </div>

                {msg && <div style={{ marginBottom: 10 }}>{msg}</div>}

                <div className="grid">
                    {items.map(a => {
                        const url = a.url_evidencia
                            ? (a.url_evidencia.startsWith("http") ? a.url_evidencia : `${base}${a.url_evidencia}`)
                            : null;
                        const isImg = !!url && /\.(png|jpe?g|gif|webp|bmp|tiff?)$/i.test(url);

                        const enRevision = a.estado !== "APROBADA" || !a.visible_publico;
                        const blurCls = enRevision && isImg ? "blur" : "";

                        return (
                            <article className="card" key={a._id}>
                                <div className="meta">
                                    Estado: <b>{a.estado}</b> · Público: <b>{a.visible_publico ? "Sí" : "No"}</b>
                                </div>
                                <h3 className="h1">{a.mensaje}</h3>

                                {a.moderacion_flags?.length > 0 && (
                                    <div className="flags">
                                        {a.moderacion_flags.map(f => <span key={f} className="badge">{f}</span>)}
                                    </div>
                                )}

                                {url && (
                                    <div className="thumb" style={{ position: "relative" }}>
                                        {enRevision && (
                                            <span style={{
                                                position: "absolute", top: 8, left: 8,
                                                background: "#111827", color: "#fff",
                                                padding: "4px 8px", borderRadius: 8, fontSize: 12
                                            }}>En revisión</span>
                                        )}
                                        {isImg ? (
                                            <img className={blurCls} src={url} alt="Evidencia" />
                                        ) : (
                                            <a href={url} target="_blank" rel="noreferrer">Ver evidencia</a>
                                        )}
                                    </div>
                                )}

                                <div className="actions">
                                    <button className="btn comment" onClick={() => abrirComentarios(a)}>Comentarios</button>
                                    <button className="btn primary" disabled={busy} onClick={() => acc(a._id, "APROBADA")}>Aprobar</button>
                                    <button className="btn ghost" disabled={busy} onClick={() => acc(a._id, "RECHAZADA")}>Rechazar</button>
                                    <button className="btn danger" disabled={busy} onClick={() => acc(a._id, "DADA_DE_BAJA")}>Dar de baja</button>
                                </div>
                            </article>
                        );
                    })}
                    {items.length === 0 && <div>No hay alertas.</div>}
                </div>
            </div>

            {/* Modal crear alerta */}
            {open && (
                <div className="overlay" onClick={(e) => { if (e.target.classList.contains("overlay")) setOpen(false) }}>
                    <div className="modal">
                        <h3 style={{ marginTop: 0, padding: "16px 18px 0" }}>Nueva alerta</h3>
                        <form onSubmit={crear}>
                            <div className="modal-body">
                                <div className="field">
                                    <label>Mensaje</label>
                                    <textarea className="input" rows={3} value={mensaje} onChange={e => setMensaje(e.target.value)} required />
                                </div>
                                <div className="field">
                                    <label>ID Desastre (opcional)</label>
                                    <input className="input" value={idDesastre} onChange={e => setIdDesastre(e.target.value)} placeholder="ObjectId o vacío" />
                                </div>
                                <div className="field">
                                    <label>Evidencia (opcional)</label>
                                    <input type="file" className="input" accept="image/*,application/pdf" onChange={e => setFile(e.target.files?.[0] || null)} />
                                </div>
                            </div>
                            <div className="modal-footer">
                                <button type="button" className="btn ghost" onClick={() => setOpen(false)} disabled={busy}>Cancelar</button>
                                <button type="submit" className="btn primary" disabled={busy}>{busy ? "Creando..." : "Crear"}</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal Comentarios */}
            {openC && sel && (
                <div className="overlay" onClick={(e) => { if (e.target.classList.contains("overlay")) setOpenC(false) }}>
                    <div className="modal">
                        <div className="modal-header">
                            <h3 style={{ margin: 0 }}>Comentarios · {sel.mensaje.slice(0, 48)}{sel.mensaje.length > 48 ? "…" : ""}</h3>
                            <p style={{ marginTop: 4, color: "#6b7280" }}>ID Alerta: {sel._id}</p>
                        </div>
                        <div className="modal-body">
                            <form onSubmit={enviarComentario} style={{ marginBottom: 12 }}>
                                <div className="field">
                                    <label>Nuevo comentario</label>
                                    <textarea className="input" rows={2} value={cText} onChange={e => setCText(e.target.value)}
                                        placeholder="Escribe tu comentario (el sistema puede ocultarlo si detecta palabras prohibidas)" />
                                </div>
                                <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
                                    <button type="button" className="btn ghost" onClick={() => setOpenC(false)}>Cerrar</button>
                                    <button type="submit" className="btn primary" disabled={cBusy || !cText.trim()}>
                                        {cBusy ? "Enviando..." : "Publicar"}
                                    </button>
                                </div>
                            </form>

                            <div className="comments-list">
                                {comentarios.map(c => {
                                    const chipBg = c.sentimiento === "POSITIVO" ? "#ecfdf5" : c.sentimiento === "NEGATIVO" ? "#fef2f2" : "#f3f4f6";
                                    const chipFg = c.sentimiento === "POSITIVO" ? "#065f46" : c.sentimiento === "NEGATIVO" ? "#991b1b" : "#374151";
                                    return (
                                        <div className="comment" key={c._id}>
                                            <div className="comment-head">
                                                <span className="sent" style={{ background: chipBg, color: chipFg }}>{c.sentimiento}</span>
                                                <span>· {new Date(c.creadoEn).toLocaleString()}</span>
                                                <span>· {c.es_publico ? "PÚBLICO" : "OCULTO"}</span>
                                            </div>
                                            <div style={{ color: "#111827" }}>{c.texto}</div>
                                            <div className="actions" style={{ marginTop: 8 }}>
                                                {!c.es_publico && <button className="btn primary" onClick={() => moderarComentario(c._id, "ACEPTAR")}>Aceptar</button>}
                                                {c.es_publico && <button className="btn ghost" onClick={() => moderarComentario(c._id, "RECHAZAR")}>Ocultar</button>}
                                                <button className="btn danger" onClick={() => eliminarComentario(c._id)}>Eliminar</button>
                                            </div>
                                        </div>
                                    );
                                })}
                                {comentarios.length === 0 && <div className="comment">Aún no hay comentarios.</div>}
                            </div>
                        </div>
                        <div className="modal-footer">
                            <button className="btn ghost" onClick={() => setOpenC(false)}>Cerrar</button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
