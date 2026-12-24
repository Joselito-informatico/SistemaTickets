// Contexto con la sesión del usuario para toda la aplicación.

import React, { createContext, useState } from "react";
import { borrarSesion, guardarSesion, leerSesion } from "../services/sesion";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  // El número de sesión cambia en cada entrada, para que las pantallas partan de cero
  const [auth, setAuth] = useState(() => ({ ...leerSesion(), numero: 0 }));
  const actualizar = () => setAuth((anterior) => ({ ...leerSesion(), numero: anterior.numero + 1 }));

  const login = (data) => {
    guardarSesion(data);
    actualizar();
  };

  // Al salir de la demo se vuelve a la sesión real, si había una abierta
  const logout = (despues) => {
    borrarSesion();
    despues?.();
    actualizar();
  };

  return <AuthContext.Provider value={{ auth, login, logout }}>{children}</AuthContext.Provider>;
};
