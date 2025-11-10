import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Navbar() {
    const { user, logout } = useAuth();
    const nav = useNavigate();
    const { pathname } = useLocation();

    // Ocultar navbar en la pantalla de login
    if (pathname === "/login") return null;

    const salir = async () => {
        await logout();
        nav("/login");
    };

    // Menú por rol
    const itemsByRole = () => {
        if (!user) return [{ to: "/", label: "Inicio" }];

        switch (user.rol) {
            case "ADMIN":
                return [
                    { to: "/", label: "Inicio" },
                    { to: "/usuarios", label: "Usuarios" },
                    { to: "/desastres", label: "Desastres" },
                    { to: "/alertas", label: "Alertas" },
                    { to: "/comentariosNoPublicos", label: "Comentarios ofensivos Desastres" },
                    { to: "/comentariosAlertasNoPublicos", label: "Comentarios ofensivos Alertas" }

                ];
            case "PERIODISTA":
                return [
                    { to: "/", label: "Inicio" },
                    { to: "/desastres", label: "Desastres" },
                    { to: "/alertasNoProtected", label: "Alertas" },
                ];
            default: // COMUN
                return [
                    { to: "/", label: "Inicio" },
                    { to: "/desastres", label: "Desastres" },
                    { to: "/alertasNoProtected", label: "Alertas" },
                    { to: "/guerrasMapa", label: "Guerras" },
                    { to: "/genocidiosMapa", label: "Genocidios" },

                ];
        }
    };

    const items = itemsByRole();

    return (
        <nav style={{
            padding: 12, borderBottom: "1px solid #e5e7eb",
            display: "flex", gap: 12, alignItems: "center", background: "#fff"
        }}>
            {items.map(i => (
                <Link key={i.to} to={i.to} style={{ textDecoration: "none", color: "#111827", fontWeight: 600 }}>
                    {i.label}
                </Link>
            ))}

            <div style={{ marginLeft: "auto", display: "flex", gap: 8, alignItems: "center" }}>
                {user ? (
                    <>
                        <span style={{ color: "#6b7280", fontSize: ".95rem" }}>
                            {user.nombre} · <strong>{user.rol}</strong>
                        </span>
                        <button
                            onClick={salir}
                            style={{
                                border: "none", padding: "8px 12px", borderRadius: 8,
                                background: "#ef4444", color: "#fff", cursor: "pointer", fontWeight: 700
                            }}
                        >
                            Salir
                        </button>
                    </>
                ) : (
                    <Link to="/login">Login</Link>
                )}
            </div>
        </nav>
    );
}
