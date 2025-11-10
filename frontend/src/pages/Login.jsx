import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState(null);
  const { login } = useAuth();
  const nav = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    try {
      await login(username, password);
      nav("/");
    } catch {
      setMsg("Credenciales inválidas");
    }
  };

  return (
    <>
      <style>{`
        /* Fondo con degradado */
        .login-bg {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          background: linear-gradient(135deg, #0ea5e9, #3b82f6);
          padding: 1rem;
        }

        /* Tarjeta */
        .login-card {
          background: white;
          padding: 2.5rem 2rem;
          border-radius: 16px;
          box-shadow: 0 10px 25px rgba(0, 0, 0, 0.15);
          width: 100%;
          max-width: 400px;
          text-align: center;
          animation: fadeIn 0.6s ease-out;
        }

        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }

        /* Título */
        .login-card h1 {
          margin-bottom: 1.5rem;
          font-size: 1.8rem;
          color: #111827;
        }

        /* Formulario */
        .form-group {
          text-align: left;
          margin-bottom: 1rem;
        }

        .form-group label {
          font-weight: 500;
          display: block;
          margin-bottom: 0.4rem;
          color: #374151;
        }

        input[type="email"],
        input[type="password"] {
          width: 100%;
          padding: 0.7rem 0.9rem;
          border-radius: 8px;
          border: 1px solid #d1d5db;
          font-size: 0.95rem;
          transition: border-color 0.2s, box-shadow 0.2s;
        }

        input:focus {
          outline: none;
          border-color: #3b82f6;
          box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.2);
        }

        /* Botón */
        .btn-login {
          width: 100%;
          background: #0ea5e9;
          color: white;
          padding: 0.8rem;
          font-size: 1rem;
          border: none;
          border-radius: 8px;
          cursor: pointer;
          font-weight: 600;
          transition: background 0.25s ease;
        }

        .btn-login:hover {
          background:rgb(237, 242, 245);
        }

        /* Alerta */
        .alert {
          background: #fee2e2;
          color: #b91c1c;
          padding: 0.6rem 1rem;
          border-radius: 6px;
          margin-bottom: 1rem;
          font-size: 0.9rem;
        }
      `}</style>

      <div className="login-bg">
        <div className="login-card">
          <h1>Iniciar sesión</h1>
          {msg && <div className="alert">{msg}</div>}

          <form onSubmit={submit}>
            <div className="form-group">
              <label>Username</label>
              <input
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                type="text"
                required
                placeholder="username"
              />
            </div>

            <div className="form-group">
              <label>Contraseña</label>
              <input
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                type="password"
                required
                placeholder="********"
              />
            </div>

            <button type="submit" className="btn-login">
              Entrar
            </button>
          </form>
        </div>
      </div>
    </>
  );
}
