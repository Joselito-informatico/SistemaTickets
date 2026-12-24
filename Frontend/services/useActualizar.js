// Vuelve a pedir los datos cuando cambian. En la demo reacciona al instante a lo que otro rol
// hace en otra pestaña; en el sistema real consulta cada cierto tiempo.

import { useEffect, useRef } from "react";
import { enDemo } from "../demo/modo";
import { alCambiarDatos } from "../demo/servidor";

const useActualizar = (pedir, segundos = 30) => {
  const actual = useRef(pedir);
  actual.current = pedir;

  useEffect(() => {
    if (enDemo()) return alCambiarDatos(() => actual.current());
    const intervalo = setInterval(() => actual.current(), segundos * 1000);
    return () => clearInterval(intervalo);
  }, [segundos]);
};

export default useActualizar;
