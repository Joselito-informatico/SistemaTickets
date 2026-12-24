// Rutas para gestionar peticiones de los usuarios.

const router = require("express").Router();
const { body, param } = require("express-validator");
const peticionController = require("../controllers/peticionController");
const { permitirRoles } = require("../middlewares/authMiddleware");
const validar = require("../middlewares/validar");

const idValido = param("id").isMongoId().withMessage("El ID no es válido");

router.get("/", permitirRoles("admin", "funcionario"), peticionController.getAllPeticiones);
router.post(
  "/",
  validar(
    body("detalle").isString().trim().notEmpty().withMessage("El detalle es obligatorio"),
    body("nuevaFoto").isString().matches(/^data:image\/(png|jpeg|webp);base64,/).withMessage("La foto no es válida")
  ),
  peticionController.createPeticion
);
router.put("/:id/aprobar", permitirRoles("admin", "funcionario"), validar(idValido), peticionController.approvePeticion);
router.put("/:id/rechazar", permitirRoles("admin", "funcionario"), validar(idValido), peticionController.rejectPeticion);

module.exports = router;
