import React from "react";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import Login from "./pages/Login.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Usuarios from "./pages/Usuarios.jsx";
import DesastresLista from "./pages/DesastresLista.jsx";
import DesastreForm from "./pages/DesastreForm.jsx";
import AlertasModeracion from "./pages/AlertasModeracion.jsx";
import NoEncontrado from "./pages/NoEncontrado.jsx";
import Desastres from "./pages/Desastres.jsx";
import Alertas from "./pages/AlertasFeed.jsx";
import AdminComentariosPendientes from "./pages/AdminComentariosPendientes.jsx";
import ComentariosAlertasPendientes from "./pages/ComentariosAlertasPendientes.jsx";
import GuerrasMapa from "./pages/GuerrasMapa.jsx";
import GenocidiosMapa from "./pages/GenocidiosMapa.jsx";

export default [
    { path: "/login", element: <Login /> },
    { path: "/", element: <ProtectedRoute><Dashboard /></ProtectedRoute> },
    { path: "/usuarios", element: <ProtectedRoute roles={["ADMIN"]}><Usuarios /></ProtectedRoute> },
    { path: "/desastres", element: <ProtectedRoute><Desastres /></ProtectedRoute> },
    { path: "/alertas", element: <ProtectedRoute roles={["PERIODISTA", "ADMIN"]}><AlertasModeracion /></ProtectedRoute> },
    { path: "/comentariosNoPublicos", element: <ProtectedRoute roles={["ADMIN"]}><AdminComentariosPendientes /></ProtectedRoute> },
    { path: "/comentariosAlertasNoPublicos", element: <ProtectedRoute roles={["ADMIN"]}><ComentariosAlertasPendientes /></ProtectedRoute> },
    { path: "/alertasNoProtected", element: <Alertas /> },
    { path: "/guerrasMapa", element: <GuerrasMapa /> },
    { path: "/genocidiosMapa", element: <GenocidiosMapa /> },
    { path: "/404", element: <NoEncontrado /> }
];
