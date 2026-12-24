# Sistema de Gestión de Tickets

Plataforma web para gestionar incidencias técnicas. La desarrollé durante mi práctica profesional en TI-Impulso (febrero a abril de 2025) y en diciembre de 2026 le agregué la demo, las notificaciones y un control de acceso más estricto.

Los usuarios crean tickets y reciben ayuda de un asistente virtual, los funcionarios atienden los casos que tienen asignados y los administradores supervisan la operación.

**[Ver la demo](https://sistickets.vercel.app)**

**Stack:** React · Node.js · Express · MongoDB (MERN)

## Demo

En [sistickets.vercel.app](https://sistickets.vercel.app) puedes probar el sistema con cualquiera de los tres roles, sin cuenta ni contraseña. También puedes entrar directo como [administrador](https://sistickets.vercel.app/demo/admin), [funcionario](https://sistickets.vercel.app/demo/funcionario) o [usuario](https://sistickets.vercel.app/demo/usuario).

Los roles están conectados. Si abres cada uno en una pestaña del mismo navegador, lo que hace uno aparece al instante en los demás. Por ejemplo, el usuario crea un ticket, el administrador recibe el aviso y lo asigna, y el funcionario responde.

La demo usa datos ficticios (`Frontend/demo/`) y no se conecta al backend ni a la base de datos. Los cambios se guardan en el `localStorage` del navegador, así que cada persona ve solo los suyos.

Para verla en local:

```bash
cd Frontend
npm install
npm run dev
```

Para publicarla, despliega la carpeta `Frontend` (en Vercel, *Root Directory* = `Frontend`) sin definir `VITE_API_URL`. Así se oculta el inicio de sesión y solo queda la demo.

## Funcionalidades

- **Gestión de tickets:** creación por categoría y subcategoría, asignación a funcionarios, conversación dentro del ticket y estados abierto, en proceso y cerrado.
- **Asistente virtual (chatbot):** sugiere soluciones para el problema informado (detalle más abajo).
- **Panel de métricas por rol:** el administrador ve los tickets por categoría, la tendencia mensual y la distribución de usuarios. El funcionario ve sus tickets asignados por estado, categoría y mes. El usuario ve los suyos por estado.
- **Notificaciones:** avisos de tickets nuevos, asignaciones, mensajes, cambios de estado y peticiones.
- **Tres roles:** administrador, funcionario y usuario, con autenticación mediante JWT.
- **Usuarios, peticiones y calendario:** el administrador gestiona las cuentas y, junto con los funcionarios, las peticiones de cambio de foto o contraseña y los eventos del calendario.

## Cómo funciona el chatbot

El chatbot está integrado en el detalle del ticket y trabaja con **respuestas predefinidas**. No usa modelos de IA generativa.

1. El usuario abre su ticket y llama al asistente virtual.
2. El frontend consulta `GET /api/chatbot` con la categoría y la subcategoría del ticket.
3. El backend busca las respuestas en MongoDB y las devuelve en orden.
4. El asistente muestra las soluciones y pregunta si el problema se resolvió.
5. Si el usuario confirma, el ticket se cierra. Si no, se avisa al funcionario asignado o, si aún no hay uno, a los administradores.

El objetivo es resolver los problemas frecuentes en la primera interacción (FCR), sin intervención de un funcionario.

Las respuestas iniciales están en `Backend/data/respuestasChatbot.json` y se cargan con `npm run cargar-chatbot`.

El endpoint también acepta el parámetro opcional `keyword`, que busca palabras clave sin distinguir tildes ni mayúsculas. Todavía no se usa: la interfaz no lo envía y las respuestas iniciales no incluyen palabras clave.

## Seguridad

- Toda la API exige sesión. Las únicas rutas públicas son el inicio de sesión y la solicitud de cambio de contraseña.
- Un ticket solo lo pueden ver el administrador, quien lo creó y el funcionario asignado.
- Solo el administrador puede ver la lista de usuarios y crear, editar o eliminar cuentas. Las contraseñas se guardan con bcrypt y nunca se envían al cliente.
- Al cerrar sesión o cambiar la contraseña, los tokens anteriores dejan de servir.
- Hay un límite de intentos fallidos de inicio de sesión y de solicitudes de cambio de contraseña.
- El frontend impide abrir pantallas sin el rol necesario, y la API vuelve a validar los permisos en cada petición.

## Estructura del proyecto

```text
SistemaTickets/
├── Backend/
│   ├── controllers/
│   ├── data/
│   ├── middlewares/
│   ├── models/
│   ├── routes/
│   ├── scripts/
│   ├── services/
│   ├── tests/
│   ├── app.js
│   └── server.js
├── Frontend/
│   ├── components/
│   ├── context/
│   ├── demo/
│   ├── public/
│   ├── services/
│   ├── App.js
│   └── index.js
├── Documentación Técnica del Sistema de Tickets.pdf
└── Manual de usuario.pdf
```

## Configuración

Requisitos: Node.js 22 (desde la 22.22.2), 24 (desde la 24.15) o 26, y MongoDB, local o en Atlas.

**Backend:** copia `Backend/.env.example` como `Backend/.env`, completa `MONGO_URI` y `JWT_SECRET`, y ejecuta:

```bash
cd Backend
npm install
npm run crear-admin      # crea el primer administrador
npm run cargar-chatbot   # carga las respuestas del asistente
npm run dev
```

**Frontend:** crea `Frontend/.env` con la dirección de la API:

```env
VITE_API_URL=http://localhost:5000/api
```

```bash
cd Frontend
npm install
npm run dev              # http://localhost:3000
```

Al publicar, define `FRONTEND_URL` en el backend con la dirección del frontend.

## Pruebas

```bash
cd Backend && npm test    # permisos de la API, con una base temporal
cd Frontend && npm test   # demo
```

La primera vez, las pruebas del backend descargan MongoDB para usarlo en memoria. Para usar otra base, define `MONGO_URI_TEST`.

## Documentación

- [Documentación técnica](Documentaci%C3%B3n%20T%C3%A9cnica%20del%20Sistema%20de%20Tickets.pdf)
- [Manual de usuario](Manual%20de%20usuario.pdf)

Ambos documentos son de marzo de 2025 y describen la versión original. Los cambios posteriores, como la demo, las notificaciones y la configuración actual, están solo en este README.

## Posibles mejoras

- Agregar palabras clave a las respuestas del chatbot y conectar esa búsqueda con la interfaz.
- Incorporar un modelo de IA para responder consultas en lenguaje natural.
- Medir la tasa de resolución en la primera interacción (FCR) y mostrarla en el panel.
- Adjuntar archivos en los tickets.
- Enviar las notificaciones también por correo.
- Agregar filtros y exportación a las estadísticas.

## Autor

**José Ignacio Le Blanc Aravena** · [Portafolio](https://jleblanc.vercel.app) · [LinkedIn](https://www.linkedin.com/in/j-leblanc-ing/) · [GitHub](https://github.com/Joselito-informatico)

## Licencia

[MIT](LICENSE).
