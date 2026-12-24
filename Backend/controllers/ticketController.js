// Controlador de tickets. El acceso a cada ticket ya viene validado en req.ticket.

const Ticket = require("../models/Ticket");
const User = require("../models/User");
const { notificar, notificarRoles, enlaceCreador, enlaceGestion } = require("../services/notificaciones");

const DATOS_PERSONA = "nombre email rol";

const listar = async (filtro) => Ticket.find(filtro).populate("creadoPor asignadoA", DATOS_PERSONA);

exports.getTickets = async (req, res, next) => {
  try {
    const filtros = { admin: {}, funcionario: { asignadoA: req.user._id }, usuario: { creadoPor: req.user._id } };
    res.json(await listar(filtros[req.user.rol]));
  } catch (error) {
    next(error);
  }
};

exports.getMisTickets = async (req, res, next) => {
  try {
    const campo = req.user.rol === "funcionario" ? "asignadoA" : "creadoPor";
    res.json(await listar({ [campo]: req.user._id }));
  } catch (error) {
    next(error);
  }
};

exports.getTicketById = async (req, res, next) => {
  try {
    await req.ticket.populate("creadoPor asignadoA mensajes.usuario", DATOS_PERSONA);
    res.json(req.ticket);
  } catch (error) {
    next(error);
  }
};

exports.crearTicket = async (req, res, next) => {
  try {
    const { titulo, categoria, subcategoria, descripcion } = req.body;
    const ticket = await Ticket.create({ titulo, categoria, subcategoria, descripcion, creadoPor: req.user._id });
    await notificarRoles(["admin"], `${req.user.nombre} creó el ticket «${titulo}»`, enlaceGestion(ticket));
    res.status(201).json(ticket);
  } catch (error) {
    next(error);
  }
};

exports.actualizarTicket = async (req, res, next) => {
  try {
    ["titulo", "categoria", "subcategoria", "descripcion"].forEach((campo) => {
      if (req.body[campo]) req.ticket[campo] = req.body[campo];
    });
    await req.ticket.save();
    res.json(req.ticket);
  } catch (error) {
    next(error);
  }
};

exports.eliminarTicket = async (req, res, next) => {
  try {
    await req.ticket.deleteOne();
    res.json({ message: "Ticket eliminado correctamente" });
  } catch (error) {
    next(error);
  }
};

exports.asignarTicket = async (req, res, next) => {
  try {
    const { ticket } = req;
    const funcionario = await User.findOne({ _id: req.body.usuarioAsignado, rol: "funcionario" });
    if (!funcionario) {
      return res.status(400).json({ message: "Debe seleccionar un funcionario" });
    }
    ticket.asignadoA = funcionario._id;
    await ticket.save();
    await notificar([funcionario._id], `Te asignaron el ticket «${ticket.titulo}»`, enlaceGestion(ticket));
    await notificar([ticket.creadoPor], `${funcionario.nombre} atenderá tu ticket «${ticket.titulo}»`, enlaceCreador(ticket));
    res.json({ message: "Ticket asignado correctamente" });
  } catch (error) {
    next(error);
  }
};

exports.getMensajes = async (req, res, next) => {
  try {
    await req.ticket.populate("mensajes.usuario", DATOS_PERSONA);
    res.json(req.ticket.mensajes);
  } catch (error) {
    next(error);
  }
};

exports.agregarMensaje = async (req, res, next) => {
  try {
    const { ticket } = req;
    if (ticket.estado === "cerrado") {
      return res.status(409).json({ message: "El ticket está cerrado" });
    }
    ticket.mensajes.push({ usuario: req.user._id, mensaje: req.body.mensaje });
    await ticket.save();

    const texto = `${req.user.nombre} escribió en «${ticket.titulo}»`;
    if (ticket.creadoPor.toString() !== req.user.id) {
      await notificar([ticket.creadoPor], texto, enlaceCreador(ticket));
    }
    if (ticket.asignadoA && ticket.asignadoA.toString() !== req.user.id) {
      await notificar([ticket.asignadoA], texto, enlaceGestion(ticket));
    }
    await ticket.populate("mensajes.usuario", DATOS_PERSONA);
    res.status(201).json(ticket.mensajes);
  } catch (error) {
    next(error);
  }
};

const cambiarEstado = async (req, res, next, estado) => {
  try {
    const { ticket } = req;
    // El creador solo puede cerrar el suyo; lo usa el asistente virtual
    if (req.user.rol === "usuario" && estado !== "cerrado") {
      return res.status(403).json({ message: "No tienes permiso para cambiar el estado de este ticket" });
    }
    ticket.estado = estado;
    await ticket.save();

    const texto = `El ticket «${ticket.titulo}» quedó ${estado}`;
    if (req.user.rol !== "usuario") {
      await notificar([ticket.creadoPor], texto, enlaceCreador(ticket));
    }
    if (ticket.asignadoA && ticket.asignadoA.toString() !== req.user.id) {
      await notificar([ticket.asignadoA], texto, enlaceGestion(ticket));
    }
    res.json({ message: "Estado del ticket actualizado correctamente", ticket });
  } catch (error) {
    next(error);
  }
};

exports.updateTicketStatus = (req, res, next) => cambiarEstado(req, res, next, req.body.estado);
exports.cerrarTicket = (req, res, next) => cambiarEstado(req, res, next, "cerrado");
exports.reabrirTicket = (req, res, next) => cambiarEstado(req, res, next, "abierto");

// El asistente virtual no resolvió el problema: se avisa a quien debe atenderlo
exports.pedirAyuda = async (req, res, next) => {
  try {
    const { ticket } = req;
    const texto = `${req.user.nombre} necesita ayuda con «${ticket.titulo}»`;
    if (ticket.asignadoA) {
      await notificar([ticket.asignadoA], texto, enlaceGestion(ticket));
    } else {
      await notificarRoles(["admin"], texto, enlaceGestion(ticket));
    }
    res.json({ message: "Se avisó al equipo de soporte" });
  } catch (error) {
    next(error);
  }
};
