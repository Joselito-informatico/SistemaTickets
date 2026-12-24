// Controlador para las operaciones de autenticación (login y logout).

const User = require("../models/User");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");

exports.login = async (req, res, next) => {
  const { email, password } = req.body;
  try {
    const usuario = await User.findOne({ email });
    if (!usuario || !(await bcrypt.compare(password, usuario.passwordHash))) {
      return res.status(401).json({ message: "Correo o contraseña incorrectos" });
    }
    usuario.isOnline = true;
    await usuario.save();
    const token = jwt.sign({ id: usuario.id, version: usuario.tokenVersion }, process.env.JWT_SECRET, {
      expiresIn: "2h",
    });
    res.status(200).json({
      token,
      usuario: { id: usuario.id, nombre: usuario.nombre, email: usuario.email, rol: usuario.rol },
    });
  } catch (error) {
    next(error);
  }
};

exports.logout = async (req, res, next) => {
  try {
    await User.updateOne({ _id: req.user._id }, { $set: { isOnline: false }, $inc: { tokenVersion: 1 } });
    res.json({ message: "Usuario desconectado correctamente" });
  } catch (error) {
    next(error);
  }
};
