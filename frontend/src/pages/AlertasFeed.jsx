// @ts-nocheck
import { useEffect, useMemo, useState } from "react";
import { listAlertasPublic, crearAlerta } from "../api/alertasApi.js";
import axios from "axios";

export default function AlertasFeed() {
    const [items, setItems] = useState([]);
    const [msg, setMsg] = useState(null);
    const [open, setOpen] = useState(false);
    const [busy, setBusy] = useState(false);
    const [desastres, setDesastres] = useState([]);

    // formulario crear alerta
    const [mensaje, setMensaje] = useState("");
    const [idDesastre, setIdDesastre] = useState("none");
    const [lat, setLat] = useState("");
    const [lng, setLng] = useState("");
    const [file, setFile] = useState(null);
    const [sentimiento, setSentimiento] = useState("NEUTRO");

    // modal comentarios
    const [openCom, setOpenCom] = useState(false);
    const [alertSel, setAlertSel] = useState(null); // alerta seleccionada
    const [comList, setComList] = useState([]);
    const [comText, setComText] = useState("");
    const [comBusy, setComBusy] = useState(false);

    const base = import.meta.env.VITE_API_URL;

    // ---- helpers axios comentarios ----
    const apiListComentarios = (idAlerta) =>
        axios.get(`${base}/api/alertas/${idAlerta}/comentarios`, { withCredentials: true });

    const apiCrearComentario = (idAlerta, texto) =>
        axios.post(`${base}/api/alertas/${idAlerta}/comentarios`, { texto });

    const apiModerComentario = (idComentario, accion) =>
        axios.patch(`${base}/api/alertas/comentarios/${idComentario}/moderar`, { accion }, { withCredentials: true });

    const apiDelComentario = (idComentario) =>
        axios.delete(`${base}/api/alertas/comentarios/${idComentario}`, { withCredentials: true });

    // ---- cargar alertas y desastres ----
    const load = async () => {
        try {
            const { data } = await listAlertasPublic(1, 50);
            setItems(data.data ?? data);
        } catch {
            setMsg("No se pudo cargar el feed.");
            setTimeout(() => setMsg(null), 2000);
        }
    };

    const loadDesastres = async () => {
        try {
            const { data } = await axios.get(`${base}/api/desastres/catalogo`);
            setDesastres(data.data ?? data);
        } catch {
            setDesastres([]);
        }
    };

    const desastresMap = useMemo(() => {
        const m = {};
        for (const d of desastres) m[d._id] = d.titulo || d.nombre || d._id;
        return m;
    }, [desastres]);

    useEffect(() => { load(); loadDesastres(); }, []);

    // ---- crear alerta ----
    const submit = async (e) => {
        e.preventDefault();
        if (!mensaje.trim()) { alert("El mensaje es obligatorio"); return; }
        setBusy(true);
        try {
            const fd = new FormData();
            fd.append("mensaje", mensaje);
            fd.append("sentimiento", sentimiento);
            if (idDesastre && idDesastre !== "none") fd.append("id_desastre", idDesastre);
            if (lat && lng) fd.append("ubicacion", JSON.stringify({ type: "Point", coordinates: [Number(lng), Number(lat)] }));
            if (file) fd.append("evidencia", file);

            await crearAlerta(fd);
            setMsg("Alerta creada correctamente (pendiente de revisión).");
            setOpen(false);
            setMensaje(""); setFile(null); setIdDesastre("none"); setLat(""); setLng(""); setSentimiento("NEUTRO");
            await load();
        } catch (err) {
            console.error(err);
            setMsg("Error al crear la alerta.");
        } finally {
            setBusy(false);
            setTimeout(() => setMsg(null), 2500);
        }
    };

    // ---- evidencia helper ----
    const buildEvidencia = (url) => {
        if (!url) return null;
        const full = url.startsWith("http") ? url : `${base}${url}`;
        const isImg = /\.(png|jpe?g|gif|webp|bmp|tiff?)$/i.test(full);
        return { full, isImg };
    };

    // ---- comentarios (modal) ----
    const abrirComentarios = async (alerta) => {
        setAlertSel(alta => alerta);
        setOpenCom(true);
        try {
            const { data } = await apiListComentarios(alerta._id);
            setComList(data || []);
        } catch {
            setComList([]);
        }
    };

    const enviarComentario = async (e) => {
        e.preventDefault();
        if (!alertSel || !comText.trim()) return;
        setComBusy(true);
        try {
            await apiCrearComentario(alertSel._id, comText.trim());
            setComText("");
            const { data } = await apiListComentarios(alertSel._id);
            setComList(data || []);
        } catch {
            // ignore
        } finally {
            setComBusy(false);
        }
    };

    const moderarComentario = async (idComentario, accion) => {
        try {
            await apiModerComentario(idComentario, accion); // "ACEPTAR" | "RECHAZAR"
            const { data } = await apiListComentarios(alertSel._id);
            setComList(data || []);
        } catch { }
    };

    const eliminarComentario = async (idComentario) => {
        const ok = confirm("¿Eliminar comentario?");
        if (!ok) return;
        try {
            await apiDelComentario(idComentario);
            const { data } = await apiListComentarios(alertSel._id);
            setComList(data || []);
        } catch { }
    };

    // ---- UI ----
    return (
        <>
            <style>{`
        .wrap{max-width:1000px;margin:24px auto;padding:0 16px}
        .top{display:flex;align-items:center;gap:8px;margin-bottom:16px}
        .spacer{flex:1}
        .btn{border:none;padding:10px 14px;border-radius:10px;cursor:pointer;font-weight:700}
        .btn.primary{background:#0ea5e9;color:#fff}
        .btn.ghost{background:#f3f4f6}
        .btn.danger{background:#ef4444;color:#fff}
        .grid{display:grid;gap:14px}
        .card{border:1px solid #e5e7eb;border-radius:14px;background:#fff;padding:16px}
        .h1{margin:0 0 6px;font-size:1.1rem;color:#111827}
        .meta{color:#6b7280;font-size:.9rem;margin-bottom:8px}
        .pill{display:inline-block;background:#eef2ff;color:#3730a3;font-weight:700;border-radius:999px;padding:2px 8px;font-size:.75rem;margin-right:6px}
        .thumb img{max-width:100%;border-radius:10px;display:block}
        .overlay{position:fixed;inset:0;background:rgba(0,0,0,.25);display:flex;align-items:center;justify-content:center;z-index:20}
        .modal{background:#fff;width:100%;max-width:640px;border-radius:16px;padding:18px;max-height:90vh;overflow-y:auto}
        .field{display:flex;flex-direction:column;gap:6px;margin-bottom:10px}
        .input{border:1px solid #e5e7eb;border-radius:10px;padding:10px 12px}
        .actions{display:flex;gap:8px;justify-content:flex-end;margin-top:12px}
        .row{display:grid;grid-template-columns:1fr 1fr;gap:10px}
        @media (max-width: 720px){ .row{ grid-template-columns:1fr; } }
        .subtle{color:#4b5563}

        /* comentarios modal */
        .modal-wide{max-width:760px}
        .comment{border:1px solid #e5e7eb;border-radius:12px;padding:10px 12px;background:#fff}
        .comment-head{display:flex;gap:8px;align-items:center;color:#6b7280;font-size:.85rem;margin-bottom:6px}
        .chip{font-size:.75rem;padding:3px 8px;border-radius:999px;font-weight:700;background:#f3f4f6;color:#374151}
      `}</style>

            <div className="wrap">
                <div className="top">
                    <h2 style={{ margin: 0 }}>Alertas públicas</h2>
                    <div className="spacer" />
                    <button className="btn primary" onClick={() => setOpen(true)}>Nueva alerta</button>
                </div>

                {msg && <div style={{ color: "#155724", background: "#d4edda", padding: "8px 12px", borderRadius: 8 }}>{msg}</div>}

                <div className="grid">
                    {items.map(a => {
                        const ev = buildEvidencia(a.url_evidencia);
                        const tituloDesastre = a.id_desastre ? (desastresMap[a.id_desastre] || a.id_desastre) : null;
                        const coords = a?.ubicacion?.type === "Point" && Array.isArray(a?.ubicacion?.coordinates)
                            ? { lng: a.ubicacion.coordinates[0], lat: a.ubicacion.coordinates[1] }
                            : null;

                        return (
                            <article key={a._id} className="card">
                                <div style={{ marginBottom: 6 }}>
                                    <span className="pill">{a.estado}</span>
                                    <span className="pill">{a.sentimiento}</span>
                                    {a.visible_publico === false && <span className="pill" style={{ background: "#fee2e2", color: "#991b1b" }}>NO PÚBLICA</span>}
                                </div>

                                <h3 className="h1">{a.mensaje}</h3>

                                <div className="meta">
                                    {new Date(a.creadoEn).toLocaleString()}
                                    {coords && <> · Ubicación: <b>{coords.lat}</b>, <b>{coords.lng}</b></>}
                                </div>

                                {a.id_desastre ? (
                                    <div className="subtle">🔗 Relacionada con desastre: <b>{tituloDesastre}</b></div>
                                ) : (
                                    <div className="subtle">⚠️ No relacionada a desastre</div>
                                )}

                                {ev && (
                                    <div className="thumb" style={{ marginTop: 10 }}>
                                        {ev.isImg ? <img src={ev.full} alt="Evidencia" /> : <a href={ev.full} target="_blank" rel="noreferrer">Ver evidencia</a>}
                                    </div>
                                )}

                                <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
                                    <button className="btn primary" onClick={() => abrirComentarios(a)}>
                                        Comentarios
                                    </button>
                                </div>
                            </article>
                        );
                    })}
                    {items.length === 0 && <div>No hay alertas públicas aún.</div>}
                </div>
            </div>

            {/* ---- Modal Crear Alerta ---- */}
            {open && (
                <div className="overlay" onClick={e => { if (e.target.classList.contains("overlay")) setOpen(false); }}>
                    <div className="modal">
                        <h3 style={{ marginTop: 0 }}>Nueva alerta</h3>
                        <form onSubmit={submit}>
                            <div className="field">
                                <label>Mensaje *</label>
                                <textarea className="input" rows={3} required value={mensaje} onChange={e => setMensaje(e.target.value)} />
                            </div>

                            <div className="row">
                                <div className="field">
                                    <label>Desastre relacionado</label>
                                    <select className="input" value={idDesastre} onChange={e => setIdDesastre(e.target.value)}>
                                        <option value="none">No relacionado a desastre</option>
                                        {desastres.map(d => <option key={d._id} value={d._id}>{d.titulo}</option>)}
                                    </select>
                                </div>

                                <div className="field">
                                    <label>Sentimiento</label>
                                    <select className="input" value={sentimiento} onChange={(e) => setSentimiento(e.target.value)}>
                                        <option value="POSITIVO">POSITIVO</option>
                                        <option value="NEUTRO">NEUTRO</option>
                                        <option value="NEGATIVO">NEGATIVO</option>
                                    </select>
                                </div>
                            </div>

                            <div className="row">
                                <div className="field">
                                    <label>Latitud</label>
                                    <input type="number" className="input" value={lat} onChange={e => setLat(e.target.value)} />
                                </div>
                                <div className="field">
                                    <label>Longitud</label>
                                    <input type="number" className="input" value={lng} onChange={e => setLng(e.target.value)} />
                                </div>
                            </div>

                            <div className="field">
                                <label>Evidencia (opcional)</label>
                                <input type="file" accept="image/*,application/pdf" className="input" onChange={e => setFile(e.target.files?.[0] || null)} />
                            </div>

                            <div className="actions">
                                <button type="button" className="btn warning" onClick={() => setOpen(false)} disabled={busy}>Cancelar</button>
                                <button type="submit" className="btn primary" disabled={busy}>{busy ? "Creando..." : "Enviar alerta"}</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* ---- Modal Comentarios ---- */}
            {openCom && alertSel && (
                <div className="overlay" onClick={e => { if (e.target.classList.contains("overlay")) setOpenCom(false); }}>
                    <div className="modal modal-wide">
                        <h3 style={{ marginTop: 0 }}>Comentarios · Alerta</h3>
                        <p className="subtle" style={{ marginTop: -8 }}>{alertSel.mensaje.slice(0, 120)}{alertSel.mensaje.length > 120 ? "…" : ""}</p>

                        {/* form comentario */}
                        <form onSubmit={enviarComentario} style={{ marginBottom: 12 }}>
                            <div className="field">
                                <label>Nuevo comentario</label>
                                <textarea className="input" rows={2} value={comText} onChange={e => setComText(e.target.value)}
                                    placeholder="Escribe tu comentario (si tiene lenguaje inapropiado, quedará oculto hasta revisión)" />
                            </div>
                            <div className="actions">
                                <button type="button" className="btn secundary" onClick={() => setOpenCom(false)}>Cerrar</button>
                                <button type="submit" className="btn primary" disabled={comBusy || !comText.trim()}>
                                    {comBusy ? "Enviando..." : "Publicar"}
                                </button>
                            </div>
                        </form>

                        {/* lista */}
                        <div style={{ display: "grid", gap: 10 }}>
                            {comList.map(c => (
                                <div key={c._id} className="comment">
                                    <div className="comment-head">
                                        <span className="chip">sent: {c.sentimiento}</span>
                                        <span className="chip">{c.es_publico ? "PÚBLICO" : "OCULTO"}</span>
                                        <span>{new Date(c.creadoEn).toLocaleString()}</span>
                                    </div>
                                    <div style={{ color: "#111827" }}>{c.texto}</div>


                                </div>
                            ))}
                            {comList.length === 0 && <div className="comment">No hay comentarios.</div>}
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
