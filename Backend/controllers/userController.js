// Controlador para gestionar usuarios: obtener, crear, actualizar, eliminar y solicitar contraseña.

const bcrypt = require("bcrypt");
const User = require("../models/User");
const Ticket = require("../models/Ticket");
const Peticion = require("../models/Peticion");
const Notificacion = require("../models/Notificacion");
const { notificarRoles } = require("../services/notificaciones");

const DATOS_PERSONALES = ["fotoPerfil", "cedula", "nacionalidad", "sexo", "fechaNacimiento", "direccion", "telefono"];

// El hash de la contraseña y la versión del token nunca se envían al cliente
const sinSecretos = (user) => {
  const { passwordHash, tokenVersion, ...datos } = user.toObject();
  return datos;
};

exports.getAllUsers = async (req, res, next) => {
  try {
    const { role } = req.query;
    const filtro = ["admin", "funcionario", "usuario"].includes(role) ? { rol: role } : {};
    res.json((await User.find(filtro)).map(sinSecretos));
  } catch (error) {
    next(error);
  }
};

exports.getUserProfile = (req, res) => res.json(sinSecretos(req.user));

exports.createUser = async (req, res, next) => {
  try {
    const { nombre, email, password, rol } = req.body;
    if (await User.findOne({ email })) {
      return res.status(400).json({ message: "El correo ya está en uso" });
    }
    const user = new User({ nombre, email, rol, passwordHash: await bcrypt.hash(password, 10) });
    DATOS_PERSONALES.forEach((campo) => (user[campo] = req.body[campo] || ""));
    await user.save();
    res.status(201).json({ message: "Usuario creado correctamente", user: sinSecretos(user) });
  } catch (error) {
    next(error);
  }
};

exports.updateUser = async (req, res, next) => {
  try {
    const esAdmin = req.user.rol === "admin";
    if (!esAdmin && req.user.id !== req.params.id) {
      return res.status(403).json({ message: "Solo puedes editar tu propio perfil" });
    }
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "Usuario no encontrado" });
    const { rol, password } = req.body;
    if (esAdmin && rol && rol !== user.rol && user.id === req.user.id) {
      return res.status(400).json({ message: "No puedes cambiar tu propio rol" });
    }
    // El admin edita todos los datos; el funcionario, solo su foto
    const campos = esAdmin ? ["nombre", "rol", ...DATOS_PERSONALES] : ["fotoPerfil"];
    campos.forEach((campo) => {
      if (req.body[campo] !== undefined) user[campo] = req.body[campo];
    });
    if (esAdmin && password) {
      user.passwordHash = await bcrypt.hash(password, 10);
      user.tokenVersion += 1;
    }
    await user.save();
    res.json(sinSecretos(user));
  } catch (error) {
    next(error);
  }
};

exports.deleteUser = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (req.user.id === id) {
      return res.status(400).json({ message: "No puedes eliminar tu propia cuenta" });
    }
    const user = await User.findById(id);
    if (!user) return res.status(404).json({ message: "Usuario no encontrado" });
    await user.deleteOne();
    // Sus tickets asignados vuelven a quedar libres
    await Promise.all([
      Ticket.updateMany({ asignadoA: id }, { asignadoA: null }),
      Peticion.deleteMany({ usuario: id }),
      Notificacion.deleteMany({ usuario: id }),
    ]);
    res.json({ message: "Usuario eliminado correctamente" });
  } catch (error) {
    next(error);
  }
};

// Ruta pública: nunca cambia la contraseña, solo crea una petición que debe aprobarse
exports.resetPassword = async (req, res, next) => {
  try {
    const { email, nuevaContraseña } = req.body;
    const user = await User.findOne({ email });
    if (user) {
      const detalle = "Resetear contraseña";
      await Peticion.deleteMany({ usuario: user._id, estado: "pendiente", detalle });
      await Peticion.create({ usuario: user._id, detalle, nuevaContraseña: await bcrypt.hash(nuevaContraseña, 10) });
      const gestores = user.rol === "usuario" ? ["admin", "funcionario"] : ["admin"];
      await notificarRoles(gestores, `${user.nombre} pidió cambiar su contraseña`, "/peticiones");
    }
    // Misma respuesta exista o no la cuenta, para no revelar qué correos están registrados
    res.status(201).json({ message: "Si el correo está registrado, la solicitud quedó enviada para aprobación" });
  } catch (error) {
    next(error);
  }
};
