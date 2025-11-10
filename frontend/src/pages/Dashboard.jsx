import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Dashboard() {
    const { user } = useAuth();
    const rol = user?.rol || "INVITADO";

    // Tarjetas por rol
    const cards = (() => {
        if (rol === "ADMIN") {
            return [
                { to: "/usuarios", title: "Gestionar usuarios", desc: "Crear, listar y administrar roles." },
                { to: "/desastres", title: "Ver desastres", desc: "Listado y filtros avanzados." },
                { to: "/alertas", title: "Alertas", desc: "Reporte colaborativo y seguimiento." },
                { to: "/comentariosNoPublicos", title: "Comentarios ofensivos desastres", desc: "Revise los comentarios que infringieron las reglas." },
                { to: "/comentariosAlertasNoPublicos", title: "Comentarios ofensivos alertas", desc: "Revise los comentarios que infringieron las reglas." },

            ];
        }
        if (rol === "PERIODISTA") {
            return [
                { to: "/desastres", title: "Ver desastres", desc: "Listado y filtros." },
                { to: "/alertasNoProtected", title: "Alertas", desc: "Gestión y validación de reportes." },
            ];
        }
        // COMUN o invitado
        return [
            { to: "/desastres", title: "Ver desastres", desc: "Explora eventos en el mapa y listado." },
            { to: "/alertasNoProtected", title: "Alertas", desc: "Gestión y validación de reportes." },
            { to: "/guerrasMapa", title: "Guerras", desc: "Mapa de guerras" },
            { to: "/genocidiosMapa", title: "Genocidios", desc: "Mapa de genocidios" },


        ];
    })();

    return (
        <>
            <style>{`
        .dash-wrap { max-width: 1100px; margin: 24px auto; padding: 0 16px; }
        .hola { margin: 4px 0 18px; color: #374151; }
        .grid { display: grid; gap: 14px; grid-template-columns: repeat(3, 1fr); }
        .card {
          background: #fff; border:1px solid #e5e7eb; border-radius: 14px;
          padding: 18px; transition: transform .05s ease, box-shadow .15s ease;
        }
        .card:hover { transform: translateY(-1px); box-shadow: 0 8px 24px rgba(0,0,0,.08); }
        .card h3 { margin: 0 0 6px; font-size: 1.1rem; color: #111827; }
        .card p { margin: 0 0 12px; color: #6b7280; font-size: .95rem; }
        .btn {
          display:inline-block; text-decoration:none; background:#0ea5e9; color:#fff;
          padding: 10px 12px; border-radius: 10px; font-weight:700;
        }
        @media (max-width: 900px){ .grid { grid-template-columns: repeat(2, 1fr); } }
        @media (max-width: 600px){ .grid { grid-template-columns: 1fr; } }
      `}</style>

            <div className="dash-wrap">
                <h1>Dashboard</h1>
                <p className="hola">
                    Bienvenido{user ? `, ${user.nombre}` : ""}. Rol: <strong>{rol}</strong>
                </p>

                <div className="grid">
                    {cards.map(c => (
                        <div key={c.to} className="card">
                            <h3>{c.title}</h3>
                            <p>{c.desc}</p>
                            <Link className="btn" to={c.to}>Ir</Link>
                        </div>
                    ))}
                </div>
            </div>
        </>
    );
}
