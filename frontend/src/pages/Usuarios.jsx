import { useEffect, useState } from "react";
import { listarUsuarios, crearUsuario, actualizarUsuario, eliminarUsuario } from "../api/api.js";

export default function Usuarios() {
    const [usuarios, setUsuarios] = useState([]);
    const [buscando, setBuscando] = useState(false);
    const [msg, setMsg] = useState(null);

    // Modal
    const [showModal, setShowModal] = useState(false);
    const [busyModal, setBusyModal] = useState(false);
    const [editUser, setEditUser] = useState(null); // null = nuevo
    const [form, setForm] = useState({
        nombre: "", username: "", email: "", password: "", direccion: "", rol: "COMUN"
    });

    const load = async () => {
        setBuscando(true);
        try {
            const { data } = await listarUsuarios();
            setUsuarios(data.data ? data.data : data);
        } catch {
            setMsg({ type: "error", text: "No se pudo cargar el listado." });
        } finally {
            setBuscando(false);
        }
    };

    useEffect(() => { load(); }, []);

    const abrirNuevo = () => {
        setEditUser(null);
        setForm({ nombre: "", username: "", email: "", password: "", direccion: "", rol: "COMUN" });
        setShowModal(true);
    };

    const abrirEditar = (u) => {
        setEditUser(u); // trae id_user para PUT
        setForm({
            nombre: u.nombre || "",
            username: u.username || "",
            email: u.email || "",
            password: "", // opcional en edición
            direccion: u.direccion || "",
            rol: u.rol || "COMUN",
        });
        setShowModal(true);
    };

    const cerrarModal = () => {
        if (busyModal) return;
        setShowModal(false);
        setEditUser(null);
        setForm({ nombre: "", username: "", email: "", password: "", direccion: "", rol: "COMUN" });
    };

    const submitModal = async (e) => {
        e.preventDefault();
        setBusyModal(true);
        try {
            if (editUser) {
                // EDITAR
                await actualizarUsuario(editUser.id_user, form);
                setMsg({ type: "ok", text: "Usuario actualizado correctamente." });
            } else {
                // CREAR
                await crearUsuario(form);
                setMsg({ type: "ok", text: "Usuario creado correctamente." });
            }
            await load();
            cerrarModal();
        } catch (err) {
            const text = err?.response?.data?.error || "Operación no realizada.";
            setMsg({ type: "error", text });
        } finally {
            setBusyModal(false);
            setTimeout(() => setMsg(null), 2500);
        }
    };

    const borrar = async (u) => {
        const ok = confirm(`¿Eliminar al usuario ${u.nombre} (#${u.id_user})?`);
        if (!ok) return;
        try {
            await eliminarUsuario(u.id_user);
            setMsg({ type: "ok", text: "Usuario eliminado." });
            load();
        } catch {
            setMsg({ type: "error", text: "No se pudo eliminar." });
        } finally {
            setTimeout(() => setMsg(null), 2000);
        }
    };

    return (
        <>
            <style>{`
        .wrap { max-width: 1100px; margin: 24px auto; padding: 0 16px; }
        .topbar {
          display:flex; align-items:center; gap:12px; margin-bottom:14px;
        }
        .title { margin:0; font-size:1.6rem; color:#111827; }
        .spacer { flex:1; }

        .btn {
          border:none; padding:10px 14px; border-radius:10px; cursor:pointer;
          font-weight:700; transition:transform .05s ease, background .2s, opacity .2s;
        }
        .btn:active { transform: translateY(1px); }
        .btn.primary { background:#0ea5e9; color:#fff; }
        .btn.primary:hover { background:#0284c7; }
        .btn.danger { background:#ef4444; color:#fff; }
        .btn.danger:hover { background:#dc2626; }
        .btn.ghost { background:#f3f4f6; color:#111827; }
        .btn.ghost:hover { background:#e5e7eb; }
        .btn:disabled { opacity:.6; cursor:not-allowed; }

        .card {
          background:#fff; border-radius:14px; border:1px solid #e5e7eb;
          box-shadow: 0 8px 24px rgba(0,0,0,.04);
          padding:16px;
        }

        .msg { padding:10px 12px; border-radius:10px; margin-bottom:12px; font-size:.95rem; }
        .msg.ok { background:#ecfdf5; color:#065f46; border:1px solid #a7f3d0; }
        .msg.error { background:#fef2f2; color:#991b1b; border:1px solid #fecaca; }

        .tabla-wrap { overflow:auto; border-radius:12px; border:1px solid #eef2f7; }
        table.list { width:100%; min-width:780px; border-collapse:collapse; background:#fff; }
        table.list thead th {
          text-align:left; padding:12px; font-size:.9rem; font-weight:700;
          color:#374151; background:#f8fafc; border-bottom:1px solid #eef2f7;
        }
        table.list tbody td {
          padding:12px; border-bottom:1px solid #f1f5f9; font-size:.95rem; color:#1f2937;
        }
        table.list tbody tr:hover td { background:#f9fafb; }
        .rol-badge {
          display:inline-block; padding:4px 10px; border-radius:999px; font-size:.78rem; font-weight:700;
        }
        .rol-ADMIN { background:#fee2e2; color:#991b1b; }
        .rol-PERIODISTA { background:#dbeafe; color:#1e40af; }
        .rol-COMUN { background:#e5e7eb; color:#374151; }

        /* MODAL */
        .modal-overlay {
          position:fixed; inset:0; background:rgba(0,0,0,.25); display:flex; align-items:center; justify-content:center;
          backdrop-filter: blur(2px);
        }
        .modal {
          background:#fff; width:100%; max-width:560px; border-radius:16px; padding:18px; box-shadow:0 12px 36px rgba(0,0,0,.2);
          animation: pop .15s ease-out;
        }
        @keyframes pop { from{ transform:scale(.98); opacity:0 } to{ transform:scale(1); opacity:1 } }

        .modal h3 { margin:0 0 6px; font-size:1.2rem; color:#111827; }
        .modal .sub { margin:0 0 12px; color:#6b7280; font-size:.95rem; }

        .form-grid {
          display:grid; gap:10px; grid-template-columns: repeat(2,1fr);
        }
        .form-grid .full { grid-column: 1 / -1; }
        .input, .select {
          width:100%; padding:10px 12px; border:1px solid #e5e7eb; border-radius:10px; font-size:.95rem;
          transition:border .2s, box-shadow .2s; background:#fff;
        }
        .input:focus, .select:focus {
          outline:none; border-color:#3b82f6; box-shadow:0 0 0 3px rgba(59,130,246,.18);
        }

        .modal-actions {
          display:flex; gap:8px; justify-content:flex-end; margin-top:12px;
        }

        .tools {
          display:flex; align-items:center; gap:8px; margin-left:auto;
        }
        .search {
          width:240px; padding:10px 12px; border:1px solid #e5e7eb; border-radius:10px;
        }

        @media (max-width: 720px) {
          .form-grid { grid-template-columns: 1fr; }
          .tools { width:100%; justify-content:space-between; }
          .search { flex:1; }
        }
      `}</style>

            <div className="wrap">
                <div className="topbar">
                    <h1 className="title">Usuarios</h1>
                    <div className="spacer" />
                    <button className="btn ghost" onClick={load} disabled={buscando}>
                        {buscando ? "Actualizando..." : "Actualizar"}
                    </button>
                    <button className="btn primary" onClick={abrirNuevo}>Nuevo usuario</button>
                </div>

                {msg && <div className={`msg ${msg.type}`}>{msg.text}</div>}

                <div className="card">
                    <div className="tabla-wrap">
                        <table className="list">
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Nombre</th>
                                    <th>Usuario</th>
                                    <th>Email</th>
                                    <th>Rol</th>
                                    <th style={{ width: 140 }}>Acciones</th>
                                </tr>
                            </thead>
                            <tbody>
                                {usuarios.map(u => (
                                    <tr key={u.id_user}>
                                        <td>{u.id_user}</td>
                                        <td>{u.nombre}</td>
                                        <td>{u.username}</td>
                                        <td>{u.email}</td>
                                        <td><span className={`rol-badge rol-${u.rol}`}>{u.rol}</span></td>
                                        <td style={{ display: "flex", gap: 8 }}>
                                            <button className="btn ghost" onClick={() => abrirEditar(u)}>Editar</button>
                                            <button className="btn danger" onClick={() => borrar(u)}>Borrar</button>
                                        </td>
                                    </tr>
                                ))}
                                {usuarios.length === 0 && (
                                    <tr>
                                        <td colSpan="6" style={{ padding: 18, color: "#6b7280" }}>
                                            No hay usuarios registrados aún.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* MODAL */}
                {showModal && (
                    <div className="modal-overlay" onClick={(e) => { if (e.target.classList.contains("modal-overlay")) cerrarModal(); }}>
                        <div className="modal">
                            <h3>{editUser ? "Editar usuario" : "Nuevo usuario"}</h3>
                            <p className="sub">{editUser ? `ID #${editUser.id_user}` : "Completa los datos para crear un usuario."}</p>

                            <form onSubmit={submitModal}>
                                <div className="form-grid">
                                    <input
                                        className="input"
                                        placeholder="Nombre"
                                        value={form.nombre}
                                        onChange={(e) => setForm({ ...form, nombre: e.target.value })}
                                    />
                                    <input
                                        className="input"
                                        placeholder="Usuario"
                                        value={form.username}
                                        onChange={(e) => setForm({ ...form, username: e.target.value })}
                                    />
                                    <input
                                        className="input"
                                        placeholder="Email"
                                        type="email"
                                        value={form.email}
                                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                                    />
                                    <input
                                        className="input"
                                        placeholder={editUser ? "Nueva contraseña (opcional)" : "Contraseña"}
                                        type="password"
                                        value={form.password}
                                        onChange={(e) => setForm({ ...form, password: e.target.value })}
                                    />
                                    <input
                                        className="input full"
                                        placeholder="Dirección"
                                        value={form.direccion}
                                        onChange={(e) => setForm({ ...form, direccion: e.target.value })}
                                    />
                                    <select
                                        className="select"
                                        value={form.rol}
                                        onChange={(e) => setForm({ ...form, rol: e.target.value })}
                                    >
                                        <option value="COMUN">COMUN</option>
                                        <option value="PERIODISTA">PERIODISTA</option>
                                        <option value="ADMIN">ADMIN</option>
                                    </select>
                                </div>

                                <div className="modal-actions">
                                    <button type="button" className="btn ghost" onClick={cerrarModal} disabled={busyModal}>Cancelar</button>
                                    <button type="submit" className="btn primary" disabled={busyModal}>
                                        {busyModal ? (editUser ? "Guardando..." : "Creando...") : (editUser ? "Guardar cambios" : "Crear usuario")}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </div>
        </>
    );
}
