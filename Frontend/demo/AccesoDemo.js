// Botones de la pantalla de inicio para probar el sistema con cada rol, sin credenciales.

import React from "react";
import useDemo from "./useDemo";
import "./demo.css";

const ROLES = [
  { rol: "admin", nombre: "Administrador", icono: "/Icono Admin.png", texto: "Asigna tickets, gestiona usuarios y ve las métricas" },
  { rol: "funcionario", nombre: "Funcionario", icono: "/Icono Funcionario.png", texto: "Atiende los tickets asignados y revisa peticiones" },
  { rol: "usuario", nombre: "Usuario", icono: "/Icono User.png", texto: "Crea tickets y habla con el asistente virtual" },
];

const AccesoDemo = () => {
  const { entrar } = useDemo();
  return (
  <section className="demo-acceso" aria-labelledby="demo-titulo">
    <h2 id="demo-titulo">Probar la demo</h2>
    <p>Elige un rol. Los datos son ficticios y no necesitas una cuenta.</p>
    {ROLES.map(({ rol, nombre, icono, texto }) => (
      <button key={rol} type="button" className="demo-rol" onClick={() => entrar(rol)}>
        <img src={icono} alt="" />
        <span>
          <strong>{nombre}</strong>
          <small>{texto}</small>
        </span>
      </button>
    ))}
  </section>
  );
};

export default AccesoDemo;
