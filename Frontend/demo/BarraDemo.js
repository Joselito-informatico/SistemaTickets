// Aviso permanente de la demo, con el cambio de rol a mano.

import React from "react";
import useDemo from "./useDemo";
import "./demo.css";

const ROLES = { admin: "Administrador", funcionario: "Funcionario", usuario: "Usuario" };

const BarraDemo = ({ rol }) => {
  const { entrar, abrir, reiniciar, salir } = useDemo();
  return (
  <div className="demo-barra" role="region" aria-label="Demo">
    <p>
      <strong>Demo.</strong> Datos ficticios. Abre otro rol en una pestaña y verás los cambios al instante en ambas.
    </p>
    <div className="demo-acciones">
      <label>
        Ver como
        <select value={rol} onChange={(e) => entrar(e.target.value)}>
          {Object.entries(ROLES).map(([valor, nombre]) => (
            <option key={valor} value={valor}>{nombre}</option>
          ))}
        </select>
      </label>
      {Object.keys(ROLES).filter((r) => r !== rol).map((r) => (
        <button key={r} type="button" onClick={() => abrir(r)}>
          Abrir {ROLES[r]} <i className="fas fa-external-link-alt" aria-hidden="true"></i>
        </button>
      ))}
      <button type="button" onClick={() => reiniciar(rol)}>Reiniciar datos</button>
      <button type="button" onClick={salir}>Salir</button>
    </div>
  </div>
  );
};

export default BarraDemo;
