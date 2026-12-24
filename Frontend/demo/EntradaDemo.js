// Enlace directo a la demo con un rol: /demo/admin, /demo/funcionario o /demo/usuario.

import { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { CUENTAS } from "./datos";
import useDemo from "./useDemo";

const EntradaDemo = () => {
  const { rol } = useParams();
  const navigate = useNavigate();
  const { entrar } = useDemo();

  useEffect(() => {
    if (Object.hasOwn(CUENTAS, rol)) entrar(rol);
    else navigate("/", { replace: true });
  }, [rol]);

  return null;
};

export default EntradaDemo;
