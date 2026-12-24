// Control de acceso: sesión obligatoria, roles y permisos sobre cada ticket.

const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const User = require("../models/User");
const Ticket = require("../models/Ticket");

// Únicas rutas de la API que se pueden usar sin sesión
const RUTAS_PUBLICAS = ["POST /auth/login", "PUT /users/reset-password"];

// Exige un token válido en toda la API y deja al usuario en req.user
exports.autenticar = async (req, res, next) => {
  if (RUTAS_PUBLICAS.includes(`${req.method} ${req.path}`)) return next();

  const [tipo, token] = (req.header("Authorization") || "").split(" ");
  if (tipo !== "Bearer" || !token) {
    return res.status(401).json({ message: "No hay token, acceso denegado" });
  }
  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ["HS256"] });
  } catch {
    return res.status(401).json({ message: "Token inválido o expirado" });
  }
  try {
    const user = await User.findById(decoded.id).select("-passwordHash");
    // La versión cambia al cerrar sesión o cambiar la contraseña: los tokens anteriores dejan de servir
    if (!user || user.tokenVersion !== decoded.version) {
      return res.status(401).json({ message: "Token inválido o expirado" });
    }
    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
};

// Limita una ruta a ciertos roles. Va siempre después de autenticar.
exports.permitirRoles = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user?.rol)) {
    return res.status(403).json({ message: "Acceso denegado" });
  }
  next();
};

// Carga el ticket en req.ticket solo si el usuario puede verlo: admin, creador o funcionario asignado
exports.validarAccesoTicket = async (req, res, next) => {
  try {
    const ticket = mongoose.isValidObjectId(req.params.id) && (await Ticket.findById(req.params.id));
    if (!ticket) {
      return res.status(404).json({ message: "Ticket no encontrado" });
    }
    const esAdmin = req.user.rol === "admin";
    const esCreador = ticket.creadoPor.toString() === req.user.id;
    const esAsignado = req.user.rol === "funcionario" && ticket.asignadoA?.toString() === req.user.id;
    if (!esAdmin && !esCreador && !esAsignado) {
      return res.status(403).json({ message: "No tienes permiso para acceder a este ticket" });
    }
    req.ticket = ticket;
    next();
  } catch (error) {
    next(error);
  }
};
