import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { toast } from "react-toastify";
import api, { mensajeDeError } from "../services/api";
import useActualizar from "../services/useActualizar";
import "./DetalleTicket.css";

const UDetalleTicket = () => {
  const { id } = useParams();
  const [ticket, setTicket] = useState(null);
  const [error, setError] = useState("");
  const [mensajes, setMensajes] = useState([]);
  const [mensajesChatbot, setMensajesChatbot] = useState([]); // Mensajes del chatbot (no desaparecen)
  const [nuevoMensaje, setNuevoMensaje] = useState("");
  const [esperandoConfirmacion, setEsperandoConfirmacion] = useState(false);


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
      // Solo se muestran los mensajes que no son del chatbot
      setMensajes(response.data.filter(msg => msg.usuario?.rol !== "chatbot"));
    } catch (error) {
      // El motivo ya se muestra al cargar el ticket; se reintenta en la próxima consulta
    }
  };

  const llamarChatbot = async () => {
    if (!ticket) return;

    setMensajesChatbot(prev => [
      ...prev,
      {
        usuario: { nombre: "Usuario", rol: "usuario" },
        mensaje: "Llamando al asistente virtual..."
      }
    ]);

    try {
      const response = await api.get("/chatbot", {
        params: { categoria: ticket.categoria, subcategoria: ticket.subcategoria }
      });
      const respuestasChatbot = response.data.respuestas || [];
      manejarConversacion(respuestasChatbot);
    } catch (error) {
      console.error("Error obteniendo la respuesta del chatbot:", error);
      setMensajesChatbot(prev => [
        ...prev,
        {
          usuario: { nombre: "Asistente Virtual", rol: "chatbot" },
          mensaje: "Error en el asistente virtual, intenta más tarde."
        }
      ]);
    }
  };

  const manejarConversacion = async (respuestasChatbot) => {
    if (respuestasChatbot.length === 0) {
      setMensajesChatbot(prev => [
        ...prev,
        {
          usuario: { nombre: "Asistente Virtual", rol: "chatbot" },
          mensaje: "No tengo una solución para este caso."
        }
      ]);
      setEsperandoConfirmacion(true);
      return;
    }
    for (const respuesta of respuestasChatbot) {
      await new Promise(resolve => setTimeout(resolve, 2000));
      setMensajesChatbot(prev => [
        ...prev,
        {
          usuario: { nombre: "Asistente Virtual", rol: "chatbot" },
          mensaje: respuesta.respuesta
        }
      ]);
    }
    setEsperandoConfirmacion(true);
  };

  const confirmarSolucion = async (resuelto) => {
    if (resuelto) {
      cerrarTicket();
      setMensajesChatbot([]); // Limpiar los mensajes del chatbot si se confirma la solución
    } else {
      setMensajesChatbot(prev => [
        ...prev,
        {
          usuario: { nombre: "Asistente Virtual", rol: "chatbot" },
          mensaje: "Avisé al equipo de soporte. Un funcionario revisará tu caso y te responderá aquí."
        }
      ]);
      api.post(`/tickets/${id}/ayuda`).catch((error) =>
        toast.error(mensajeDeError(error, "No se pudo avisar al equipo de soporte"))
      );
    }
    setEsperandoConfirmacion(false);
  };

  const cerrarTicket = async () => {
    try {
      await api.put(
        `/tickets/${id}/estado`,
        { estado: "cerrado" }
      );
      toast.success("✅ El asistente virtual ha cerrado el ticket.");
      fetchTicket();
    } catch (error) {
      console.error("Error al cerrar el ticket:", error);
      toast.error("❌ No se pudo cerrar el ticket.");
    }
  };

  const actualizar = () => {
    fetchTicket();
    fetchMensajes();
  };

  useEffect(actualizar, [id]);
  useActualizar(actualizar, 5);

  const enviarMensaje = async (e) => {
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
            <p>
              <strong>Asignado a:</strong>{" "}
              {ticket.asignadoA ? ticket.asignadoA.nombre : "No asignado"}
            </p>
            <p>
              <strong>Creado por:</strong>{" "}
              {ticket.creadoPor?.nombre || "Desconocido"}
            </p>
            <p>
              <strong>Fecha de creación:</strong>{" "}
              {new Date(ticket.fechaCreacion).toLocaleDateString("es-ES", {
                day: "2-digit",
                month: "long",
                year: "numeric"
              })}
            </p>
          </div>

          {!esperandoConfirmacion && ticket.estado !== "cerrado" && (
            <button className="btn-asistente-virtual" onClick={llamarChatbot}>
              Llamar Asistente Virtual
            </button>
          )}

          <hr />

          <div className="chat-container">
            {/* Mostrar la descripción del ticket como el primer mensaje, si existe */}
            {ticket.descripcion && (
              <div className="mensaje usuario">
                <p>
                  <strong>{ticket.creadoPor?.nombre || "Desconocido"} (*Usuario*):</strong>{" "}
                  {ticket.descripcion}
                </p>
              </div>
            )}

            {/* Mensajes enviados (excluyendo el chatbot) */}
            {mensajes.map((msg, index) => (
              <div key={index} className={`mensaje ${msg.usuario?.rol || "desconocido"}`}>
                <p>
                  <strong>{msg.usuario?.nombre || "Desconocido"} (*{msg.usuario?.rol || "N/A"}*):</strong>{" "}
                  {msg.mensaje}
                </p>
              </div>
            ))}

            {/* Mensajes del chatbot */}
            {mensajesChatbot.map((msg, index) => (
              <div key={`chatbot-${index}`} className="mensaje chatbot">
                <p>
                  <strong>{msg.usuario?.nombre} (*{msg.usuario?.rol}*):</strong>{" "}
                  {msg.mensaje}
                </p>
              </div>
            ))}

            {/* Integrar la confirmación como un bubble en el chat */}
            {esperandoConfirmacion && (
              <div className="mensaje confirmacion">
                <p>¿El asistente virtual resolvió tu problema?</p>
                <div className="confirmacion-buttons">
                  <button onClick={() => confirmarSolucion(true)}>✅ Sí, problema resuelto</button>
                  <button onClick={() => confirmarSolucion(false)}>❌ No, necesito ayuda</button>
                </div>
              </div>
            )}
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

export default UDetalleTicket;