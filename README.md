# Sistema de Gestión de Tickets

Plataforma web de gestión de incidencias técnicas, desarrollada durante mi práctica profesional en TI-Impulso (febrero – abril de 2025). Los usuarios crean tickets y reciben ayuda de un asistente virtual; los funcionarios atienden los casos asignados y los administradores supervisan la operación.

**Stack:** React · Node.js · Express · MongoDB (MERN)

## Funcionalidades

- **Gestión de tickets:** creación por categoría y subcategoría, asignación a funcionarios, conversación dentro del ticket, cierre y reapertura.
- **Asistente virtual (chatbot):** sugiere soluciones para el problema informado (detalle más abajo).
- **Panel de métricas por rol:** gráficos de tickets por categoría, por estado y tendencia mensual, además de la distribución de usuarios para administradores.
- **Tres roles:** administrador, funcionario y usuario, con autenticación mediante JWT.
- **Gestión de usuarios, peticiones y calendario de eventos.**

## Cómo funciona el chatbot

El chatbot está integrado en el detalle del ticket y trabaja con **respuestas predefinidas**; no usa modelos de IA generativa.

1. El usuario abre su ticket y llama al asistente virtual.
2. El frontend consulta `GET /api/chatbot` con la categoría y la subcategoría del ticket.
3. El backend busca las respuestas en MongoDB y las devuelve en orden.
4. El asistente muestra las soluciones y pregunta si el problema se resolvió.
5. Si el usuario confirma, el ticket se cierra. Si no, se le informa que un funcionario revisará el caso.

El objetivo es resolver los problemas frecuentes en la primera interacción (FCR), sin intervención de un funcionario.

El endpoint también acepta el parámetro opcional `keyword`, que busca coincidencias con palabras clave sin distinguir tildes ni mayúsculas. La interfaz actual todavía no lo utiliza.

Las respuestas se guardan en la colección del modelo `ChatbotResponse`. El repositorio no incluye datos de ejemplo, por lo que hay que cargarlas antes de usar el asistente:

```json
{
  "categoria": "Redes",
  "subcategoria": "Wi-Fi",
  "keywords": { "contraseña": "Verifica que la contraseña de la red sea correcta." },
  "defaultResponse": "Un funcionario revisará tu caso.",
  "responses": [
    { "orden": 1, "respuesta": "Reinicia el router y espera dos minutos." },
    { "orden": 2, "respuesta": "Olvida la red en tu equipo y vuelve a conectarte." }
  ]
}
```

## Estructura del proyecto

```text
SistemaTickets/
├── Backend/
│   ├── controllers/
│   ├── middlewares/
│   ├── models/
│   ├── routes/
│   ├── app.js
│   └── logger.js
├── Frontend/
│   ├── components/
│   ├── context/
│   ├── public/
│   ├── services/
│   ├── App.js
│   └── index.js
├── Documentación Técnica del Sistema de Tickets.pdf
└── Manual de usuario.pdf
```

## Configuración

> El repositorio contiene el código fuente, pero no los archivos `package.json`. Para ejecutarlo hay que crear ambos proyectos e instalar las dependencias que importa el código.

Requisitos: Node.js y MongoDB (local o Atlas).

**Backend** (`Backend/.env`):

```env
PORT=5000
MONGO_URI=tu_uri_de_mongodb
JWT_SECRET=tu_clave_secreta
```

**Frontend** (`.env`, proyecto de tipo Create React App):

```env
REACT_APP_API_URL=http://localhost:5000/api
```

## Documentación

- [Documentación técnica](Documentaci%C3%B3n%20T%C3%A9cnica%20del%20Sistema%20de%20Tickets.pdf)
- [Manual de usuario](Manual%20de%20usuario.pdf)

## Posibles mejoras

- Conectar la búsqueda por palabras clave del chatbot con la interfaz.
- Incorporar un modelo de IA para responder consultas en lenguaje natural.
- Medir la tasa de resolución en la primera interacción (FCR) en el panel.
- Adjuntar archivos en los tickets.
- Enviar notificaciones en tiempo real.
- Agregar filtros y exportación a las estadísticas.

## Autor

**José Ignacio Le Blanc Aravena** · [Portafolio](https://jleblanc.vercel.app) · [LinkedIn](https://www.linkedin.com/in/j-leblanc-ing/) · [GitHub](https://github.com/Joselito-informatico)

## Licencia

MIT.
