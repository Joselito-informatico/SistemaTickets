// Rutas de los avisos. Cada usuario ve solo los suyos.

const router = require("express").Router();
const { getNotificaciones, marcarLeidas } = require("../controllers/notificacionController");

router.get("/", getNotificaciones);
router.put("/leidas", marcarLeidas);

module.exports = router;
