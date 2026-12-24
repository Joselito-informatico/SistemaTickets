// Indica si esta pestaña muestra la demo.

import { pestana } from "../services/almacen";

const CLAVE = "demo";

// Una compilación de producción sin API configurada solo puede mostrar la demo.
export const SOLO_DEMO = import.meta.env.PROD && !import.meta.env.VITE_API_URL;

export const enDemo = () => pestana.leer(CLAVE) === "1";
export const activarDemo = () => pestana.guardar(CLAVE, "1");
export const desactivarDemo = () => pestana.borrar(CLAVE);
