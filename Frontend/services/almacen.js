// Acceso seguro al almacenamiento del navegador. Si está bloqueado o lleno se usa la memoria, para que la aplicación siga funcionando sin errores.

const seguro = (nombre) => {
  const memoria = new Map();
  const intentar = (accion, alternativa) => {
    try {
      return accion(window[nombre]);
    } catch {
      return alternativa();
    }
  };
  return {
    // Lo que no se pudo guardar queda en memoria y es lo más reciente
    leer: (clave) => memoria.get(clave) ?? intentar((a) => a.getItem(clave), () => null),
    guardar: (clave, valor) =>
      intentar(
        (a) => {
          a.setItem(clave, valor);
          memoria.delete(clave);
        },
        () => memoria.set(clave, valor)
      ),
    borrar: (clave) => {
      memoria.delete(clave);
      intentar((a) => a.removeItem(clave), () => {});
    },
  };
};

export const local = seguro("localStorage");
export const pestana = seguro("sessionStorage");
