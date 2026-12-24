// Crea los avisos que conectan a los tres roles.

const Notificacion = require("../models/Notificacion");
const User = require("../models/User");
const logger = require("../logger");

// Un aviso que falla no debe impedir la acción que lo originó
const notificar = async (usuarios, mensaje, enlace) => {
  try {
    const destinos = usuarios.filter(Boolean);
    if (destinos.length) {
      await Notificacion.insertMany(destinos.map((usuario) => ({ usuario, mensaje, enlace })));
    }
  } catch (error) {
    logger.error(error);
  }
};

const notificarRoles = async (roles, mensaje, enlace) => {
  const usuarios = await User.find({ rol: { $in: roles } }).select("_id");
  await notificar(usuarios.map((u) => u._id), mensaje, enlace);
};

// Cada rol abre el ticket en su propia pantalla
const enlaceCreador = (ticket) => `/udetalleticket/${ticket._id}`;
const enlaceGestion = (ticket) => `/adetalleticket/${ticket._id}`;

module.exports = { notificar, notificarRoles, enlaceCreador, enlaceGestion };
