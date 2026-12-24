// Cliente HTTP único: agrega el token, maneja la sesión vencida y desvía la demo al servidor simulado.

import axios from "axios";
import { enDemo } from "../demo/modo";
import { adaptadorDemo } from "../demo/servidor";
import { borrarSesion, leerSesion } from "./sesion";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
});

api.interceptors.request.use((config) => {
  // En la demo ninguna petición sale del navegador
  if (enDemo()) {
    config.adapter = adaptadorDemo;
    return config;
  }
  const { token } = leerSesion();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Sesión vencida o cerrada en otro lugar: se vuelve al inicio
    if (error.response?.status === 401 && leerSesion().token && !error.config.url.startsWith("/auth/")) {
      borrarSesion();
      window.location.assign("/");
    }
    return Promise.reject(error);
  }
);

export const mensajeDeError = (error, alternativa) => error.response?.data?.message || alternativa;

export default api;
