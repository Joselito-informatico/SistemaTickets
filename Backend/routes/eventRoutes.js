// Rutas para gestionar eventos. Todos los ven; el equipo de soporte los administra.

const router = require("express").Router();
const { body, param } = require("express-validator");
const eventController = require("../controllers/eventController");
const { permitirRoles } = require("../middlewares/authMiddleware");
const validar = require("../middlewares/validar");

router.get("/", eventController.getAllEvents);
router.post(
  "/",
  permitirRoles("admin", "funcionario"),
  validar(
    body("titulo").isString().trim().notEmpty().withMessage("El título es obligatorio"),
    body("fecha").isDate().withMessage("La fecha no es válida"),
    body("hora").matches(/^\d{2}:\d{2}$/).withMessage("La hora no es válida"),
    body("descripcion").optional().isString().trim()
  ),
  eventController.createEvent
);
router.delete(
  "/:id",
  permitirRoles("admin", "funcionario"),
  validar(param("id").isMongoId().withMessage("El ID no es válido")),
  eventController.deleteEvent
);

module.exports = router;
