"use client";

import { useState } from "react";
import {
  ErrorFeedback,
  FieldError,
  mapErrorsToFields,
} from "./form-errors";

export interface Competencia {
  id: number;
  codigo: string;
  nombre: string;
  descripcion: string;
  tipo: "TECNICA" | "ACTITUDINAL" | "GENERICA";
  estado: "Activa" | "Dada de baja";
}

interface DarDeAltaCompetenciaProps {
  competencias: Competencia[];
  onActualizarCompetencias: (lista: Competencia[]) => Promise<void>;
  onCerrar: (mensaje?: string) => void;
}

export default function DarDeAltaCompetenciaCDU013({
  competencias,
  onActualizarCompetencias,
  onCerrar,
}: DarDeAltaCompetenciaProps) {
  const [codigo, setCodigo] = useState("");
  const [nombre, setNombre] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [tipo, setTipo] = useState<Competencia["tipo"] | "">("");
  const [errores, setErrores] = useState<string[]>([]);
  const [creadaNombre, setCreadaNombre] = useState<string | null>(null);
  const { fields: erroresCampo, general: erroresGenerales } =
    mapErrorsToFields(errores, {
      codigo: ["codigo", "código"],
      nombre: ["nombre"],
      descripcion: ["descripcion", "descripción"],
      tipo: ["tipo", "opcion", "opción"],
    });
  const resetearCampos = () => {
    setCodigo("");
    setNombre("");
    setDescripcion("");
    setTipo("");
    setErrores([]);
  };

  const confirmarAlta = async (e: React.FormEvent) => {
    e.preventDefault();
    const cod = codigo.trim().toUpperCase();
    const nom = nombre.trim().toUpperCase();
    const desc = descripcion.trim().toUpperCase();

    // 2.A: detallar TODAS las omisiones juntas
    const omisiones: string[] = [];
    if (!cod) omisiones.push("Falta completar Código.");
    if (!nom) omisiones.push("Falta completar Nombre.");
    if (!desc) omisiones.push("Falta completar Descripción.");
    if (!tipo) omisiones.push("Falta seleccionar el tipo de competencia.");

    if (omisiones.length > 0) {
      setErrores(omisiones);
      return;
    }

    // 2.B: código y/o nombre ya existe
    const codigoExiste = competencias.some(
      (c) => c.codigo.trim().toUpperCase() === cod
    );
    const nombreExiste = competencias.some(
      (c) => c.nombre.trim().toUpperCase() === nom
    );

    if (codigoExiste || nombreExiste) {
      const duplicados: string[] = [];
      if (codigoExiste) duplicados.push(`El código "${cod}" ya existe.`);
      if (nombreExiste) duplicados.push(`El nombre "${nom}" ya existe.`);
      setErrores(duplicados);
      return;
    }

    const nueva: Competencia = {
      id: 0,
      codigo: cod,
      nombre: nom,
      descripcion: desc,
      tipo: tipo as Competencia["tipo"],
      estado: "Activa",
    };

    try {
      await onActualizarCompetencias([nueva, ...competencias]);
    } catch (error) {
      setErrores([
        error instanceof Error
          ? error.message
          : "No se pudo guardar la competencia.",
      ]);
      return;
    }
    setErrores([]);
    setCreadaNombre(nom);
  };

  // 5.A: eligió "SI" -> vuelve al paso 1
  const cargarOtra = () => {
    resetearCampos();
    setCreadaNombre(null);
  };

  // 5: eligió "NO" -> termina el CU
  const finalizar = () => {
    const creada = creadaNombre;
    resetearCampos();
    setCreadaNombre(null);
    onCerrar(
      creada
        ? `CU013 finalizado: se dio de alta "${creada}".`
        : undefined
    );
  };

  const cancelar = () => {
    resetearCampos();
    setCreadaNombre(null);
    onCerrar("Saliste sin guardar los cambios.");
  };
  return (
    <section className="border p-6 rounded-xl shadow-sm bg-white space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-xl font-bold text-gray-900">
            Dar de alta Competencia (CDU 013)
          </h2>
          <p className="text-xs text-gray-500">
            Actor: Consultor · Ingreso literal siempre en MAYÚSCULAS
          </p>
        </div>

        <span className="text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200 px-2.5 py-0.5 rounded-full">
          «extend» CDU013
        </span>
      </div>

      {creadaNombre !== null ? (
        <div className="p-4 rounded-lg bg-emerald-50 border border-emerald-200 space-y-3">
          <p className="text-sm font-medium text-emerald-950">
            La competencia {creadaNombre} se ha creado correctamente ¿Desea
            cargar otra?
          </p>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={cargarOtra}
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
                placeholder="EJ: COMP-01"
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
                placeholder="EJ: COMUNICACIÓN EFECTIVA"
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
              placeholder="EJ: CAPACIDAD DE EXPRESAR IDEAS CON CLARIDAD..."
              className="w-full border p-2 rounded text-black bg-white uppercase"
            />
            <FieldError messages={erroresCampo.descripcion} />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1 text-gray-800">
              Tipo
            </label>
            <select
              value={tipo}
              onChange={(e) =>
                setTipo(e.target.value as Competencia["tipo"] | "")
              }
              className="w-full border p-2 rounded text-black bg-white"
            >
              <option value="">Seleccionar tipo...</option>
              <option value="TECNICA">Técnica</option>
              <option value="ACTITUDINAL">Actitudinal</option>
              <option value="GENERICA">Genérica</option>
            </select>
            <FieldError messages={erroresCampo.tipo} />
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