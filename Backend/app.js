// Configura Express: seguridad, middlewares y rutas. El arranque está en server.js.

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");

const { autenticar } = require("./middlewares/authMiddleware");
const errorHandler = require("./middlewares/errorHandler");

const app = express();

// Detrás de un proxy (Render, Railway, Nginx) hace falta para limitar intentos por IP real
if (process.env.TRUST_PROXY) app.set("trust proxy", Number(process.env.TRUST_PROXY));

app.use(helmet());
app.use(cors({ origin: (process.env.FRONTEND_URL || "http://localhost:3000").split(",") }));
app.use(express.json({ limit: "1mb" }));
if (process.env.NODE_ENV !== "test") app.use(morgan("combined"));

// Ruta raíz para verificar que la API esté funcionando
app.get("/", (req, res) => {
  res.send("🚀 API en ejecución correctamente!");
});

// Desde aquí toda la API exige sesión, salvo las rutas públicas definidas en el middleware.
// Una ruta nueva queda protegida aunque se olvide indicar sus roles.
app.use("/api", autenticar);

app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/users", require("./routes/userRoutes"));
app.use("/api/tickets", require("./routes/ticketRoutes"));
app.use("/api/events", require("./routes/eventRoutes"));
app.use("/api/peticiones", require("./routes/peticionRoutes"));
app.use("/api/chatbot", require("./routes/chatbotRoutes"));
app.use("/api/notificaciones", require("./routes/notificacionRoutes"));

app.use((req, res) => res.status(404).json({ message: "Ruta no encontrada" }));
app.use(errorHandler);

module.exports = app;
