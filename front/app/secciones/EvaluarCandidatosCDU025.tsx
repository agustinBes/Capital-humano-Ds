"use client";

import { useState } from "react";
import { Candidato } from "./GestionarCandidatosCDU002";
import type { Puesto } from "./GestionarPuestosCDU008";
import type { Competencia } from "./DarDeAltaCompetenciaCDU013";
import type { Factor } from "./DarDeAltaFactorCDU017";
import type { Pregunta } from "./GestionarPreguntasCDU020";
import type { EvaluadosDto } from "../../modelos/backend-api";
import {
  ErrorFeedback,
  FieldError,
  mapErrorsToFields,
} from "./form-errors";
import MensajeInformativo from "./MensajeInformativo";
import { useAutoDismissMessage } from "./useAutoDismissMessage";

export interface CuestionarioGeneradoCDU025 {
  candidatoId: number;
  datos: EvaluadosDto;
}

interface EvaluarCandidatosProps {
  puestos?: Puesto[];
  competencias?: Competencia[];
  factores?: Factor[];
  preguntas?: Pregunta[];
  candidatosConCuestionarioActivo?: number[];
  onBuscarCandidatos: (filtros: {
    apellido: string;
    nombre: string;
    numero: string;
  }) => Promise<Candidato[]>;
  onCrearCuestionarios: (
    puestoId: number,
    candidatosIds: number[]
  ) => Promise<EvaluadosDto[]>;
  onExportarCandidatos: (
    items: EvaluadosDto[],
    nombrePuesto: string
  ) => Promise<{ blob: Blob; filename: string }>;
  onSalir: () => void;
}

function separarApellidoNombre(nombreCompleto: string, apellidoActual: string): {
  apellido: string;
  nombre: string;
} {
  if (apellidoActual) {
    return {
      apellido: apellidoActual.toUpperCase(),
      nombre: nombreCompleto.toUpperCase(),
    };
  }
  const partes = nombreCompleto.trim().split(/\s+/).filter(Boolean);
  if (partes.length <= 1) {
    return {
      apellido: (partes[0] ?? "").toUpperCase(),
      nombre: "",
    };
  }
  return {
    apellido: partes[partes.length - 1].toUpperCase(),
    nombre: partes.slice(0, -1).join(" ").toUpperCase(),
  };
}

export default function EvaluarCandidatosCDU025({
  puestos = [],
  competencias = [],
  factores = [],
  preguntas = [],
  candidatosConCuestionarioActivo = [],
  onBuscarCandidatos,
  onCrearCuestionarios,
  onExportarCandidatos,
  onSalir,
}: EvaluarCandidatosProps) {
  const puestosActivos = puestos.filter((p) => p.estado === "Activo");

  const [paso, setPaso] = useState<1 | 2 | 3 | 4>(1);

  const [filtroApellido, setFiltroApellido] = useState("");
  const [filtroNombre, setFiltroNombre] = useState("");
  const [filtroNumero, setFiltroNumero] = useState("");
  const [filtrosAplicados, setFiltrosAplicados] = useState<{
    apellido: string;
    nombre: string;
    numero: string;
  } | null>(null);

  const [candidatosEncontrados, setCandidatosEncontrados] = useState<
    Candidato[]
  >([]);
  const [marcadosBuscar, setMarcadosBuscar] = useState<number[]>([]);
  const [candidatosAEvaluar, setCandidatosAEvaluar] = useState<Candidato[]>(
    []
  );
  const [marcadosAEvaluar, setMarcadosAEvaluar] = useState<number[]>([]);
  const [buscando, setBuscando] = useState(false);

  const [puestoId, setPuestoId] = useState<string>("");
  const [competenciasSinFactor, setCompetenciasSinFactor] = useState<string[]>(
    []
  );
  const [generados, setGenerados] = useState<CuestionarioGeneradoCDU025[]>([]);
  const [generando, setGenerando] = useState(false);
  const [exportando, setExportando] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [aviso, setAviso] = useAutoDismissMessage();
  const { fields: erroresCampo, general: erroresGenerales } =
    mapErrorsToFields(error ? [error] : [], {
      candidatos: ["candidato"],
      puesto: ["funcion", "función", "puesto"],
    });

  // <-- Acá va la Parte 2 (acciones de pasos 2–18 y flujos alternativos)
  const idsConCuestionarioActivo = new Set<number>([
    ...candidatosConCuestionarioActivo,
  ]);

  const puestoSeleccionado =
    puestosActivos.find((p) => String(p.id) === puestoId) ?? null;

  const competenciasDelPuesto = puestoSeleccionado?.caracteristicas ?? [];

  const toggleMarcado = (
    id: number,
    actual: number[],
    setter: (lista: number[]) => void
  ) => {
    setter(
      actual.includes(id) ? actual.filter((x) => x !== id) : [...actual, id]
    );
  };

  const buscarCandidatos = async (e: React.FormEvent) => {
    e.preventDefault();
    const numero = filtroNumero.trim();
    if (numero && !/^\d+$/.test(numero)) {
      setFiltrosAplicados({
        apellido: filtroApellido,
        nombre: filtroNombre,
        numero: filtroNumero,
      });
      setCandidatosEncontrados([]);
      setMarcadosBuscar([]);
      setError("El número de candidato debe contener solo dígitos.");
      return;
    }

    setFiltrosAplicados({
      apellido: filtroApellido,
      nombre: filtroNombre,
      numero: filtroNumero,
    });
    setCandidatosEncontrados([]);
    setMarcadosBuscar([]);
    setError(null);
    setAviso(null);
    setBuscando(true);
    try {
      const resultados = await onBuscarCandidatos({
        apellido: filtroApellido.trim(),
        nombre: filtroNombre.trim(),
        numero,
      });
      setCandidatosEncontrados(resultados);
    } catch (error) {
      setCandidatosEncontrados([]);
      setError(
        error instanceof Error
          ? error.message
          : "No se pudieron buscar los candidatos."
      );
    } finally {
      setBuscando(false);
    }
  };

  // Pasos 4, 4.A y 5: Agregar a "Candidatos a evaluar"
  const agregarAEvaluar = () => {
    if (marcadosBuscar.length === 0) {
      setError("Se debe seleccionar uno o más candidatos.");
      return;
    }
    setError(null);
    setAviso(null);
    setCandidatosAEvaluar((prev) => {
      const idsExistentes = new Set(prev.map((candidato) => candidato.id));
      const seleccionados = candidatosEncontrados.filter((candidato) =>
        marcadosBuscar.includes(candidato.id) && !idsExistentes.has(candidato.id)
      );
      return [...prev, ...seleccionados];
    });
    setMarcadosBuscar([]);
  };

  const agregarTodos = () => {
    setError(null);
    setAviso(null);
    setCandidatosAEvaluar((prev) => {
      const idsExistentes = new Set(prev.map((candidato) => candidato.id));
      return [
        ...prev,
        ...candidatosEncontrados.filter(
          (candidato) => !idsExistentes.has(candidato.id)
        ),
      ];
    });
    setMarcadosBuscar([]);
  };

  // 5.A: Quitar de "Candidatos a evaluar"
  const quitarDeEvaluar = () => {
    if (marcadosAEvaluar.length === 0) {
      setError(
        "Seleccioná uno o más candidatos de la grilla \"Candidatos a evaluar\"."
      );
      return;
    }
    setError(null);
    setCandidatosAEvaluar((prev) =>
      prev.filter((candidato) => !marcadosAEvaluar.includes(candidato.id))
    );
    setMarcadosAEvaluar([]);
  };

  // Pasos 6 y 6.A: Siguiente hacia Evaluación de Candidatos
  const irAPaso2 = () => {
    if (candidatosAEvaluar.length === 0) {
      setError("Se debe seleccionar uno o más candidatos.");
      return;
    }

    const bloqueados = candidatosAEvaluar.filter((c) =>
      idsConCuestionarioActivo.has(c.id)
    );
    if (bloqueados.length > 0) {
      const nombres = bloqueados.map((c) => c.nombre).join(", ");
      setError(
        `${nombres} posee/n cuestionarios activos o en proceso y no puede/n ser evaluado/s nuevamente.`
      );
      return;
    }

    setError(null);
    setAviso(null);
    setCompetenciasSinFactor([]);
    setPaso(2);
  };

  // Paso 9 y 9.A: verificar si cada competencia del puesto tiene >= 1 factor evaluable
  const evaluarCompetenciasSinFactor = (nuevoPuestoId: string): string[] => {
    const puesto = puestosActivos.find((p) => String(p.id) === nuevoPuestoId);
    if (!puesto) return [];
    const caracteristicas = puesto.caracteristicas ?? [];
    if (caracteristicas.length === 0) {
      return ["El puesto no tiene competencias asociadas."];
    }

    const faltantes: string[] = [];
    for (const car of caracteristicas) {
      const compObj = competencias.find(
        (c) =>
          c.estado === "Activa" &&
          c.nombre.trim().toUpperCase() === car.competencia.trim().toUpperCase()
      );
      if (!compObj) {
        faltantes.push(
          `${car.competencia}: no se encontró una competencia activa asociada.`
        );
        continue;
      }

      const factoresDeComp = factores.filter(
        (f) => f.estado === "Activo" && f.competenciaId === compObj.id
      );
      if (factoresDeComp.length === 0) {
        faltantes.push(
          `${car.competencia}: no posee al menos un factor activo.`
        );
        continue;
      }

      const tienePreguntaActiva = factoresDeComp.some((f) =>
        preguntas.some(
          (p) =>
            p.estado === "Activa" &&
            p.competenciaId === compObj.id &&
            p.factorId === f.id
        )
      );

      if (!tienePreguntaActiva) {
        faltantes.push(
          `${car.competencia}: no posee preguntas activas asociadas a sus factores.`
        );
      }
    }
    return faltantes;
  };

  const cambiarPuesto = (nuevoId: string) => {
    setPuestoId(nuevoId);
    setError(null);
    setCompetenciasSinFactor([]);
  };

  // Pasos 10, 10.A y 11: generar claves de 8 caracteres bajo el mismo modelo
  const irAPaso3 = async () => {
    if (!puestoSeleccionado) {
      setError("Se debe seleccionar una función.");
      return;
    }

    const sinFactor = evaluarCompetenciasSinFactor(String(puestoSeleccionado.id));
    if (sinFactor.length > 0) {
      setCompetenciasSinFactor(sinFactor);
      return;
    }

    setError(null);
    setGenerando(true);
    try {
      const datosGenerados = await onCrearCuestionarios(
        puestoSeleccionado.id,
        candidatosAEvaluar.map((candidato) => candidato.id)
      );
      if (datosGenerados.length !== candidatosAEvaluar.length) {
        throw new Error(
          "El backend devolvió una cantidad inesperada de cuestionarios."
        );
      }

      const lista: CuestionarioGeneradoCDU025[] = datosGenerados.map(
        (datos) => {
          const candidato = candidatosAEvaluar.find(
            (item) => item.dni === datos["Numero de Documento"]
          );
          if (!candidato) {
            throw new Error(
              "No se pudo asociar una clave generada con su candidato."
            );
          }
          return { candidatoId: candidato.id, datos };
        }
      );
      setGenerados(lista);
      setPaso(3);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "No se pudieron generar los cuestionarios."
      );
    } finally {
      setGenerando(false);
    }
  };

  // Los cuestionarios ya se guardaron en el backend al generarlos.
  const finalizarGeneracion = () => {
    setError(null);
    setAviso("Los cuestionarios fueron guardados correctamente.");
    setPaso(4);
  };

  const exportarExcel = async () => {
    if (!puestoSeleccionado) return;
    setExportando(true);
    setError(null);
    try {
      const archivo = await onExportarCandidatos(
        generados.map((item) => item.datos),
        puestoSeleccionado.nombre
      );
      const blob = archivo.blob;
      const filename = archivo.filename;
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      cancelarYVolver("Cuestionarios guardados y archivo CSV generado.");
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "No se pudo exportar la lista de candidatos."
      );
    } finally {
      setExportando(false);
    }
  };

  // 9.A.2–9.A.3, 12.A y 14.A: volver a pantalla principal
  const cancelarYVolver = (mensaje?: string) => {
    setPaso(1);
    setFiltroApellido("");
    setFiltroNombre("");
    setFiltroNumero("");
    setFiltrosAplicados(null);
    setCandidatosEncontrados([]);
    setMarcadosBuscar([]);
    setCandidatosAEvaluar([]);
    setMarcadosAEvaluar([]);
    setPuestoId("");
    setCompetenciasSinFactor([]);
    setGenerados([]);
    setError(null);
    setAviso(mensaje ?? null);
    onSalir();
  };

  // <-- Acá va la Parte 3 (JSX de los 4 pasos y cierre)
  return (
    <section className="border p-6 rounded-xl shadow-sm bg-white space-y-5">
      <ErrorFeedback errors={error ? [error] : []} />
      <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3">
        <div>
          <h2 className="text-xl font-bold text-gray-900">
            Evaluar a Candidato (CDU 025)
          </h2>
          <p className="text-xs text-gray-500">
            Actor: Consultor · Paso {paso} de 4
          </p>
        </div>

        <span className="text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200 px-2.5 py-0.5 rounded-full">
          CDU025
        </span>
      </div>

      {paso === 1 && (
        <div className="space-y-5">
          <form onSubmit={buscarCandidatos} className="space-y-4">
            <div className="grid sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1 text-gray-800">
                  Apellido
                </label>
                <input
                  type="text"
                  value={filtroApellido}
                  onChange={(e) => setFiltroApellido(e.target.value)}
                  placeholder="Ej: Pérez"
                  className="w-full border p-2 rounded text-black bg-white"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1 text-gray-800">
                  Nombre
                </label>
                <input
                  type="text"
                  value={filtroNombre}
                  onChange={(e) => setFiltroNombre(e.target.value)}
                  placeholder="Ej: Juan"
                  className="w-full border p-2 rounded text-black bg-white"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1 text-gray-800">
                  Número de Candidato
                </label>
                <input
                  type="text"
                  value={filtroNumero}
                  onChange={(e) => setFiltroNumero(e.target.value)}
                  placeholder="Ej: 1"
                  className="w-full border p-2 rounded text-black bg-white"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={buscando}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition"
            >
              {buscando ? "Buscando..." : "Buscar"}
            </button>
          </form>

          <div className="space-y-2">
            <div>
              <h3 className="text-sm font-bold text-gray-800">
                Búsqueda de Candidatos
              </h3>
            </div>

            {filtrosAplicados === null ? (
              <p className="text-sm text-gray-500 italic">
                Ingresá criterios de búsqueda y presioná Buscar para ver
                candidatos.
              </p>
            ) : buscando ? (
              <p className="text-sm text-gray-500 italic">
                Buscando candidatos...
              </p>
            ) : error ? null : candidatosEncontrados.length === 0 ? (
              <MensajeInformativo>
                No se encontraron candidatos con esos filtros.
              </MensajeInformativo>
            ) : (
              <div className="overflow-x-auto bg-white rounded-lg border">
                <table className="w-full text-left text-sm">
                  <thead className="bg-gray-50 border-b text-gray-700">
                    <tr>
                      <th className="p-2.5 font-semibold">Nro.</th>
                      <th className="p-2.5 font-semibold">Apellido</th>
                      <th className="p-2.5 font-semibold">Nombre</th>
                      <th className="p-2.5 font-semibold">DNI</th>
                    </tr>
                  </thead>
                  <tbody>
                    {candidatosEncontrados.map((c) => {
                      const { apellido, nombre } = separarApellidoNombre(
                        c.nombre,
                        c.apellido
                      );
                      const marcado = marcadosBuscar.includes(c.id);
                      return (
                        <tr
                          key={c.id}
                          onClick={() =>
                            toggleMarcado(
                              c.id,
                              marcadosBuscar,
                              setMarcadosBuscar
                            )
                          }
                          onKeyDown={(event) => {
                            if (event.key === "Enter" || event.key === " ") {
                              event.preventDefault();
                              toggleMarcado(
                                c.id,
                                marcadosBuscar,
                                setMarcadosBuscar
                              );
                            }
                          }}
                          role="button"
                          tabIndex={0}
                          aria-pressed={marcado}
                          className={`border-b last:border-b-0 cursor-pointer ${
                            marcado ? "bg-blue-50" : "hover:bg-gray-50"
                          }`}
                        >
                          <td className="p-2.5 text-gray-800">{c.id}</td>
                          <td className="p-2.5 font-medium text-gray-900">
                            {apellido}
                          </td>
                          <td className="p-2.5 text-gray-900">{nombre}</td>
                          <td className="p-2.5 text-gray-700">{c.dni}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={agregarAEvaluar}
                disabled={marcadosBuscar.length === 0}
                className="bg-emerald-600 text-white px-3.5 py-1.5 rounded-lg text-xs font-semibold hover:bg-emerald-700 transition disabled:opacity-50"
              >
                Agregar
              </button>
              <button
                type="button"
                onClick={agregarTodos}
                disabled={candidatosEncontrados.length === 0}
                className="bg-emerald-700 text-white px-3.5 py-1.5 rounded-lg text-xs font-semibold hover:bg-emerald-800 transition disabled:opacity-50"
              >
                Agregar todos
              </button>
            </div>
          </div>
          <FieldError messages={erroresCampo.candidatos} />

          <div className="space-y-2 bg-gray-50 p-4 rounded-xl border">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-gray-800">
                Candidatos a evaluar ({candidatosAEvaluar.length})
              </h3>
              <button
                type="button"
                onClick={quitarDeEvaluar}
                className="bg-red-100 text-red-800 px-3.5 py-1.5 rounded-lg text-xs font-semibold hover:bg-red-200 transition"
              >
                Quitar
              </button>
            </div>

            {candidatosAEvaluar.length === 0 ? (
              <p className="text-sm text-gray-500 italic">
                Todavía no agregaste candidatos.
              </p>
            ) : (
              <ul className="divide-y bg-white border rounded-lg text-sm">
                {candidatosAEvaluar.map((c) => {
                  const marcado = marcadosAEvaluar.includes(c.id);
                  return (
                    <li
                      key={c.id}
                      onClick={() =>
                        toggleMarcado(
                          c.id,
                          marcadosAEvaluar,
                          setMarcadosAEvaluar
                        )
                      }
                      onKeyDown={(event) => {
                        if (event.key === "Enter" || event.key === " ") {
                          event.preventDefault();
                          toggleMarcado(
                            c.id,
                            marcadosAEvaluar,
                            setMarcadosAEvaluar
                          );
                        }
                      }}
                      role="button"
                      tabIndex={0}
                      aria-pressed={marcado}
                      className={`flex items-center justify-between px-3 py-2 cursor-pointer ${
                        marcado ? "bg-red-50" : ""
                      }`}
                    >
                      <span className="text-gray-900">
                        {c.nombre} (DNI: {c.dni})
                      </span>
                      {idsConCuestionarioActivo.has(c.id) && (
                        <span className="text-xs font-semibold text-amber-800">
                          Cuestionario activo
                        </span>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={irAPaso2}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition"
            >
              Siguiente
            </button>

            <button
              type="button"
              onClick={() => cancelarYVolver()}
              className="bg-gray-200 text-gray-800 px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-300 transition"
            >
              Cancelar
            </button>
          </div>
        </div>
      )}

      {paso === 2 && (
        <div className="space-y-4">
          <h3 className="text-lg font-bold text-gray-900">
            Evaluación de Candidatos
          </h3>

          <div>
            <label className="block text-sm font-medium mb-1 text-gray-800">
              Función o puesto
            </label>
            <select
              value={puestoId}
              onChange={(e) => cambiarPuesto(e.target.value)}
              className="w-full border p-2 rounded text-black bg-white"
            >
              <option value="">Seleccionar función o puesto...</option>
              {puestosActivos.map((p) => (
                <option key={p.id} value={String(p.id)}>
                  {p.nombre} — {p.empresa}
                </option>
              ))}
            </select>
            <FieldError messages={erroresCampo.puesto} />
          </div>

          {puestoSeleccionado && (
            <div className="p-4 rounded-lg bg-gray-50 border space-y-2">
              <p className="text-sm font-semibold text-gray-800">
                Competencias asociadas (informativo)
              </p>
              {competenciasDelPuesto.length === 0 ? (
                <p className="text-xs text-gray-500 italic">
                  Este puesto no tiene competencias cargadas en CDU 009.
                </p>
              ) : (
                <ul className="list-disc pl-5 text-sm text-gray-800 space-y-1">
                  {competenciasDelPuesto.map((car) => (
                    <li key={car.competencia}>
                      {car.competencia} — Ponderación requerida:{" "}
                      <strong>{car.ponderacion}</strong>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

           {competenciasSinFactor.length > 0 ? (
            <div className="p-4 rounded-lg bg-amber-50 border border-amber-200 space-y-3">
              <p className="text-sm font-medium text-amber-950">
                No se puede continuar con el puesto seleccionado:
              </p>
              <ul className="list-disc pl-5 text-sm text-amber-950">
                {competenciasSinFactor.map((problema) => (
                  <li key={problema}>{problema}</li>
                ))}
              </ul>
              <button
                type="button"
                onClick={() => setCompetenciasSinFactor([])}
                className="bg-amber-700 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-amber-800 transition"
              >
                Aceptar
              </button>
            </div>
          ) : (
            <div className="flex gap-3">
              <button
                type="button"
                onClick={irAPaso3}
                disabled={generando}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition disabled:opacity-50"
              >
                {generando ? "Generando cuestionarios..." : "Siguiente"}
              </button>

              <button
                type="button"
                onClick={() => setPaso(1)}
                className="bg-gray-200 text-gray-800 px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-300 transition"
              >
                Volver
              </button>
              <button
                type="button"
                onClick={() => cancelarYVolver()}
                className="bg-gray-200 text-gray-800 px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-300 transition"
              >
                Cancelar
              </button>
            </div>
          )}
        </div>
      )}

      {paso === 3 && (
        <div className="space-y-4">
          <h3 className="text-lg font-bold text-gray-900">
            Candidatos asignados y claves de ingreso
          </h3>

          <div className="overflow-x-auto bg-white rounded-lg border">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 border-b text-gray-700">
                <tr>
                  <th className="p-2.5 font-semibold">Apellido</th>
                  <th className="p-2.5 font-semibold">Nombre</th>
                  <th className="p-2.5 font-semibold">Tipo documento</th>
                  <th className="p-2.5 font-semibold">Nrodocumento</th>
                  <th className="p-2.5 font-semibold">Clave de ingreso</th>
                </tr>
              </thead>
              <tbody>
                {generados.map((g) => (
                  <tr
                    key={g.candidatoId}
                    className="border-b last:border-b-0"
                  >
                    <td className="p-2.5 font-medium text-gray-900">
                      {g.datos.apellido}
                    </td>
                    <td className="p-2.5 text-gray-900">{g.datos.nombre}</td>
                    <td className="p-2.5 text-gray-800">
                      {g.datos["tipoDocumento de Documento"]}
                    </td>
                    <td className="p-2.5 text-gray-800">
                      {g.datos["Numero de Documento"]}
                    </td>
                    <td className="p-2.5 font-mono font-bold text-blue-900">
                      {g.datos["clave de ingreso"]}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={finalizarGeneracion}
              className="bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-emerald-700 transition"
            >
              Finalizar
            </button>

            <button
              type="button"
              onClick={() => cancelarYVolver()}
              className="bg-gray-200 text-gray-800 px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-300 transition"
            >
              Cancelar
            </button>
          </div>
        </div>
      )}

      {paso === 4 && puestoSeleccionado && (
        <div className="p-4 rounded-lg bg-emerald-50 border border-emerald-200 space-y-3">
          <p className="text-sm font-medium text-emerald-950">
            ¿Deseás exportar la lista de candidatos con sus claves en formato
            CSV?
          </p>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={exportarExcel}
              disabled={exportando}
              className="bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-emerald-700 transition"
            >
              {exportando ? "Exportando..." : "Descargar CSV"}
            </button>

            <button
              type="button"
              onClick={() => cancelarYVolver()}
              className="bg-gray-200 text-gray-800 px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-300 transition"
            >
              No exportar
            </button>
          </div>
        </div>
      )}

      {erroresGenerales.length > 0 && (
        <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-800">
          {erroresGenerales.map((message, index) => (
            <p key={`${message}-${index}`}>{message}</p>
          ))}
        </div>
      )}

      {aviso && (
        <div className="p-3 rounded-lg bg-blue-50 border border-blue-200 text-sm text-blue-900">
          {aviso}
        </div>
      )}
    </section>
  );
}