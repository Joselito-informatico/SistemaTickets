// Componente que envuelve la vista principal y renderiza el Header y Navbar.

import React, { useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "./Navbar";
import Header from "./Header";
import { AuthContext } from "../context/AuthContext";
import api from "../services/api";
import BarraDemo from "../demo/BarraDemo";
import { enDemo } from "../demo/modo";
import useDemo from "../demo/useDemo";
import "./MainLayout.css";

const MainLayout = ({ children }) => {
  const [isCollapsed, setIsCollapsed] = useState(true);
  const navigate = useNavigate();
  const { auth, logout } = useContext(AuthContext);
  const { salir } = useDemo();
  const userRole = auth.role;

  const toggleNavbar = () => setIsCollapsed((prev) => !prev);
  const handleLogout = () => {
    if (enDemo()) {
      salir();
      return;
    }
    // El servidor invalida el token; la sesión se borra aquí aunque no responda.
    api.post("/auth/logout", null, { timeout: 5000 }).catch(() => {}).finally(() => logout());
    navigate("/");
  };

  return (
    <div className={`main-layout ${isCollapsed ? "collapsed" : "expanded"}`}>
      <Header
        toggleNavbar={toggleNavbar}
        isCollapsed={isCollapsed}
        onLogout={handleLogout}
        role={userRole}
      />
      <div className="main-content">
        <Navbar isCollapsed={isCollapsed} role={userRole} />
        <div className="content">
          {enDemo() && <BarraDemo rol={userRole} />}
          {children}
        </div>
      </div>
    </div>
  );
};

export default MainLayout;