"use client";

import { useState } from "react";
import type { Competencia } from "./DarDeAltaCompetenciaCDU013";
import {
  ErrorFeedback,
  FieldError,
  mapErrorsToFields,
} from "./form-errors";

export interface Factor {
  id: number;
  codigo: string;
  nombre: string;
  descripcion: string;
  competenciaId: number;
  nroOrden: number;
  estado: "Activo" | "Dado de baja";
}

interface DarDeAltaFactorProps {
  factores: Factor[];
  competencias: Competencia[];
  onActualizarFactores: (lista: Factor[]) => Promise<void>;
  onCerrar: (mensaje?: string) => void;
}

export default function DarDeAltaFactorCDU017({
  factores,
  competencias,
  onActualizarFactores,
  onCerrar,
}: DarDeAltaFactorProps) {
  const competenciasActivas = competencias.filter((c) => c.estado === "Activa");

  const [codigo, setCodigo] = useState("");
  const [nombre, setNombre] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [competenciaId, setCompetenciaId] = useState<string>("");
  const [nroOrden, setNroOrden] = useState<string>("");
  const [errores, setErrores] = useState<string[]>([]);
  const [creadoNombre, setCreadoNombre] = useState<string | null>(null);
  const { fields: erroresCampo, general: erroresGenerales } =
    mapErrorsToFields(errores, {
      codigo: ["codigo", "código"],
      nombre: ["nombre"],
      descripcion: ["descripcion", "descripción"],
      competencia: ["competencia"],
      orden: ["orden", "nro de orden", "numero de orden"],
    });

  const compIdNum = Number(competenciaId);
  const ordenesOcupados =
    competenciaId === ""
      ? []
      : factores
          .filter(
            (f) => f.estado === "Activo" && f.competenciaId === compIdNum
          )
          .map((f) => f.nroOrden)
          .sort((a, b) => a - b);

  const siguienteOrdenLibre = (() => {
    let n = 1;
    while (ordenesOcupados.includes(n)) n += 1;
    return n;
  })();

  const resetearCampos = () => {
    setCodigo("");
    setNombre("");
    setDescripcion("");
    setCompetenciaId("");
    setNroOrden("");
    setErrores([]);
  };

  const cambiarCompetencia = (nuevoId: string) => {
    setCompetenciaId(nuevoId);
    if (nuevoId === "") {
      setNroOrden("");
      return;
    }
    const idNum = Number(nuevoId);
    const usados = factores
      .filter((f) => f.estado === "Activo" && f.competenciaId === idNum)
      .map((f) => f.nroOrden);
    let libre = 1;
    while (usados.includes(libre)) libre += 1;
    setNroOrden(String(libre));
  };

  const confirmarAlta = async (e: React.FormEvent) => {
    e.preventDefault();
    const cod = codigo.trim().toUpperCase();
    const nom = nombre.trim().toUpperCase();
    const desc = descripcion.trim().toUpperCase();
    const ordenNum = Number(nroOrden);

    // 2.A: detallar TODAS las omisiones juntas
    const omisiones: string[] = [];
    if (!cod) omisiones.push("Falta completar Código.");
    if (!nom) omisiones.push("Falta completar Nombre.");
    if (!desc) omisiones.push("Falta completar Descripción.");
    if (competenciaId === "") omisiones.push("Falta seleccionar Competencia.");
    if (nroOrden === "") omisiones.push("Falta seleccionar Nro de orden.");

    if (omisiones.length > 0) {
      setErrores(omisiones);
      return;
    }

    // 2.B: código y/o nombre ya existe
    const codigoExiste = factores.some(
      (f) => f.codigo.trim().toUpperCase() === cod
    );
    const nombreExiste = factores.some(
      (f) => f.nombre.trim().toUpperCase() === nom
    );

    if (codigoExiste || nombreExiste) {
      const duplicados: string[] = [];
      if (codigoExiste) duplicados.push(`El código "${cod}" ya existe.`);
      if (nombreExiste) duplicados.push(`El nombre "${nom}" ya existe.`);
      setErrores(duplicados);
      return;
    }

    // 2.C: nro de orden ya existe para la competencia seleccionada
    const ordenExiste = factores.some(
      (f) =>
        f.estado === "Activo" &&
        f.competenciaId === compIdNum &&
        f.nroOrden === ordenNum
    );

    if (ordenExiste) {
      setErrores([
        `El nro de orden ${ordenNum} ya existe para la competencia seleccionada.`,
      ]);
      return;
    }

    const nuevo: Factor = {
      id: 0,
      codigo: cod,
      nombre: nom,
      descripcion: desc,
      competenciaId: compIdNum,
      nroOrden: ordenNum,
      estado: "Activo",
    };

    try {
      await onActualizarFactores([nuevo, ...factores]);
    } catch (error) {
      setErrores([
        error instanceof Error
          ? error.message
          : "No se pudo guardar el factor.",
      ]);
      return;
    }
    setErrores([]);
    setCreadoNombre(nom);
  };

  // 5.A: eligió "SI" -> vuelve al paso 1
  const cargarOtro = () => {
    resetearCampos();
    setCreadoNombre(null);
  };

  // 5: eligió "NO" -> termina el CU
  const finalizar = () => {
    const creado = creadoNombre;
    resetearCampos();
    setCreadoNombre(null);
    onCerrar(
      creado ? `CU017 finalizado: se dio de alta "${creado}".` : undefined
    );
  };

  const cancelar = () => {
    resetearCampos();
    setCreadoNombre(null);
    onCerrar("Saliste sin guardar los cambios.");
  };
  const opcionesOrden = Array.from(
    { length: Math.max(10, siguienteOrdenLibre + 2) },
    (_, i) => i + 1
  );

  return (
    <section className="border p-6 rounded-xl shadow-sm bg-white space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-xl font-bold text-gray-900">
            Dar de alta Factor (CDU 017)
          </h2>
          <p className="text-xs text-gray-500">
            Actor: Consultor · Ingreso literal siempre en MAYÚSCULAS
          </p>
        </div>

        <span className="text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200 px-2.5 py-0.5 rounded-full">
          «extend» CDU017
        </span>
      </div>

      {competenciasActivas.length === 0 ? (
        <div className="p-4 rounded-lg bg-amber-50 border border-amber-200 space-y-3">
          <p className="text-sm text-amber-950">
            Precondición no cumplida: debe existir al menos una competencia
            creada en el sistema.
          </p>
          <button
            type="button"
            onClick={cancelar}
            className="bg-gray-200 text-gray-800 px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-300 transition"
          >
            Cancelar
          </button>
        </div>
      ) : creadoNombre !== null ? (
        <div className="p-4 rounded-lg bg-emerald-50 border border-emerald-200 space-y-3">
          <p className="text-sm font-medium text-emerald-950">
            El factor {creadoNombre} se ha creado correctamente ¿Desea cargar
            otro?
          </p>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={cargarOtro}
              className="bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-emerald-700 transition"
            >
              SI
            </button>
            <button
              type="button"
              onClick={finalizar}
              className="bg-gray-200 text-gray-800 px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-300 transition"
            >
              NO
            </button>
            <button
              type="button"
              onClick={cancelar}
              className="bg-gray-200 text-gray-800 px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-300 transition"
            >
              Cancelar
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={confirmarAlta} noValidate className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1 text-gray-800">
                Código
              </label>
              <input
                type="text"
                value={codigo}
                onChange={(e) => setCodigo(e.target.value.toUpperCase())}
                placeholder="EJ: FAC-01"
                className="w-full border p-2 rounded text-black bg-white uppercase"
              />
              <FieldError messages={erroresCampo.codigo} />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1 text-gray-800">
                Nombre
              </label>
              <input
                type="text"
                value={nombre}
                onChange={(e) => setNombre(e.target.value.toUpperCase())}
                placeholder="EJ: ESCUCHA ACTIVA"
                className="w-full border p-2 rounded text-black bg-white uppercase"
              />
              <FieldError messages={erroresCampo.nombre} />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1 text-gray-800">
              Descripción
            </label>
            <textarea
              rows={3}
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value.toUpperCase())}
              placeholder="EJ: PRESTA ATENCIÓN Y CONFIRMA LO COMPRENDIDO..."
              className="w-full border p-2 rounded text-black bg-white uppercase"
            />
            <FieldError messages={erroresCampo.descripcion} />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1 text-gray-800">
                Competencia
              </label>
              <select
                value={competenciaId}
                onChange={(e) => cambiarCompetencia(e.target.value)}
                className="w-full border p-2 rounded text-black bg-white"
              >
                <option value="">Seleccionar competencia...</option>
                {competenciasActivas.map((c) => (
                  <option key={c.id} value={String(c.id)}>
                    {c.codigo} - {c.nombre}
                  </option>
                ))}
              </select>
              <FieldError messages={erroresCampo.competencia} />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1 text-gray-800">
                Nro de orden
              </label>
              <select
                value={nroOrden}
                onChange={(e) => setNroOrden(e.target.value)}
                className="w-full border p-2 rounded text-black bg-white"
              >
                <option value="">Seleccionar orden...</option>
                {opcionesOrden.map((n) => (
                  <option key={n} value={String(n)}>
                    {n}
                    {ordenesOcupados.includes(n) ? " (ocupado)" : ""}
                  </option>
                ))}
              </select>
              <FieldError messages={erroresCampo.orden} />

              {competenciaId !== "" && (
                <p className="text-xs text-gray-500 mt-1">
                  Ocupados:{" "}
                  {ordenesOcupados.length > 0
                    ? ordenesOcupados.join(", ")
                    : "ninguno"}{" "}
                  · Sugerido: {siguienteOrdenLibre}
                </p>
              )}
            </div>
          </div>

          {erroresGenerales.length > 0 && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-800">
              <ul className="list-disc pl-5 space-y-1">
                {erroresGenerales.map((msg) => (
                  <li key={msg}>{msg}</li>
                ))}
              </ul>
            </div>
          )}
          <ErrorFeedback errors={errores} />

          <div className="flex gap-3">
            <button
              type="submit"
              className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition"
            >
              Aceptar
            </button>

            <button
              type="button"
              onClick={cancelar}
              className="bg-gray-200 text-gray-800 px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-300 transition"
            >
              Cancelar
            </button>
          </div>
        </form>
      )}
    </section>
  );
}