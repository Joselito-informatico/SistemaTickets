// Comprueba quién puede hacer qué. Usa una base temporal; con MONGO_URI_TEST se puede indicar otra.

const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");

process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "solo-para-pruebas";

const bcrypt = require("bcrypt");
const mongoose = require("mongoose");
const app = require("../app");
const User = require("../models/User");

let memoria, servidor, base, admin, camila, diego, ana, beto, ticket;

const pedir = async (metodo, ruta, quien, cuerpo) => {
  const res = await fetch(base + ruta, {
    method: metodo,
    headers: { "Content-Type": "application/json", ...(quien && { Authorization: `Bearer ${quien.token}` }) },
    body: cuerpo && JSON.stringify(cuerpo),
  });
  return { status: res.status, data: await res.json() };
};
const entrar = (email, password = "clave-segura") => pedir("POST", "/auth/login", null, { email, password });
const crear = async (nombre, rol) => {
  const email = `${nombre}@ejemplo.cl`;
  const user = await User.create({ nombre, email, rol, cedula: "privada", passwordHash: await bcrypt.hash("clave-segura", 4) });
  return { id: user.id, email, token: (await entrar(email)).data.token };
};
const estado = async (esperado, ...args) => {
  const res = await pedir(...args);
  assert.equal(res.status, esperado, `${args[0]} ${args[1]}: ${JSON.stringify(res.data)}`);
  return res.data;
};

before(async () => {
  let uri = process.env.MONGO_URI_TEST;
  if (!uri) {
    memoria = await require("mongodb-memory-server").MongoMemoryServer.create();
    uri = memoria.getUri();
  }
  await mongoose.connect(uri, { dbName: `pruebas_${Date.now()}` });
  servidor = await new Promise((listo) => {
    const s = app.listen(0, () => listo(s));
  });
  base = `http://localhost:${servidor.address().port}/api`;
  admin = await crear("admin", "admin");
  camila = await crear("camila", "funcionario");
  diego = await crear("diego", "funcionario");
  ana = await crear("ana", "usuario");
  beto = await crear("beto", "usuario");
  ticket = await estado(201, "POST", "/tickets", ana, {
    titulo: "Sin red", categoria: "Redes", subcategoria: "WiFi", descripcion: "No conecta", estado: "cerrado",
  });
  await estado(200, "PUT", `/tickets/${ticket._id}/asignar`, admin, { usuarioAsignado: camila.id });
});

after(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
  servidor.close();
  await memoria?.stop();
});

test("sin sesión no se entra a ninguna ruta", async () => {
  const rutas = ["/users", "/users/profile", "/tickets", "/tickets/mis-tickets", "/events", "/peticiones", "/chatbot", "/notificaciones", "/inventada"];
  for (const ruta of rutas) await estado(401, "GET", ruta);
  await estado(401, "POST", "/events", null, { titulo: "x", fecha: "2030-01-01", hora: "10:00" });
  await estado(401, "GET", "/tickets", { token: "falso" });
});

test("un ticket solo lo ven el admin, su creador y el funcionario asignado", async () => {
  assert.equal(ticket.estado, "abierto");
  for (const quien of [admin, ana, camila]) await estado(200, "GET", `/tickets/${ticket._id}`, quien);
  for (const quien of [beto, diego]) {
    await estado(403, "GET", `/tickets/${ticket._id}`, quien);
    await estado(403, "GET", `/tickets/${ticket._id}/mensajes`, quien);
    await estado(403, "POST", `/tickets/${ticket._id}/mensajes`, quien, { mensaje: "hola" });
    await estado(403, "PUT", `/tickets/${ticket._id}/cerrar`, quien);
  }
  await estado(404, "GET", "/tickets/no-existe", admin);
});

test("los mensajes no exponen datos personales y se bloquean al cerrar", async () => {
  const mensajes = await estado(201, "POST", `/tickets/${ticket._id}/mensajes`, ana, { mensaje: "¿Alguna novedad?" });
  assert.equal(mensajes.at(-1).usuario.nombre, "ana");
  assert.equal(mensajes.at(-1).usuario.cedula, undefined);
  await estado(403, "PUT", `/tickets/${ticket._id}/estado`, ana, { estado: "en proceso" });
  await estado(200, "PUT", `/tickets/${ticket._id}/estado`, camila, { estado: "en proceso" });
  await estado(200, "PUT", `/tickets/${ticket._id}/cerrar`, camila);
  await estado(409, "POST", `/tickets/${ticket._id}/mensajes`, ana, { mensaje: "otra cosa" });
  await estado(200, "PUT", `/tickets/${ticket._id}/reabrir`, camila);
});

test("las acciones de un rol avisan a los demás", async () => {
  const avisos = async (quien) => (await estado(200, "GET", "/notificaciones", quien)).map((n) => n.mensaje).join("|");
  assert.match(await avisos(admin), /ana creó el ticket/);
  assert.match(await avisos(camila), /Te asignaron el ticket/);
  assert.match(await avisos(ana), /camila atenderá tu ticket/);
  assert.equal(await avisos(beto), "");
});

test("solo el admin gestiona usuarios y nunca se envía el hash", async () => {
  for (const quien of [ana, camila]) {
    await estado(403, "GET", "/users", quien);
    await estado(403, "DELETE", `/users/${beto.id}`, quien);
  }
  await estado(403, "PUT", `/users/${admin.id}`, camila, { fotoPerfil: "x" });
  const { user } = await estado(201, "POST", "/users", admin, { nombre: "Eva", email: "eva@ejemplo.cl", password: "clave-segura", rol: "usuario" });
  assert.equal(user.passwordHash, undefined);
  const editada = await estado(200, "PUT", `/users/${user._id}`, admin, { nombre: "Eva María", telefono: "123", password: "" });
  assert.equal(editada.nombre, "Eva María");
  assert.equal(editada.passwordHash, undefined);
  await estado(400, "DELETE", `/users/${admin.id}`, admin);
  await estado(200, "DELETE", `/users/${user._id}`, admin);
});

test("las peticiones quedan a nombre de quien las envía", async () => {
  const foto = "data:image/png;base64,AAAA";
  const peticion = await estado(201, "POST", "/peticiones", beto, { usuario: ana.id, detalle: "Foto", nuevaFoto: foto });
  assert.equal(peticion.usuario, beto.id);
  await estado(403, "PUT", `/peticiones/${peticion._id}/aprobar`, beto);
  await estado(200, "PUT", `/peticiones/${peticion._id}/aprobar`, camila);
  await estado(409, "PUT", `/peticiones/${peticion._id}/rechazar`, camila);
  assert.equal((await estado(200, "GET", "/users/profile", beto)).fotoPerfil, foto);
});

test("los eventos los administra el equipo de soporte", async () => {
  const datos = { titulo: "Mantención", fecha: "2030-01-01", hora: "10:00", creadoPor: "otro" };
  await estado(403, "POST", "/events", ana, datos);
  const evento = await estado(201, "POST", "/events", camila, datos);
  assert.equal(evento.creadoPor, camila.email);
  await estado(403, "DELETE", `/events/${evento._id}`, diego);
  await estado(200, "GET", "/events", ana);
  await estado(200, "DELETE", `/events/${evento._id}`, admin);
});

test("cambiar la contraseña requiere aprobación y no revela qué correos existen", async () => {
  const pedido = (email) => ({ email, nuevaContraseña: "otra-clave-1" });
  const real = await estado(201, "PUT", "/users/reset-password", null, pedido(diego.email));
  const falso = await estado(201, "PUT", "/users/reset-password", null, pedido("nadie@ejemplo.cl"));
  assert.deepEqual(real, falso);
  assert.equal((await entrar(diego.email, "otra-clave-1")).status, 401);
  const peticion = (await estado(200, "GET", "/peticiones", admin)).find((p) => p.usuario.nombre === "diego");
  assert.equal(peticion.nuevaContraseña, undefined);
  await estado(403, "PUT", `/peticiones/${peticion._id}/aprobar`, camila);
  await estado(200, "PUT", `/peticiones/${peticion._id}/aprobar`, admin);
  await estado(401, "GET", "/tickets", diego);
  assert.equal((await entrar(diego.email, "otra-clave-1")).status, 200);
});

test("al cerrar sesión el token deja de servir", async () => {
  await estado(200, "POST", "/auth/logout", beto);
  await estado(401, "GET", "/users/profile", beto);
});

test("se limitan los intentos de inicio de sesión", async () => {
  const intentos = [];
  for (let i = 0; i < 12; i++) intentos.push((await entrar(admin.email, "incorrecta")).status);
  assert.equal(intentos.at(-1), 429);
});
