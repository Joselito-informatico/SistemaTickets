// Entrar, cambiar de rol, reiniciar y salir de la demo.

import { useContext } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import { activarDemo, desactivarDemo } from "./modo";
import { reiniciarDatos, usuarioDemo } from "./servidor";

const useDemo = () => {
  const { login, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const entrar = (rol) => {
    activarDemo();
    login({ token: "demo", usuario: usuarioDemo(rol) });
    navigate("/dashboard", { replace: true });
  };

  return {
    entrar,
    // La pestaña nueva parte con su propio rol y comparte los mismos datos
    abrir: (rol) => window.open(`/demo/${rol}`, "_blank", "noopener"),
    reiniciar: (rol) => {
      reiniciarDatos();
      entrar(rol);
    },
    salir: () => {
      logout(desactivarDemo);
      navigate("/", { replace: true });
    },
  };
};

export default useDemo;
