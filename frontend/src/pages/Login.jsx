// src/paginas/Login.jsx
// @ts-nocheck
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState(null);
  const [showLogin, setShowLogin] = useState(false);

  const { login, user } = useAuth();
  const nav = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    try {
      await login(username, password);
      setShowLogin(false);
      nav("/"); // o donde quieras redirigir después de login
    } catch {
      setMsg("Credenciales inválidas");
    }
  };

  const ir = (ruta) => () => nav(ruta);

  return (
    <>
      <style>{`
        :root{
          --primary:#0ea5e9;
          --primary-700:#0284c7;
          --bg:#f8fafc;
          --ink:#0f172a;
          --muted:#64748b;
          --card:#ffffff;
          --border:#e5e7eb;
        }

        /* Barra superior */
        .topbar{
          position:sticky; top:0; z-index:10;
          background:var(--card);
          border-bottom:1px solid var(--border);
          display:flex; align-items:center; gap:12px;
          padding:10px 16px;
        }
        .brand{ font-weight:900; letter-spacing:.2px; color:var(--ink) }
        .sp{ flex:1 }
        .btn{ border:none; padding:10px 14px; border-radius:10px; cursor:pointer; font-weight:700 }
        .btn.primary{ background:var(--primary); color:#fff }
        .btn.primary:hover{ background:var(--primary-700) }
        .btn.ghost{ background:#eef2f7 }

        /* Cuerpo */
        .wrap{ max-width:1200px; margin:24px auto; padding:0 16px }
        .title{ margin:0 0 8px; font-size:32px; color:var(--ink) }
        .subtitle{ color:var(--muted); margin-bottom:20px }

        /* Grid de tarjetas */
        .grid{ display:grid; grid-template-columns:repeat(3,1fr); gap:14px }
        @media (max-width:980px){ .grid{ grid-template-columns:repeat(2,1fr) } }
        @media (max-width:640px){ .grid{ grid-template-columns:1fr } }

        .card{
          background:var(--card); border:1px solid var(--border); border-radius:14px;
          padding:16px; display:flex; flex-direction:column; gap:10px;
          transition: box-shadow .2s, transform .06s;
        }
        .card:hover{ box-shadow:0 12px 30px rgba(2,8,23,.06); transform:translateY(-1px) }
        .h4{ margin:0; font-size:18px; color:var(--ink) }
        .muted{ color:var(--muted); font-size:14px }

        .go{ display:inline-flex; align-items:center; gap:8px; margin-top:10px }
        .pill{ display:inline-flex; width:36px; height:36px; border-radius:12px; align-items:center; justify-content:center; font-weight:800; color:#fff; background:var(--primary) }

        /* Modal login */
        .overlay{ position:fixed; inset:0; background:rgba(0,0,0,.35); display:flex; align-items:center; justify-content:center; z-index:30 }
        .login-card{
          background:#fff; padding:28px 22px; border-radius:16px; box-shadow:0 16px 40px rgba(0,0,0,.25);
          width:100%; max-width:400px; text-align:center; animation:fadeIn .25s ease-out;
        }
        @keyframes fadeIn{ from{ opacity:0; transform:translateY(-8px) } to{ opacity:1; transform:translateY(0) } }
        .login-card h1{ margin:0 0 14px; font-size:22px; color:#111827 }
        .form-group{ text-align:left; margin-bottom:12px }
        .form-group label{ font-weight:600; display:block; margin-bottom:6px; color:#374151 }
        .input{
          width:100%; padding:11px 12px; border-radius:10px; border:1px solid #d1d5db; font-size:15px;
          transition:border-color .2s, box-shadow .2s;
        }
        .input:focus{ outline:none; border-color:var(--primary); box-shadow:0 0 0 3px rgba(14,165,233,.2) }
        .alert{ background:#fee2e2; color:#b91c1c; padding:.6rem 1rem; border-radius:8px; margin-bottom:10px; font-size:.95rem }
        .actions{ display:flex; gap:8px; margin-top:8px }
        .btn.full{ width:100% }
      `}</style>

      {/* Barra superior */}
      <div className="topbar">
        <div className="brand">Monitoreo de Desastres</div>
        <div className="sp" />
        <button className="btn primary" onClick={() => setShowLogin(true)}>Login</button>
      </div>

      {/* Dashboard (landing) */}
      <div className="wrap">
        <h2 className="title">Dashboard</h2>
        <div className="subtitle">
          {user ? (
            <>Bienvenido, <b>{user.nombre || user.username}</b>. Rol: <b>{user.rol}</b></>
          ) : (
            <>Explora el sistema. Para publicar o moderar, inicia sesión desde el botón <b>Login</b>.</>
          )}
        </div>

        <div className="grid">
          <article className="card">
            <h4 className="h4">Ver desastres</h4>
            <div className="muted">Explora eventos en el mapa y listado.</div>
            <div className="go">
              <span className="pill">Ir</span>
              <button className="btn ghost" onClick={ir("/desastres")}>Abrir</button>
            </div>
          </article>

          <article className="card">
            <h4 className="h4">Alertas</h4>
            <div className="muted">Gestión y validación de reportes.</div>
            <div className="go">
              <span className="pill">Ir</span>
              <button className="btn ghost" onClick={ir("/alertasNoProtected")}>Abrir</button>
            </div>
          </article>

          <article className="card">
            <h4 className="h4">Guerras</h4>
            <div className="muted">Mapa de guerras y conflictos.</div>
            <div className="go">
              <span className="pill">Ir</span>
              <button className="btn ghost" onClick={ir("/guerrasMapa")}>Abrir</button>
            </div>
          </article>

          <article className="card">
            <h4 className="h4">Genocidios</h4>
            <div className="muted">Mapa de genocidios.</div>
            <div className="go">
              <span className="pill">Ir</span>
              <button className="btn ghost" onClick={ir("/genocidiosMapa")}>Abrir</button>
            </div>
          </article>
        </div>
      </div>

      {/* Modal de Login */}
      {showLogin && (
        <div className="overlay" onClick={(e) => { if (e.target.classList.contains("overlay")) setShowLogin(false) }}>
          <div className="login-card">
            <h1>Iniciar sesión</h1>
            {msg && <div className="alert">{msg}</div>}
            <form onSubmit={submit}>
              <div className="form-group">
                <label>Username</label>
                <input
                  className="input"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  type="text"
                  required
                  placeholder="username"
                  autoFocus
                />
              </div>
              <div className="form-group">
                <label>Contraseña</label>
                <input
                  className="input"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  type="password"
                  required
                  placeholder="********"
                />
              </div>
              <div className="actions">
                <button type="button" className="btn ghost" onClick={() => setShowLogin(false)}>Cancelar</button>
                <button type="submit" className="btn primary full">Entrar</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
