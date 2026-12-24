// Rutas para la gestión de tickets.

const router = require("express").Router();
const { body } = require("express-validator");
const tickets = require("../controllers/ticketController");
const { permitirRoles, validarAccesoTicket } = require("../middlewares/authMiddleware");
const validar = require("../middlewares/validar");

const texto = (campo, max, message) => body(campo).isString().trim().isLength({ min: 1, max }).withMessage(message);

router.get("/", tickets.getTickets);
router.get("/mis-tickets", permitirRoles("usuario", "funcionario"), tickets.getMisTickets);
router.post(
  "/",
  permitirRoles("usuario"),
  validar(
    texto("titulo", 150, "El título es obligatorio (máximo 150 caracteres)"),
    texto("categoria", 60, "La categoría es obligatoria"),
    texto("subcategoria", 60, "La subcategoría es obligatoria"),
    texto("descripcion", 5000, "La descripción es obligatoria (máximo 5.000 caracteres)")
  ),
  tickets.crearTicket
);

// Desde aquí solo pasan el admin, quien creó el ticket y el funcionario asignado
router.use("/:id", validarAccesoTicket);

router.get("/:id", tickets.getTicketById);
router.put(
  "/:id",
  permitirRoles("admin", "funcionario"),
  validar(body(["titulo", "categoria", "subcategoria", "descripcion"]).optional().isString().trim()),
  tickets.actualizarTicket
);
router.delete("/:id", permitirRoles("admin"), tickets.eliminarTicket);
router.put(
  "/:id/asignar",
  permitirRoles("admin"),
  validar(body("usuarioAsignado").isMongoId().withMessage("Debe seleccionar un funcionario")),
  tickets.asignarTicket
);
router.get("/:id/mensajes", tickets.getMensajes);
router.post(
  "/:id/mensajes",
  validar(texto("mensaje", 5000, "El mensaje no puede estar vacío (máximo 5.000 caracteres)")),
  tickets.agregarMensaje
);
router.post("/:id/ayuda", permitirRoles("usuario"), tickets.pedirAyuda);
router.put("/:id/cerrar", permitirRoles("admin", "funcionario"), tickets.cerrarTicket);
router.put("/:id/reabrir", permitirRoles("admin", "funcionario"), tickets.reabrirTicket);
router.put(
  "/:id/estado",
  validar(body("estado").isIn(["abierto", "en proceso", "cerrado"]).withMessage("Estado inválido")),
  tickets.updateTicketStatus
);

module.exports = router;
