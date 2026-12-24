// Middleware para centralizar el manejo de errores.

const logger = require("../logger");

const errorHandler = (err, req, res, next) => {
  let status = err.statusCode || err.status || 500;
  let message = err.message;
  if (err.name === "ValidationError" || err.name === "CastError") {
    status = 400;
    message = "Los datos enviados no son válidos";
  } else if (status === 413) {
    message = "La imagen o el contenido es demasiado grande";
  } else if (status >= 500) {
    // El detalle queda en el registro; al cliente no se le muestra
    logger.error(err);
    message = "Error interno del servidor";
  }
  res.status(status).json({ message });
};

module.exports = errorHandler;
