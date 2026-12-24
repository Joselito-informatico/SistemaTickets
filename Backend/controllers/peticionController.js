// Controlador para gestionar peticiones (cambios de foto y de contraseña).

const Peticion = require("../models/Peticion");
const User = require("../models/User");
const bcrypt = require("bcrypt");
const { notificar, notificarRoles } = require("../services/notificaciones");

// Formato de un hash de bcrypt; las peticiones antiguas pueden tener texto plano.
const ES_HASH_BCRYPT = /^\$2[aby]\$\d{2}\$[./A-Za-z0-9]{53}$/;

exports.getAllPeticiones = async (req, res, next) => {
  try {
    // Las contraseñas no se envían al cliente
    const peticiones = await Peticion.find()
      .select("-nuevaContraseña -contraseñaAnterior")
      .populate("usuario", "nombre fotoPerfil email rol");
    res.json(peticiones);
  } catch (error) {
    next(error);
  }
};

exports.createPeticion = async (req, res, next) => {
  try {
    const { detalle, nuevaFoto } = req.body;
    // La petición siempre queda a nombre de quien tiene la sesión
    const peticion = await Peticion.create({ usuario: req.user._id, detalle, nuevaFoto });
    await notificarRoles(["admin", "funcionario"], `${req.user.nombre} envió una petición: ${detalle}`, "/peticiones");
    res.status(201).json(peticion);
  } catch (error) {
    next(error);
  }
};

// Busca una petición pendiente que el usuario conectado pueda gestionar
const buscarPendiente = async (req, res) => {
  const peticion = await Peticion.findById(req.params.id);
  const solicitante = peticion && (await User.findById(peticion.usuario));
  let error;
  if (!solicitante) error = [404, "Petición no encontrada"];
  else if (peticion.estado !== "pendiente") error = [409, "La petición ya fue gestionada"];
  // Solo el admin gestiona peticiones de funcionarios y administradores
  else if (solicitante.rol !== "usuario" && req.user.rol !== "admin") {
    error = [403, "Solo el admin puede gestionar esta petición"];
  }
  if (error) {
    res.status(error[0]).json({ message: error[1] });
    return {};
  }
  return { peticion, solicitante };
};

exports.approvePeticion = async (req, res, next) => {
  try {
    const { peticion, solicitante } = await buscarPendiente(req, res);
    if (!peticion) return;
    const nueva = peticion.nuevaContraseña;
    if (nueva) {
      solicitante.passwordHash = ES_HASH_BCRYPT.test(nueva) ? nueva : await bcrypt.hash(nueva, 10);
      solicitante.tokenVersion += 1;
      peticion.nuevaContraseña = undefined;
    } else if (peticion.nuevaFoto) {
      solicitante.fotoPerfil = peticion.nuevaFoto;
    }
    await solicitante.save();
    peticion.estado = "aprobado";
    await peticion.save();
    await notificar([solicitante._id], `Se aprobó tu petición: ${peticion.detalle}`, "/profile");
    res.json({ message: "Petición aprobada y actualización realizada" });
  } catch (error) {
    next(error);
  }
};

exports.rejectPeticion = async (req, res, next) => {
  try {
    const { peticion, solicitante } = await buscarPendiente(req, res);
    if (!peticion) return;
    peticion.nuevaContraseña = undefined;
    peticion.estado = "rechazado";
    await peticion.save();
    await notificar([solicitante._id], `Se rechazó tu petición: ${peticion.detalle}`, "/profile");
    res.json({ message: "Petición rechazada" });
  } catch (error) {
    next(error);
  }
};
