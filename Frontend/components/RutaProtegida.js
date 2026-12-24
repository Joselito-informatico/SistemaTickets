// Impide abrir pantallas sin sesión o sin el rol necesario. La API valida lo mismo en el servidor.

import React, { useContext } from "react";
import { Navigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import MainLayout from "./MainLayout";

const RutaProtegida = ({ roles, children }) => {
  const { auth } = useContext(AuthContext);
  if (!auth.token) return <Navigate to="/" replace />;
  if (roles && !roles.includes(auth.role)) return <Navigate to="/dashboard" replace />;
  return <MainLayout key={auth.numero}>{children}</MainLayout>;
};

export default RutaProtegida;
