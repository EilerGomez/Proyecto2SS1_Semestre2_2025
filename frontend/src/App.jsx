import { Routes, Route, Navigate } from "react-router-dom";
import Navbar from "./components/Navbar.jsx";
import rutas from "./routes.jsx";

export default function App() {
    return (
        <>
            <Navbar />
            <Routes>
                {rutas.map(r => (
                    <Route key={r.path} path={r.path} element={r.element} />
                ))}
                <Route path="*" element={<Navigate to="/login" replace />} />
            </Routes>
        </>
    );
}
