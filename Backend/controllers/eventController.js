// Controlador para manejar eventos (obtener, crear y eliminar).

const Event = require("../models/Event");

exports.getAllEvents = async (req, res, next) => {
  try {
    res.json(await Event.find());
  } catch (error) {
    next(error);
  }
};

exports.createEvent = async (req, res, next) => {
  try {
    const { titulo, fecha, hora, descripcion } = req.body;
    // El autor sale de la sesión, no de lo que envía el cliente
    const event = await Event.create({ titulo, fecha, hora, descripcion, creadoPor: req.user.email });
    res.status(201).json(event);
  } catch (error) {
    next(error);
  }
};

exports.deleteEvent = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: "Evento no encontrado" });
    if (req.user.rol !== "admin" && event.creadoPor !== req.user.email) {
      return res.status(403).json({ message: "Solo puedes eliminar los eventos que creaste" });
    }
    await event.deleteOne();
    res.json({ message: "Evento eliminado correctamente" });
  } catch (error) {
    next(error);
  }
};
