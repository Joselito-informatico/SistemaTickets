import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CUENTAS } from "./datos";
import { reiniciarDatos, responder } from "./servidor";

const pedir = (rol, metodo, ruta, cuerpo) => responder({ metodo, ruta, cuerpo, usuarioId: CUENTAS[rol] });

describe("servidor de la demo", () => {
  beforeEach(reiniciarDatos);
  afterEach(() => vi.restoreAllMocks());

  it("completa el recorrido de un ticket entre los tres roles", () => {
    const { data: nuevo } = pedir("usuario", "POST", "/tickets", {
      titulo: "Prueba", categoria: "Redes", subcategoria: "WiFi", descripcion: "No conecta",
    });
    pedir("admin", "PUT", `/tickets/${nuevo._id}/asignar`, { usuarioAsignado: CUENTAS.funcionario });
    pedir("funcionario", "POST", `/tickets/${nuevo._id}/mensajes`, { mensaje: "Voy en camino" });
    const { data: mensajes } = pedir("usuario", "GET", `/tickets/${nuevo._id}/mensajes`);
    expect(mensajes[0]).toMatchObject({ mensaje: "Voy en camino", usuario: { rol: "funcionario" } });

    pedir("usuario", "PUT", `/tickets/${nuevo._id}/estado`, { estado: "cerrado" });
    expect(() => pedir("usuario", "POST", `/tickets/${nuevo._id}/mensajes`, { mensaje: "x" })).toThrow("cerrado");
  });

  it("cada rol ve solo sus tickets", () => {
    const ids = (rol, ruta) => pedir(rol, "GET", ruta).data;
    expect(ids("admin", "/tickets")).toHaveLength(12);
    expect(ids("usuario", "/tickets/mis-tickets").every((t) => t.creadoPor._id === CUENTAS.usuario)).toBe(true);
    expect(ids("funcionario", "/tickets/mis-tickets").every((t) => t.asignadoA._id === CUENTAS.funcionario)).toBe(true);
  });

  it("avisa a los demás roles de lo que hace cada uno", () => {
    const avisos = (rol) => pedir(rol, "GET", "/notificaciones").data.filter((n) => !n.leida).map((n) => n.mensaje);
    pedir("usuario", "POST", "/tickets/TK-0011/ayuda");
    expect(avisos("admin")[0]).toContain("necesita ayuda con «No me conecto al WiFi»");
    pedir("admin", "PUT", "/tickets/TK-0011/asignar", { usuarioAsignado: CUENTAS.funcionario });
    expect(avisos("funcionario")[0]).toContain("Te asignaron");
    expect(avisos("usuario")[0]).toContain("atenderá tu ticket");
    pedir("usuario", "PUT", "/notificaciones/leidas");
    expect(avisos("usuario")).toHaveLength(0);
    expect(avisos("funcionario").length).toBeGreaterThan(0);
  });

  it("se recupera si los datos guardados están dañados o el almacenamiento está bloqueado", () => {
    for (const dañado of ["{roto", "null", '{"tickets":[]}']) {
      localStorage.setItem("demo-datos", dañado);
      expect(pedir("admin", "GET", "/tickets").data).toHaveLength(12);
    }
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("lleno", "QuotaExceededError");
    });
    pedir("admin", "DELETE", "/events/e-1");
    expect(pedir("admin", "GET", "/events").data).toHaveLength(1);
  });

  it("respeta los permisos", () => {
    expect(() => pedir("usuario", "GET", "/tickets/TK-0001")).toThrow("permiso");
    expect(() => pedir("usuario", "GET", "/users")).toThrow("denegado");
    expect(() => pedir("funcionario", "DELETE", "/users/u-matias")).toThrow("denegado");
    expect(() => pedir("usuario", "GET", "/peticiones")).toThrow("denegado");
    expect(() => pedir("usuario", "POST", "/events", { titulo: "x", fecha: "2030-01-01", hora: "10:00" })).toThrow("denegado");
  });

  it("gestiona usuarios sin guardar contraseñas y protege las cuentas de la demo", () => {
    const { data } = pedir("admin", "POST", "/users", { nombre: "Ana", email: "ana@ejemplo.cl", password: "clave-de-prueba", rol: "usuario" });
    expect(data.user).not.toHaveProperty("password");
    pedir("admin", "PUT", `/users/${data.user._id}`, { nombre: "Ana María" });
    expect(pedir("admin", "GET", "/users").data.at(-1).nombre).toBe("Ana María");
    pedir("admin", "DELETE", `/users/${data.user._id}`);
    expect(pedir("admin", "GET", "/users").data).toHaveLength(6);
    expect(() => pedir("admin", "DELETE", `/users/${CUENTAS.usuario}`)).toThrow("no se puede eliminar");
  });
});
