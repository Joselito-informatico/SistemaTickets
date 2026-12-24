// Rutas para la autenticación: login y logout.

const router = require("express").Router();
const { body } = require("express-validator");
const authController = require("../controllers/authController");
const { limiteLogin } = require("../middlewares/limites");
const validar = require("../middlewares/validar");

router.post(
  "/login",
  limiteLogin,
  validar(
    body("email").isEmail().withMessage("Debe proporcionar un correo electrónico válido").normalizeEmail(),
    body("password").isString().notEmpty().withMessage("La contraseña es obligatoria")
  ),
  authController.login
);
router.post("/logout", authController.logout);

module.exports = router;
