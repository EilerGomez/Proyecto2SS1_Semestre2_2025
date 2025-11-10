import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function ProtectedRoute({ children, roles }) {
    const { user, cargando } = useAuth();

    if (cargando) return <div style={{ padding: 16 }}>Cargando...</div>;
    if (!user) return <Navigate to="/login" replace />;

    if (roles && !roles.includes(user.rol)) {
        return <Navigate to="/" replace />;
    }
    return children;
}
