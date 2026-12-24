// Configuración de rutas con carga diferida (lazy) para mejorar el rendimiento.

import React, { Suspense, lazy } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import ErrorBoundary from "./components/ErrorBoundary";

// Carga perezosa de componentes para optimizar la carga inicial.
const Login = lazy(() => import("./components/Login"));
const Dashboard = lazy(() => import("./components/Dashboard"));
const Peticiones = lazy(() => import("./components/Peticiones"));
const RutaProtegida = lazy(() => import("./components/RutaProtegida"));
const EntradaDemo = lazy(() => import("./demo/EntradaDemo"));
const Profile = lazy(() => import("./components/Profile"));
const AdminTickets = lazy(() => import("./components/AdminTickets"));
const UserTickets = lazy(() => import("./components/UserTickets"));
const CrearTicket = lazy(() => import("./components/CrearTicket"));
const GestionUsuarios = lazy(() => import("./components/GestionUsuarios"));
const GestionCalendario = lazy(() => import("./components/GestionCalendario"));
const ADetalleTicket = lazy(() => import("./components/ADetalleTicket"));
const UDetalleTicket = lazy(() => import("./components/UDetalleTicket"));

const ADMIN = ["admin"];
const EQUIPO = ["admin", "funcionario"];

const App = () => {
  return (
    <Router>
      <ToastContainer position="top-right" autoClose={3000} />
      <ErrorBoundary>
      <Suspense fallback={<div>Cargando...</div>}>
        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="/dashboard" element={<RutaProtegida><Dashboard /></RutaProtegida>} />
          <Route path="/peticiones" element={<RutaProtegida roles={EQUIPO}><Peticiones /></RutaProtegida>} />
          <Route path="/profile" element={<RutaProtegida><Profile /></RutaProtegida>} />
          <Route path="/atickets" element={<RutaProtegida roles={ADMIN}><AdminTickets /></RutaProtegida>} />
          <Route path="/utickets" element={<RutaProtegida roles={["usuario", "funcionario"]}><UserTickets /></RutaProtegida>} />
          <Route path="/udetalleticket/:id" element={<RutaProtegida roles={["usuario"]}><UDetalleTicket /></RutaProtegida>} />
          <Route path="/adetalleticket/:id" element={<RutaProtegida roles={EQUIPO}><ADetalleTicket /></RutaProtegida>} />
          <Route path="/crear-ticket" element={<RutaProtegida roles={["usuario"]}><CrearTicket /></RutaProtegida>} />
          <Route path="/gestion-usuarios" element={<RutaProtegida roles={ADMIN}><GestionUsuarios /></RutaProtegida>} />
          <Route path="/gestion-calendario" element={<RutaProtegida roles={EQUIPO}><GestionCalendario /></RutaProtegida>} />
          <Route path="/demo/:rol" element={<EntradaDemo />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
      </ErrorBoundary>
    </Router>
  );
};

export default App;