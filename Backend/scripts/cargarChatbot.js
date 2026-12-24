// Carga las respuestas del asistente virtual. Se puede repetir: reemplaza las existentes.
// Uso: npm run cargar-chatbot

require("dotenv").config();
const mongoose = require("mongoose");
const ChatbotResponse = require("../models/ChatbotResponse");
const datos = require("../data/respuestasChatbot.json");

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  for (const { categoria, subcategoria, respuestas } of datos) {
    await ChatbotResponse.updateOne(
      { categoria, subcategoria },
      {
        $set: {
          defaultResponse: "Un funcionario revisará tu caso.",
          responses: respuestas.map((respuesta, i) => ({ orden: i + 1, respuesta })),
        },
      },
      { upsert: true }
    );
  }
  console.log(`✅ ${datos.length} grupos de respuestas cargados`);
  await mongoose.disconnect();
})().catch((error) => {
  console.error("❌", error.message);
  process.exit(1);
});
