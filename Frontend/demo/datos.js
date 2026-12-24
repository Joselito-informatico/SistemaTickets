// Datos ficticios de la demo. Las fechas son relativas a hoy para que los gráficos nunca se vean viejos.

export const CUENTAS = {
  admin: "u-admin",
  funcionario: "u-camila",
  usuario: "u-valentina",
};

const persona = (n, _id, nombre, rol, extra = {}) => ({
  _id,
  nombre,
  email: `${nombre.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, ".")}@ejemplo.cl`,
  rol,
  isOnline: false,
  fotoPerfil: { admin: "/Icono Admin.png", funcionario: "/Icono Funcionario.png", usuario: "/Icono User.png" }[rol],
  cedula: `00.000.00${n}-0`,
  nacionalidad: "Chilena",
  sexo: "",
  fechaNacimiento: "",
  direccion: `Calle Ficticia ${n}00`,
  telefono: `+56 9 0000 000${n}`,
  ...extra,
});

const haceDias = (dias) => new Date(Date.now() - dias * 86400000).toISOString();
const enDias = (dias) => {
  const d = new Date(Date.now() + dias * 86400000);
  return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, "0"), String(d.getDate()).padStart(2, "0")].join("-");
};

const respuesta = (categoria, subcategoria, ...textos) => ({
  categoria,
  subcategoria,
  responses: textos.map((texto, i) => ({ orden: i + 1, respuesta: texto })),
});

export const crearDatos = () => {
  const usuarios = [
    persona(1, "u-admin", "Andrea Soto", "admin"),
    persona(2, "u-camila", "Camila Rojas", "funcionario"),
    persona(3, "u-diego", "Diego Fuentes", "funcionario"),
    persona(4, "u-valentina", "Valentina Pérez", "usuario"),
    persona(5, "u-matias", "Matías Herrera", "usuario"),
    persona(6, "u-josefa", "Josefa Muñoz", "usuario"),
  ];

  const ticket = (n, dias, titulo, categoria, subcategoria, descripcion, creadoPor, asignadoA, estado, mensajes = []) => ({
    _id: `TK-${String(n).padStart(4, "0")}`,
    titulo,
    categoria,
    subcategoria,
    descripcion,
    creadoPor,
    asignadoA,
    estado,
    fechaCreacion: haceDias(dias),
    mensajes: mensajes.map(([usuario, mensaje], i) => ({ usuario, mensaje, fecha: haceDias(dias - (i + 1) / 24) })),
  });

  // De la más antigua a la más nueva: el panel dibuja los meses en este orden.
  const tickets = [
    ticket(1, 125, "Monitor parpadea al encender", "Hardware", "Monitor", "La pantalla parpadea durante los primeros minutos.", "u-matias", "u-diego", "cerrado", [
      ["u-diego", "Cambiamos el cable de video. ¿Sigue parpadeando?"],
      ["u-matias", "Ya no, quedó bien. Gracias."],
    ]),
    ticket(2, 118, "Renovar licencia de Office", "Software", "Licencias", "Office avisa que la licencia está por vencer.", "u-valentina", "u-camila", "cerrado", [
      ["u-camila", "Licencia renovada. Cierra y vuelve a abrir Office."],
    ]),
    ticket(3, 92, "Sin conexión en sala de reuniones", "Redes", "Cableado", "El punto de red de la sala no entrega conexión.", "u-josefa", "u-camila", "cerrado", [
      ["u-camila", "El cable estaba dañado, ya se reemplazó."],
    ]),
    ticket(4, 80, "Impresora atasca el papel", "Hardware", "Impresora", "La impresora del segundo piso atasca el papel cada pocas hojas.", "u-valentina", "u-diego", "cerrado", [
      ["u-diego", "Se limpiaron los rodillos y funciona con normalidad."],
    ]),
    ticket(5, 61, "Equipo muy lento", "Hardware", "CPU", "El equipo tarda más de cinco minutos en iniciar.", "u-josefa", "u-camila", "cerrado"),
    ticket(6, 50, "Firewall bloquea el sistema contable", "Redes", "Firewall", "Desde la actualización no puedo entrar al sistema contable.", "u-matias", "u-camila", "cerrado", [
      ["u-camila", "Agregamos la excepción en el firewall. ¿Puedes probar?"],
      ["u-matias", "Funciona, gracias."],
    ]),
    ticket(7, 33, "Actualizar sistema operativo", "Software", "Sistema Operativo", "Mi equipo todavía tiene la versión anterior.", "u-valentina", "u-diego", "cerrado"),
    ticket(8, 27, "WiFi se corta en la tarde", "Redes", "WiFi", "La señal se corta todos los días después de las 15:00.", "u-josefa", "u-camila", "en proceso", [
      ["u-camila", "¿Te pasa solo en tu puesto o en todo el piso?"],
      ["u-josefa", "En todo el piso."],
    ]),
    ticket(9, 12, "Teclado con teclas pegadas", "Hardware", "Teclado", "Las teclas E y R quedan pegadas al escribir.", "u-valentina", "u-camila", "abierto", [
      ["u-camila", "Tenemos un teclado de reemplazo. ¿A qué hora puedo pasar?"],
      ["u-valentina", "Hoy después de las 16:00 me acomoda."],
    ]),
    ticket(10, 5, "Aplicación de ventas no abre", "Software", "Aplicaciones", "Al abrirla se cierra sola sin mostrar ningún mensaje.", "u-matias", "u-diego", "en proceso"),
    ticket(11, 2, "No me conecto al WiFi", "Redes", "WiFi", "El notebook ve la red, pero no logra conectarse.", "u-valentina", null, "abierto"),
    ticket(12, 1, "Monitor sin señal", "Hardware", "Monitor", "El segundo monitor dice «sin señal».", "u-josefa", null, "abierto"),
  ];

  const peticiones = [
    { _id: "p-1", usuario: "u-matias", detalle: "Resetear contraseña", estado: "pendiente" },
    { _id: "p-2", usuario: "u-josefa", detalle: "Cambio de foto de perfil", nuevaFoto: "/Icono Funcionario.png", estado: "pendiente" },
    { _id: "p-3", usuario: "u-valentina", detalle: "Resetear contraseña", estado: "aprobado" },
  ];

  const eventos = [
    { _id: "e-1", titulo: "Mantención de servidores", fecha: enDias(3), hora: "19:00", descripcion: "Los sistemas estarán fuera de línea una hora", creadoPor: "andrea.soto@ejemplo.cl" },
    { _id: "e-2", titulo: "Capacitación en seguridad", fecha: enDias(8), hora: "10:30", descripcion: "Sala de reuniones, segundo piso", creadoPor: "camila.rojas@ejemplo.cl" },
  ];

  const aviso = (n, usuario, dias, mensaje, enlace) => ({ _id: `n-0${n}`, usuario, mensaje, enlace, leida: false, fecha: haceDias(dias) });
  const notificaciones = [
    aviso(1, "u-camila", 12, "Te asignaron el ticket «Teclado con teclas pegadas»", "/adetalleticket/TK-0009"),
    aviso(2, "u-valentina", 11.9, "Camila Rojas escribió en «Teclado con teclas pegadas»", "/udetalleticket/TK-0009"),
    aviso(3, "u-camila", 11.8, "Valentina Pérez escribió en «Teclado con teclas pegadas»", "/adetalleticket/TK-0009"),
    aviso(4, "u-admin", 2, "Valentina Pérez creó el ticket «No me conecto al WiFi»", "/adetalleticket/TK-0011"),
    aviso(5, "u-admin", 1, "Josefa Muñoz creó el ticket «Monitor sin señal»", "/adetalleticket/TK-0012"),
  ];

  return { usuarios, tickets, peticiones, eventos, notificaciones, siguiente: 13 };
};

export const RESPUESTAS_CHATBOT = [
  respuesta("Hardware", "Teclado", "Desconecta el teclado, espera diez segundos y vuelve a conectarlo.", "Prueba el teclado en otro puerto USB."),
  respuesta("Hardware", "Monitor", "Revisa que el cable de video esté firme en ambos extremos.", "Presiona Windows + P y elige «Extender»."),
  respuesta("Hardware", "CPU", "Reinicia el equipo y cierra los programas que no uses.", "Revisa que quede espacio libre en el disco."),
  respuesta("Hardware", "Impresora", "Apaga la impresora, retira el papel atascado y enciéndela de nuevo.", "Cancela los documentos pendientes en la cola de impresión."),
  respuesta("Software", "Sistema Operativo", "Instala las actualizaciones pendientes y reinicia el equipo."),
  respuesta("Software", "Aplicaciones", "Cierra la aplicación por completo y vuelve a abrirla.", "Si sigue fallando, reinstálala desde el portal interno."),
  respuesta("Software", "Licencias", "Cierra sesión en el programa y vuelve a entrar con tu cuenta corporativa."),
  respuesta("Redes", "WiFi", "Apaga y enciende el WiFi del equipo.", "Olvida la red y vuelve a conectarte con tu clave."),
  respuesta("Redes", "Cableado", "Revisa que el cable de red esté firme y que la luz del puerto encienda."),
  respuesta("Redes", "Firewall", "Anota la dirección del sitio bloqueado para que un funcionario pueda habilitarlo."),
];
