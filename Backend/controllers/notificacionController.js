// Controlador de los avisos del usuario conectado.

const Notificacion = require("../models/Notificacion");

exports.getNotificaciones = async (req, res, next) => {
  try {
    const notificaciones = await Notificacion.find({ usuario: req.user._id }).sort({ fecha: -1 }).limit(20);
    res.json(notificaciones);
  } catch (error) {
    next(error);
  }
};

exports.marcarLeidas = async (req, res, next) => {
  try {
    await Notificacion.updateMany({ usuario: req.user._id, leida: false }, { leida: true });
    res.json({ message: "Notificaciones leídas" });
  } catch (error) {
    next(error);
  }
};
