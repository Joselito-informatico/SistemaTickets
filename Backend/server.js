// Punto de entrada: revisa la configuración, conecta con MongoDB e inicia el servidor.

require("dotenv").config();
const mongoose = require("mongoose");
const app = require("./app");

const faltantes = ["MONGO_URI", "JWT_SECRET"].filter((nombre) => !process.env[nombre]);
if (faltantes.length) {
  console.error(`❌ Faltan variables de entorno: ${faltantes.join(", ")}. Revisa .env.example`);
  process.exit(1);
}

const PORT = process.env.PORT || 5000;

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("✅ Conexión a MongoDB exitosa");
    app.listen(PORT, () => console.log(`⚙️ Servidor ejecutándose en http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error("❌ Error de conexión:", err.message);
    process.exit(1);
  });
