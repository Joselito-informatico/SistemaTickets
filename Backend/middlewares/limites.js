// Límites de intentos para las rutas públicas.

const { rateLimit } = require("express-rate-limit");

const limitar = (minutos, limit, message, opciones = {}) =>
  rateLimit({
    windowMs: minutos * 60 * 1000,
    limit,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    message: { message },
    ...opciones,
  });

// Solo cuentan los intentos fallidos
exports.limiteLogin = limitar(15, 10, "Demasiados intentos. Espera 15 minutos y vuelve a probar.", {
  skipSuccessfulRequests: true,
});
exports.limiteReset = limitar(60, 5, "Demasiadas solicitudes. Inténtalo más tarde.");
