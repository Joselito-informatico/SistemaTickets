// Servidor simulado de la demo. Responde las mismas rutas que el backend con datos ficticios
// guardados en el navegador: no usa la API, la base de datos ni credenciales.

import { AxiosError } from "axios";
import { local } from "../services/almacen";
import { leerSesion } from "../services/sesion";
import { CUENTAS, RESPUESTAS_CHATBOT, crearDatos } from "./datos";

const CLAVE_DATOS = "demo-datos";
const LISTAS = ["usuarios", "tickets", "peticiones", "eventos", "notificaciones"];

const guardar = (datos) => local.guardar(CLAVE_DATOS, JSON.stringify(datos));

const reiniciar = () => {
  const datos = crearDatos();
  guardar(datos);
  return datos;
};

// Si lo guardado está dañado o es de una versión anterior, se parte de cero en vez de fallar
const leer = () => {
  try {
    const datos = JSON.parse(local.leer(CLAVE_DATOS));
    if (LISTAS.every((lista) => Array.isArray(datos[lista]))) return datos;
  } catch {
    // Se reinicia abajo
  }
  return reiniciar();
};

// Avisa cuando otra pestaña de la demo cambia los datos
export const alCambiarDatos = (accion) => {
  const alCambiar = (e) => e.key === CLAVE_DATOS && accion();
  window.addEventListener("storage", alCambiar);
  return () => window.removeEventListener("storage", alCambiar);
};

export const reiniciarDatos = () => void reiniciar();
export const usuarioDemo = (rol) => leer().usuarios.find((u) => u._id === CUENTAS[rol]);

class ErrorDemo extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}
const exigir = (condicion, status, mensaje) => {
  if (!condicion) throw new ErrorDemo(status, mensaje);
};

const CAMPOS_USUARIO = [
  "nombre", "email", "rol", "fotoPerfil", "cedula", "nacionalidad", "sexo", "fechaNacimiento", "direccion", "telefono",
];
const elegirCampos = (datos) =>
  Object.fromEntries(CAMPOS_USUARIO.filter((c) => datos[c] !== undefined).map((c) => [c, datos[c]]));

export const responder = ({ metodo, ruta, params = {}, cuerpo = {}, usuarioId }) => {
  const db = leer();
  const yo = db.usuarios.find((u) => u._id === usuarioId);
  exigir(yo, 401, "Sesión no válida");

  const soloRoles = (...roles) => exigir(roles.includes(yo.rol), 403, "Acceso denegado");
  const persona = (id) => {
    const u = db.usuarios.find((x) => x._id === id);
    return u ? { _id: u._id, nombre: u.nombre, email: u.email, rol: u.rol } : null;
  };
  const verTicket = (t) => ({
    ...t,
    creadoPor: persona(t.creadoPor),
    asignadoA: persona(t.asignadoA),
    mensajes: t.mensajes.map(verMensaje),
  });
  const verMensaje = (m) => ({ ...m, usuario: persona(m.usuario) || { nombre: "Usuario eliminado", rol: "usuario" } });
  const puedeVer = (t) => yo.rol === "admin" || t.creadoPor === yo._id || t.asignadoA === yo._id;
  const nuevoId = (prefijo) => `${prefijo}-${db.siguiente++}`;
  const listo = (data, status = 200) => {
    if (metodo !== "GET") guardar(db);
    return { status, data };
  };

  // Avisos que conectan a los tres roles, igual que en el backend
  const notificar = (ids, mensaje, enlace) =>
    ids.filter(Boolean).forEach((usuario) =>
      db.notificaciones.push({ _id: nuevoId("n"), usuario, mensaje, enlace, leida: false, fecha: new Date().toISOString() })
    );
  const conRol = (...roles) => db.usuarios.filter((u) => roles.includes(u.rol)).map((u) => u._id);
  const enlaceCreador = (t) => `/udetalleticket/${t._id}`;
  const enlaceGestion = (t) => `/adetalleticket/${t._id}`;

  const [recurso, id, accion] = ruta.split("?")[0].split("/").filter(Boolean);
  const pedido = `${metodo} ${recurso}`;

  if (recurso === "auth" && id === "logout") return listo({ message: "Sesión cerrada" });

  if (recurso === "tickets") {
    if (!id && metodo === "GET") {
      const visibles = yo.rol === "funcionario" ? db.tickets.filter((t) => t.asignadoA === yo._id) : db.tickets.filter(puedeVer);
      return listo(visibles.map(verTicket));
    }
    if (id === "mis-tickets") {
      const campo = yo.rol === "funcionario" ? "asignadoA" : "creadoPor";
      return listo(db.tickets.filter((t) => t[campo] === yo._id).map(verTicket));
    }
    if (!id && metodo === "POST") {
      soloRoles("usuario");
      const { titulo, categoria, subcategoria, descripcion } = cuerpo;
      exigir(titulo && categoria && subcategoria && descripcion, 400, "Todos los campos son obligatorios");
      const nuevo = {
        _id: `TK-${String(db.siguiente++).padStart(4, "0")}`,
        titulo, categoria, subcategoria, descripcion,
        creadoPor: yo._id, asignadoA: null, estado: "abierto", fechaCreacion: new Date().toISOString(), mensajes: [],
      };
      db.tickets.push(nuevo);
      notificar(conRol("admin"), `${yo.nombre} creó el ticket «${titulo}»`, enlaceGestion(nuevo));
      return listo(verTicket(nuevo), 201);
    }

    const ticket = db.tickets.find((t) => t._id === id);
    exigir(ticket, 404, "Ticket no encontrado");
    exigir(puedeVer(ticket), 403, "No tienes permiso para acceder a este ticket");

    if (!accion && metodo === "GET") return listo(verTicket(ticket));
    if (accion === "mensajes" && metodo === "GET") return listo(ticket.mensajes.map(verMensaje));
    if (accion === "mensajes") {
      exigir(cuerpo.mensaje, 400, "El mensaje no puede estar vacío");
      exigir(ticket.estado !== "cerrado", 409, "El ticket está cerrado");
      ticket.mensajes.push({ usuario: yo._id, mensaje: cuerpo.mensaje, fecha: new Date().toISOString() });
      const texto = `${yo.nombre} escribió en «${ticket.titulo}»`;
      if (ticket.creadoPor !== yo._id) notificar([ticket.creadoPor], texto, enlaceCreador(ticket));
      if (ticket.asignadoA !== yo._id) notificar([ticket.asignadoA], texto, enlaceGestion(ticket));
      return listo(ticket.mensajes.map(verMensaje), 201);
    }
    if (accion === "asignar") {
      soloRoles("admin");
      exigir(persona(cuerpo.usuarioAsignado)?.rol === "funcionario", 400, "Debe seleccionar un funcionario");
      ticket.asignadoA = cuerpo.usuarioAsignado;
      notificar([ticket.asignadoA], `Te asignaron el ticket «${ticket.titulo}»`, enlaceGestion(ticket));
      notificar([ticket.creadoPor], `${persona(ticket.asignadoA).nombre} atenderá tu ticket «${ticket.titulo}»`, enlaceCreador(ticket));
      return listo({ message: "Ticket asignado correctamente" });
    }
    if (["cerrar", "reabrir", "estado"].includes(accion)) {
      const estado = { cerrar: "cerrado", reabrir: "abierto" }[accion] || cuerpo.estado;
      exigir(["abierto", "en proceso", "cerrado"].includes(estado), 400, "Estado inválido");
      // El creador solo puede cerrar el suyo; lo usa el asistente virtual.
      exigir(yo.rol !== "usuario" || estado === "cerrado", 403, "No tienes permiso para cambiar el estado");
      ticket.estado = estado;
      const texto = `El ticket «${ticket.titulo}» quedó ${estado}`;
      if (yo.rol !== "usuario") notificar([ticket.creadoPor], texto, enlaceCreador(ticket));
      if (ticket.asignadoA !== yo._id) notificar([ticket.asignadoA], texto, enlaceGestion(ticket));
      return listo({ message: "Estado actualizado", ticket: verTicket(ticket) });
    }
    if (accion === "ayuda") {
      soloRoles("usuario");
      const destino = ticket.asignadoA ? [ticket.asignadoA] : conRol("admin");
      notificar(destino, `${yo.nombre} necesita ayuda con «${ticket.titulo}»`, enlaceGestion(ticket));
      return listo({ message: "Se avisó al equipo de soporte" });
    }
  }

  if (recurso === "users") {
    if (id === "profile") return listo(yo);
    if (metodo === "GET") {
      soloRoles("admin");
      return listo(db.usuarios.filter((u) => !params.role || u.rol === params.role));
    }
    if (metodo === "POST") {
      soloRoles("admin");
      exigir(cuerpo.nombre && cuerpo.email && cuerpo.password && cuerpo.rol, 400, "Completa nombre, correo, contraseña y rol");
      exigir(cuerpo.password.length >= 8, 400, "La contraseña debe tener entre 8 y 72 caracteres");
      exigir(!db.usuarios.some((u) => u.email === cuerpo.email), 400, "El correo ya está en uso");
      // La contraseña no se guarda: en la demo no sirve para nada.
      const nuevo = { _id: nuevoId("u"), isOnline: false, ...elegirCampos(cuerpo) };
      db.usuarios.push(nuevo);
      return listo({ message: "Usuario creado correctamente", user: nuevo }, 201);
    }
    const usuario = db.usuarios.find((u) => u._id === id);
    exigir(usuario, 404, "Usuario no encontrado");
    const esCuentaDemo = Object.values(CUENTAS).includes(id);
    if (metodo === "PUT") {
      exigir(yo.rol === "admin" || id === yo._id, 403, "Acceso denegado");
      const cambios = yo.rol === "admin" ? elegirCampos(cuerpo) : { fotoPerfil: cuerpo.fotoPerfil };
      exigir(!esCuentaDemo || !cambios.rol || cambios.rol === usuario.rol, 409, "No se puede cambiar el rol de las cuentas de la demo");
      Object.assign(usuario, cambios);
      return listo(usuario);
    }
    if (metodo === "DELETE") {
      soloRoles("admin");
      exigir(!esCuentaDemo, 409, "Esta cuenta se usa en la demo y no se puede eliminar");
      db.usuarios = db.usuarios.filter((u) => u._id !== id);
      db.peticiones = db.peticiones.filter((p) => p.usuario !== id);
      db.notificaciones = db.notificaciones.filter((n) => n.usuario !== id);
      db.tickets.forEach((t) => {
        if (t.asignadoA === id) t.asignadoA = null;
      });
      return listo({ message: "Usuario eliminado correctamente" });
    }
  }

  if (recurso === "peticiones") {
    if (metodo === "GET") {
      soloRoles("admin", "funcionario");
      return listo(db.peticiones.map((p) => {
        const u = db.usuarios.find((x) => x._id === p.usuario);
        return { ...p, usuario: u && { ...persona(u._id), fotoPerfil: u.fotoPerfil } };
      }));
    }
    if (metodo === "POST") {
      const { detalle, nuevaFoto } = cuerpo;
      exigir(detalle && nuevaFoto, 400, "Todos los campos son obligatorios");
      const nueva = { _id: nuevoId("p"), usuario: yo._id, detalle, nuevaFoto, estado: "pendiente" };
      db.peticiones.push(nueva);
      notificar(conRol("admin", "funcionario"), `${yo.nombre} envió una petición: ${detalle}`, "/peticiones");
      return listo(nueva, 201);
    }
    soloRoles("admin", "funcionario");
    const peticion = db.peticiones.find((p) => p._id === id);
    exigir(peticion, 404, "Petición no encontrada");
    exigir(peticion.estado === "pendiente", 409, "La petición ya fue gestionada");
    if (accion === "aprobar" && peticion.nuevaFoto) {
      db.usuarios.find((u) => u._id === peticion.usuario).fotoPerfil = peticion.nuevaFoto;
    }
    peticion.estado = accion === "aprobar" ? "aprobado" : "rechazado";
    const resultado = accion === "aprobar" ? "aprobó" : "rechazó";
    notificar([peticion.usuario], `Se ${resultado} tu petición: ${peticion.detalle}`, "/profile");
    return listo({ message: "Petición gestionada" });
  }

  if (recurso === "notificaciones") {
    const mias = db.notificaciones.filter((n) => n.usuario === yo._id);
    if (metodo === "GET") return listo(mias.reverse().slice(0, 20));
    mias.forEach((n) => (n.leida = true));
    return listo({ message: "Notificaciones leídas" });
  }

  if (pedido === "GET events") return listo(db.eventos);
  if (recurso === "events") soloRoles("admin", "funcionario");
  if (pedido === "POST events") {
    const { titulo, fecha, hora, descripcion } = cuerpo;
    exigir(titulo && fecha && hora, 400, "Todos los campos obligatorios");
    const nuevo = { _id: nuevoId("e"), titulo, fecha, hora, descripcion, creadoPor: yo.email };
    db.eventos.push(nuevo);
    return listo(nuevo, 201);
  }
  if (pedido === "DELETE events") {
    const evento = db.eventos.find((e) => e._id === id);
    exigir(evento, 404, "Evento no encontrado");
    exigir(yo.rol === "admin" || evento.creadoPor === yo.email, 403, "Solo puedes eliminar los eventos que creaste");
    db.eventos = db.eventos.filter((e) => e._id !== id);
    return listo({ message: "Evento eliminado correctamente" });
  }

  if (pedido === "GET chatbot") {
    const datos = RESPUESTAS_CHATBOT.find((r) => r.categoria === params.categoria && r.subcategoria === params.subcategoria);
    return listo({ respuestas: datos ? datos.responses : [] });
  }

  throw new ErrorDemo(404, "Esta función no está disponible en la demo");
};

// Adaptador de Axios: reemplaza el envío por la red.
export const adaptadorDemo = async (config) => {
  const url = new URL(config.url, "http://demo");
  let resultado;
  try {
    resultado = responder({
      metodo: config.method.toUpperCase(),
      ruta: url.pathname,
      params: { ...Object.fromEntries(url.searchParams), ...config.params },
      cuerpo: config.data ? JSON.parse(config.data) : {},
      usuarioId: leerSesion().userId,
    });
  } catch (error) {
    if (!error.status) console.error("Error en la demo:", error);
    resultado = {
      status: error.status || 500,
      data: { message: error.status ? error.message : "Error en la demo. Prueba con «Reiniciar datos»." },
    };
  }
  const response = { ...resultado, statusText: "", headers: {}, config, request: null };
  if (resultado.status >= 400) {
    throw new AxiosError(resultado.data.message, AxiosError.ERR_BAD_REQUEST, config, null, response);
  }
  return response;
};
