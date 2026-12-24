import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { toast } from "react-toastify";
import api, { mensajeDeError } from "../services/api";
import useActualizar from "../services/useActualizar";
import "./DetalleTicket.css";

const ADetalleTicket = () => {
  const { id } = useParams();
  const [ticket, setTicket] = useState(null);
  const [error, setError] = useState("");
  const [mensajes, setMensajes] = useState([]);
  const [nuevoMensaje, setNuevoMensaje] = useState("");


  const fetchTicket = async () => {
    try {
      const response = await api.get(`/tickets/${id}`);
      setTicket(response.data);
    } catch (error) {
      setError(mensajeDeError(error, "No se pudo cargar el ticket"));
    }
  };

  const fetchMensajes = async () => {
    try {
      const response = await api.get(`/tickets/${id}/mensajes`);
      setMensajes(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      // El motivo ya se muestra al cargar el ticket; se reintenta en la próxima consulta
    }
  };

  const actualizar = () => {
    fetchTicket();
    fetchMensajes();
  };

  useEffect(actualizar, [id]);
  useActualizar(actualizar, 5);

  const cambiarEstado = async (estado) => {
    try {
      await api.put(`/tickets/${id}/estado`, { estado });
      toast.success(`El ticket quedó ${estado}`);
      fetchTicket();
    } catch (error) {
      toast.error(mensajeDeError(error, "No se pudo cambiar el estado"));
    }
  };

  const enviarMensaje = async (e) => {
    if (ticket?.estado.toLowerCase() === "cerrado") {
      e.preventDefault();
      return;
    }
    e.preventDefault();
    if (!nuevoMensaje.trim()) return;
    try {
      await api.post(
        `/tickets/${id}/mensajes`,
        { mensaje: nuevoMensaje }
      );
      setNuevoMensaje("");
      fetchMensajes();
    } catch (error) {
      toast.error(mensajeDeError(error, "No se pudo enviar el mensaje"));
    }
  };

  return (
    <div className="detalle-ticket-container">
      {ticket ? (
        <>
          <h1>{ticket.titulo}</h1>
          <div className="ticket-info">
            <span className={`estado-ticket estado-${ticket.estado.replace(" ", "-").toLowerCase()}`}>
              {ticket.estado}
            </span>
            <p><strong>Categoría:</strong> {ticket.categoria}</p>
            <p><strong>Subcategoría:</strong> {ticket.subcategoria}</p>
            <p><strong>Asignado a:</strong> {ticket.asignadoA ? ticket.asignadoA.nombre : "No asignado"}</p>
            <p><strong>Creado por:</strong> {ticket.creadoPor?.nombre || "Desconocido"}</p>
            <p>
              <strong>Fecha de creación:</strong> {new Date(ticket.fechaCreacion).toLocaleDateString('es-ES', {
                day: '2-digit',
                month: 'long',
                year: 'numeric'
              })}
            </p>
          </div>

          <div className="acciones-estado">
            {ticket.estado === "abierto" && (
              <button className="start" onClick={() => cambiarEstado("en proceso")}>Marcar en proceso</button>
            )}
            {ticket.estado === "cerrado" ? (
              <button className="reopen" onClick={() => cambiarEstado("abierto")}>Reabrir ticket</button>
            ) : (
              <button className="close" onClick={() => cambiarEstado("cerrado")}>Cerrar ticket</button>
            )}
          </div>

          <hr />

          <div className="chat-container">
            {/* Mostrar descripción solo si existe */}
            {ticket.descripcion && (
              <div className="mensaje usuario">
                <p><strong>{ticket.creadoPor?.nombre} (*Usuario*):</strong> {ticket.descripcion}</p>
              </div>
            )}
            {mensajes.map((msg, index) => (
              <div key={index} className={`mensaje ${msg.usuario?.rol || "desconocido"}`}>
                <p><strong>{msg.usuario?.nombre || "Desconocido"} (*{msg.usuario?.rol || "N/A"}*):</strong> {msg.mensaje}</p>
              </div>
            ))}
          </div>

          <form onSubmit={enviarMensaje} className="chat-input">
            <textarea
              value={nuevoMensaje}
              onChange={(e) => setNuevoMensaje(e.target.value)}
              placeholder="Escribe tu mensaje..."
              disabled={ticket && ticket.estado.toLowerCase() === "cerrado"}
            />
            <button type="submit" disabled={ticket && ticket.estado.toLowerCase() === "cerrado"}>
              Enviar
            </button>
          </form>
        </>
      ) : (
        <p>{error || "Cargando ticket..."}</p>
      )}
    </div>
  );
};

export default ADetalleTicket;