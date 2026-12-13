"use client";

import { useState } from "react";
import { ErrorFeedback, FieldError } from "./form-errors";

export type RolUsuario = "consultor" | "candidato";

interface LoginProps {
  onLogin: (
    usuario: string,
    password: string,
    rol: RolUsuario
  ) => Promise<void>;
}

export default function LoginCDU001({ onLogin }: LoginProps) {
  const [rol, setRol] = useState<RolUsuario>("consultor");
  const [usuario, setUsuario] = useState("");
  const [password, setPassword] = useState("");
  const [errores, setErrores] = useState({
    usuario: "",
    password: "",
  });
  const erroresVisibles = Object.values(errores).filter(Boolean);

  function cambiarRol(nuevoRol: RolUsuario) {
    setRol(nuevoRol);
    setUsuario("");
    setPassword("");
    setErrores({ usuario: "", password: "" });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    const usuarioLimpio = usuario.trim();
    if (
      !usuarioLimpio ||
      !password.trim() ||
      (rol === "candidato" && !/^\d{6,15}$/.test(usuarioLimpio))
    ) {
      setErrores({
        usuario: !usuarioLimpio
          ? rol === "consultor"
            ? "Completá el usuario."
            : "Completá el número de documento."
          : rol === "candidato" && !/^\d{6,15}$/.test(usuarioLimpio)
            ? "El DNI debe contener entre 6 y 15 números."
            : "",
        password: password.trim()
          ? ""
          : rol === "consultor"
            ? "Completá la contraseña."
            : "Completá la clave.",
      });
      return;
    }

    setErrores({ usuario: "", password: "" });
    try {
      await onLogin(usuarioLimpio, password, rol);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "No se pudo iniciar sesión. Intentá nuevamente.";
      const errorDocumento = /documento|dni|tipodocumento/i.test(message);
      setErrores({
        usuario: errorDocumento ? message : "",
        password: errorDocumento ? "" : message,
      });
    }
  }

  return (
    <div
      className="card bg-dark text-light border-secondary mx-auto"
      style={{ maxWidth: "400px" }}
    >
      <div className="card-body p-4">
        <h2 className="h4 mb-3 text-center">Inicio de Sesión</h2>

        <div className="btn-group w-100 mb-3" role="group">
          <button
            type="button"
            className={`btn ${
              rol === "consultor" ? "btn-primary" : "btn-outline-light"
            }`}
            onClick={() => cambiarRol("consultor")}
          >
            Consultor
          </button>
          <button
            type="button"
            className={`btn ${
              rol === "candidato" ? "btn-primary" : "btn-outline-light"
            }`}
            onClick={() => cambiarRol("candidato")}
          >
            Candidato
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="mb-3">
            <label className="form-label">
              {rol === "consultor" ? "Usuario" : "DNI"}
            </label>
            <input
              type="text"
              className="form-control"
              inputMode={rol === "candidato" ? "numeric" : undefined}
              value={usuario}
              onChange={(e) => {
                setUsuario(e.target.value);
                setErrores((actuales) => ({
                  ...actuales,
                  usuario: "",
                }));
              }}
              placeholder={
                rol === "consultor" ? "Ingresá tu usuario" : "Ingresá tu DNI"
              }
            />
            <FieldError messages={errores.usuario ? [errores.usuario] : []} />
          </div>

          <div className="mb-3">
            <label className="form-label">
              {rol === "consultor" ? "Contraseña" : "Clave del cuestionario"}
            </label>
            <input
              type="password"
              className="form-control"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setErrores((actuales) => ({
                  ...actuales,
                  password: "",
                }));
              }}
              placeholder="••••••••"
            />
            <FieldError messages={errores.password ? [errores.password] : []} />
          </div>

          <ErrorFeedback errors={erroresVisibles} />

          <button type="submit" className="btn btn-primary w-100">
            {rol === "consultor"
              ? "Ingresar como Consultor"
              : "Comenzar Cuestionario"}
          </button>
        </form>
      </div>
    </div>
  );
}