// Campana con los avisos del usuario: tickets nuevos, asignaciones, mensajes y peticiones.

import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import useActualizar from "../services/useActualizar";
import "./Notificaciones.css";

const Notificaciones = () => {
  const navigate = useNavigate();
  const [avisos, setAvisos] = useState([]);
  const [abierto, setAbierto] = useState(false);
  const contenedor = useRef(null);
  const sinLeer = avisos.filter((a) => !a.leida).length;

  const pedirAvisos = async () => {
    try {
      const { data } = await api.get("/notificaciones");
      setAvisos(data);
    } catch (error) {
      console.error("Error al obtener notificaciones:", error);
    }
  };

  useEffect(() => {
    pedirAvisos();
  }, []);
  useActualizar(pedirAvisos);

  const cerrar = async () => {
    setAbierto(false);
    if (!sinLeer) return;
    try {
      await api.put("/notificaciones/leidas");
      setAvisos((lista) => lista.map((a) => ({ ...a, leida: true })));
    } catch (error) {
      console.error("Error al marcar notificaciones:", error);
    }
  };

  useEffect(() => {
    if (!abierto) return;
    const alClic = (e) => !contenedor.current?.contains(e.target) && cerrar();
    const alTeclear = (e) => e.key === "Escape" && cerrar();
    document.addEventListener("mousedown", alClic);
    document.addEventListener("keydown", alTeclear);
    return () => {
      document.removeEventListener("mousedown", alClic);
      document.removeEventListener("keydown", alTeclear);
    };
  });

  return (
    <div className="avisos" ref={contenedor}>
      <button
        className="header-button notifications"
        title="Notificaciones"
        aria-label={sinLeer ? `Notificaciones, ${sinLeer} sin leer` : "Notificaciones"}
        aria-expanded={abierto}
        onClick={() => (abierto ? cerrar() : setAbierto(true))}
      >
        <i className="fas fa-bell"></i>
        {sinLeer > 0 && <span className="avisos-contador">{sinLeer}</span>}
      </button>
      {abierto && (
        <div className="avisos-lista">
          <h3>Notificaciones</h3>
          {avisos.length === 0 && <p>No tienes notificaciones</p>}
          {avisos.map((aviso) => (
            <button
              key={aviso._id}
              type="button"
              className={`aviso ${aviso.leida ? "" : "sin-leer"}`}
              onClick={() => {
                cerrar();
                navigate(aviso.enlace);
              }}
            >
              {aviso.mensaje}
              <small>{new Date(aviso.fecha).toLocaleString("es-CL", { dateStyle: "short", timeStyle: "short" })}</small>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default Notificaciones;
