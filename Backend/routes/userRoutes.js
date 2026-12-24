// Rutas para la gestión de usuarios.

const router = require("express").Router();
const { body, param } = require("express-validator");
const userController = require("../controllers/userController");
const { permitirRoles } = require("../middlewares/authMiddleware");
const { limiteReset } = require("../middlewares/limites");
const validar = require("../middlewares/validar");

const idValido = param("id").isMongoId().withMessage("El ID no es válido");
const esCorreo = () => body("email").isEmail().withMessage("Debe ser un correo electrónico válido").normalizeEmail();
// bcrypt solo considera los primeros 72 caracteres
const esClave = (campo) =>
  body(campo).isString().isLength({ min: 8, max: 72 }).withMessage("La contraseña debe tener entre 8 y 72 caracteres");
const esRol = () => body("rol").isIn(["admin", "funcionario", "usuario"]).withMessage("Rol inválido");
const datosPersonales = body(["fotoPerfil", "cedula", "nacionalidad", "sexo", "fechaNacimiento", "direccion", "telefono"])
  .optional()
  .isString()
  .withMessage("Los datos personales no son válidos");

// Única ruta pública de este archivo
router.put("/reset-password", limiteReset, validar(esCorreo(), esClave("nuevaContraseña")), userController.resetPassword);

router.get("/profile", userController.getUserProfile);
router.get("/", permitirRoles("admin"), userController.getAllUsers);
router.post(
  "/",
  permitirRoles("admin"),
  validar(
    body("nombre").isString().trim().notEmpty().withMessage("El nombre es obligatorio"),
    esCorreo(),
    esClave("password"),
    esRol(),
    datosPersonales
  ),
  userController.createUser
);
router.put(
  "/:id",
  permitirRoles("admin", "funcionario"),
  validar(
    idValido,
    body("nombre").optional().isString().trim().notEmpty().withMessage("El nombre es obligatorio"),
    esRol().optional(),
    esClave("password").optional({ values: "falsy" }),
    datosPersonales
  ),
  userController.updateUser
);
router.delete("/:id", permitirRoles("admin"), validar(idValido), userController.deleteUser);

module.exports = router;
