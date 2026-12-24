// Crea el primer administrador, ya que solo un admin puede crear cuentas desde el sistema.
// Uso: npm run crear-admin

require("dotenv").config();
const readline = require("node:readline/promises");
const bcrypt = require("bcrypt");
const mongoose = require("mongoose");
const validator = require("validator");
const User = require("../models/User");

(async () => {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  const lineas = rl[Symbol.asyncIterator]();
  const preguntar = async (texto) => {
    process.stdout.write(texto);
    return ((await lineas.next()).value || "").trim();
  };
  const nombre = await preguntar("Nombre: ");
  const correo = await preguntar("Correo: ");
  const password = await preguntar("Contraseña (8 a 72 caracteres, se verá al escribir): ");
  rl.close();

  if (!nombre || !validator.isEmail(correo) || password.length < 8 || password.length > 72) {
    throw new Error("Datos inválidos: revisa el nombre, el correo y el largo de la contraseña");
  }
  await mongoose.connect(process.env.MONGO_URI);
  // Mismo formato que usa el inicio de sesión
  const email = validator.normalizeEmail(correo);
  if (await User.findOne({ email })) throw new Error("Ese correo ya está registrado");
  await User.create({ nombre, email, rol: "admin", passwordHash: await bcrypt.hash(password, 10) });
  console.log(`✅ Administrador creado: ${email}`);
  await mongoose.disconnect();
})().catch((error) => {
  console.error("❌", error.message);
  process.exit(1);
});
