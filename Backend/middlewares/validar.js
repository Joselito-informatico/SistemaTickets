// Responde 400 con el primer error de express-validator.

const { validationResult } = require("express-validator");

module.exports = (...reglas) => [
  ...reglas,
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: errors.array()[0].msg, errors: errors.array() });
    }
    next();
  },
];
