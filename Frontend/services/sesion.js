// Sesión del usuario. La real se comparte entre pestañas; la de la demo pertenece a cada
// pestaña, así se puede tener un rol distinto en cada una sin tocar una sesión real.

import { local, pestana } from "./almacen";
import { enDemo } from "../demo/modo";

const CAMPOS = ["token", "role", "email", "userId", "nombre"];
const almacen = () => (enDemo() ? pestana : local);

export const leerSesion = () => Object.fromEntries(CAMPOS.map((campo) => [campo, almacen().leer(campo)]));

export const guardarSesion = ({ token, usuario }) => {
  const datos = { token, role: usuario.rol, email: usuario.email, userId: usuario.id || usuario._id, nombre: usuario.nombre };
  CAMPOS.forEach((campo) => almacen().guardar(campo, datos[campo]));
};

export const borrarSesion = () => CAMPOS.forEach((campo) => almacen().borrar(campo));
