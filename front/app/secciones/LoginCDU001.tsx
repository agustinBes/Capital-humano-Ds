"use client";

import { useState } from "react";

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
  const [error, setError] = useState("");

  function cambiarRol(nuevoRol: RolUsuario) {
    setRol(nuevoRol);
    setUsuario("");
    setPassword("");
    setError("");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (!usuario.trim() || !password.trim()) {
      setError(
        rol === "consultor"
          ? "Completá usuario y contraseña."
          : "Completá número de documento y clave."
      );
      return;
    }

    setError("");
    try {
      await onLogin(usuario.trim(), password, rol);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "No se pudo iniciar sesión. Intentá nuevamente."
      );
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

        {error && <div className="alert alert-danger py-2">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label">
              {rol === "consultor" ? "Usuario" : "Número de documento"}
            </label>
            <input
              type="text"
              className="form-control"
              value={usuario}
              onChange={(e) => setUsuario(e.target.value)}
              placeholder={
                rol === "consultor" ? "Ingresá tu usuario" : "Ej: 30111222"
              }
            />
          </div>

          <div className="mb-3">
            <label className="form-label">
              {rol === "consultor" ? "Contraseña" : "Clave del cuestionario"}
            </label>
            <input
              type="password"
              className="form-control"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
          </div>

          <button type="submit" className="btn btn-primary w-100">
            {rol === "consultor" ? "Ingresar como Consultor" : "Comenzar Cuestionario"}
          </button>
        </form>
      </div>
    </div>
  );
}