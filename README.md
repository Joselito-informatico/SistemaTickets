# Sistema de Gestión de Tickets

Plataforma web de gestión de incidencias técnicas, desarrollada durante mi práctica profesional en TI-Impulso (febrero – abril de 2025). Los usuarios crean tickets y reciben ayuda de un asistente virtual; los funcionarios atienden los casos asignados y los administradores supervisan la operación.

**Stack:** React · Node.js · Express · MongoDB (MERN)

## Demo

La pantalla de inicio permite probar el sistema como **administrador**, **funcionario** o **usuario**, sin cuenta ni contraseña. Los roles están conectados entre sí: al abrir uno en cada pestaña, lo que hace uno aparece al instante en los demás. Por ejemplo, el usuario crea un ticket, el administrador recibe el aviso y lo asigna, y el funcionario responde.

También hay enlaces directos: `/demo/admin`, `/demo/funcionario` y `/demo/usuario`.

La demo corre completa en el navegador con datos ficticios (`Frontend/demo/`). No se conecta al backend ni a la base de datos: los cambios se guardan en `localStorage`, solo en el navegador de quien la usa.

Para verla en local:

```bash
cd Frontend
npm install
npm run dev
```

Para publicarla basta con desplegar la carpeta `Frontend` (en Vercel, *Root Directory* = `Frontend`) sin definir `VITE_API_URL`. En ese caso solo se muestra la demo y se oculta el inicio de sesión.

## Funcionalidades

- **Gestión de tickets:** creación por categoría y subcategoría, asignación a funcionarios, conversación dentro del ticket, cierre y reapertura.
- **Asistente virtual (chatbot):** sugiere soluciones para el problema informado (detalle más abajo).
- **Panel de métricas por rol:** gráficos de tickets por categoría, por estado y tendencia mensual, además de la distribución de usuarios para administradores.
- **Notificaciones:** avisos de tickets nuevos, asignaciones, mensajes, cambios de estado y peticiones.
- **Tres roles:** administrador, funcionario y usuario, con autenticación mediante JWT.
- **Gestión de usuarios, peticiones y calendario de eventos.**

## Cómo funciona el chatbot

El chatbot está integrado en el detalle del ticket y trabaja con **respuestas predefinidas**; no usa modelos de IA generativa.

1. El usuario abre su ticket y llama al asistente virtual.
2. El frontend consulta `GET /api/chatbot` con la categoría y la subcategoría del ticket.
3. El backend busca las respuestas en MongoDB y las devuelve en orden.
4. El asistente muestra las soluciones y pregunta si el problema se resolvió.
5. Si el usuario confirma, el ticket se cierra. Si no, se avisa al funcionario asignado o, si aún no hay uno, a los administradores.

El objetivo es resolver los problemas frecuentes en la primera interacción (FCR), sin intervención de un funcionario.

El endpoint también acepta el parámetro opcional `keyword`, que busca coincidencias con palabras clave sin distinguir tildes ni mayúsculas. La interfaz actual todavía no lo utiliza.

Las respuestas iniciales están en `Backend/data/respuestasChatbot.json` y se cargan con `npm run cargar-chatbot`.

## Seguridad

- Toda la API exige sesión. Las únicas rutas públicas son el inicio de sesión y la solicitud de cambio de contraseña.
- Un ticket solo lo pueden ver el administrador, quien lo creó y el funcionario asignado.
- Solo el administrador ve y gestiona usuarios. Las contraseñas se guardan con bcrypt y nunca se envían al cliente.
- Al cerrar sesión o cambiar la contraseña, los tokens anteriores dejan de servir.
- Los intentos de inicio de sesión y las solicitudes de contraseña están limitados.
- El frontend impide abrir pantallas sin el rol necesario, pero la validación que cuenta es la de la API.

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

Requisitos: Node.js 20.19 o superior y MongoDB (local o Atlas).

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

## Posibles mejoras

- Conectar la búsqueda por palabras clave del chatbot con la interfaz.
- Incorporar un modelo de IA para responder consultas en lenguaje natural.
- Medir la tasa de resolución en la primera interacción (FCR) en el panel.
- Adjuntar archivos en los tickets.
- Enviar las notificaciones también por correo.
- Agregar filtros y exportación a las estadísticas.

## Autor

**José Ignacio Le Blanc Aravena** · [Portafolio](https://jleblanc.vercel.app) · [LinkedIn](https://www.linkedin.com/in/j-leblanc-ing/) · [GitHub](https://github.com/Joselito-informatico)

## Licencia

[MIT](LICENSE).
