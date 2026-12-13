"use client";

import { useState } from "react";
import { ErrorFeedback, FieldError } from "./form-errors";

export type RolUsuario = "consultor" | "candidato";
export type TipoDocumentoCandidato = "DNI" | "LE" | "LC" | "PP";

interface LoginProps {
  onLogin: (
    usuario: string,
    password: string,
    rol: RolUsuario,
    tipoDocumento: TipoDocumentoCandidato
  ) => Promise<void>;
}

export default function LoginCDU001({ onLogin }: LoginProps) {
  const [rol, setRol] = useState<RolUsuario>("consultor");
  const [tipoDocumento, setTipoDocumento] =
    useState<TipoDocumentoCandidato>("DNI");
  const [usuario, setUsuario] = useState("");
  const [password, setPassword] = useState("");
  const [errores, setErrores] = useState({
    tipoDocumento: "",
    usuario: "",
    password: "",
    general: "",
  });
  const erroresVisibles = Object.values(errores).filter(Boolean);

  function cambiarRol(nuevoRol: RolUsuario) {
    setRol(nuevoRol);
    setTipoDocumento("DNI");
    setUsuario("");
    setPassword("");
    setErrores({ tipoDocumento: "", usuario: "", password: "", general: "" });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    const usuarioLimpio = usuario.trim();
    const documentoValido = /^[0-9A-Za-z]{6,15}$/.test(usuarioLimpio);
    if (
      !usuarioLimpio ||
      !password.trim() ||
      (rol === "candidato" && !documentoValido)
    ) {
      setErrores({
        tipoDocumento: "",
        usuario: !usuarioLimpio
          ? rol === "consultor"
            ? "Completá el usuario."
            : "Completá el número de documento."
          : rol === "candidato" && !documentoValido
            ? "El documento debe contener entre 6 y 15 caracteres alfanuméricos, sin puntos ni guiones."
            : "",
        password: password.trim()
          ? ""
          : rol === "consultor"
            ? "Completá la contraseña."
            : "Completá la clave.",
        general: "",
      });
      return;
    }

    setErrores({ tipoDocumento: "", usuario: "", password: "", general: "" });
    try {
      await onLogin(usuarioLimpio, password, rol, tipoDocumento);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "No se pudo iniciar sesión. Intentá nuevamente.";
      const errorTipoDocumento = /tipo.?documento/i.test(message);
      const errorDocumento =
        !errorTipoDocumento && /documento|dni/i.test(message);
      setErrores({
        tipoDocumento: errorTipoDocumento ? message : "",
        usuario: errorDocumento ? message : "",
        password: "",
        general: errorTipoDocumento || errorDocumento ? "" : message,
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
          {rol === "candidato" && (
            <div className="mb-3">
              <label className="form-label" htmlFor="tipo-documento">
                Tipo de documento
              </label>
              <select
                id="tipo-documento"
                className="form-select"
                value={tipoDocumento}
                onChange={(e) => {
                  const tipoSeleccionado = e.target.value;
                  if (
                    tipoSeleccionado === "DNI" ||
                    tipoSeleccionado === "LE" ||
                    tipoSeleccionado === "LC" ||
                    tipoSeleccionado === "PP"
                  ) {
                    setTipoDocumento(tipoSeleccionado);
                  }
                  setErrores((actuales) => ({
                    ...actuales,
                    tipoDocumento: "",
                    general: "",
                  }));
                }}
              >
                <option value="DNI">DNI</option>
                <option value="LE">LE</option>
                <option value="LC">LC</option>
                <option value="PP">PP</option>
              </select>
              <FieldError
                messages={
                  errores.tipoDocumento ? [errores.tipoDocumento] : []
                }
              />
            </div>
          )}

          <div className="mb-3">
            <label className="form-label" htmlFor="usuario">
              {rol === "consultor" ? "Usuario" : "Número de documento"}
            </label>
            <input
              id="usuario"
              type="text"
              className="form-control"
              inputMode={
                rol === "candidato" && tipoDocumento !== "PP"
                  ? "numeric"
                  : undefined
              }
              value={usuario}
              onChange={(e) => {
                setUsuario(e.target.value);
                setErrores((actuales) => ({
                  ...actuales,
                  usuario: "",
                  general: "",
                }));
              }}
              placeholder={
                rol === "consultor"
                  ? "Ingresá tu usuario"
                  : "Ingresá tu número de documento"
              }
            />
            <FieldError messages={errores.usuario ? [errores.usuario] : []} />
          </div>

          <div className="mb-3">
            <label className="form-label" htmlFor="password">
              {rol === "consultor" ? "Contraseña" : "Clave del cuestionario"}
            </label>
            <input
              id="password"
              type="password"
              className="form-control"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setErrores((actuales) => ({
                  ...actuales,
                  password: "",
                  general: "",
                }));
              }}
              placeholder="••••••••"
            />
            <FieldError messages={errores.password ? [errores.password] : []} />
          </div>

          {errores.general && (
            <p
              className="mb-3 rounded border border-danger bg-danger-subtle p-2 text-danger"
              role="alert"
            >
              {errores.general}
            </p>
          )}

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