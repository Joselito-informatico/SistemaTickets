// Modelo para los avisos de la campana.

const mongoose = require("mongoose");

const notificacionSchema = new mongoose.Schema({
  usuario: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  mensaje: { type: String, required: true },
  enlace: { type: String, required: true },
  leida: { type: Boolean, default: false },
  fecha: { type: Date, default: Date.now },
});

notificacionSchema.index({ usuario: 1, fecha: -1 });
module.exports = mongoose.model("Notificacion", notificacionSchema);
