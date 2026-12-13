"use client";

import { useEffect, useRef, useState } from "react";
import type { Competencia } from "./DarDeAltaCompetenciaCDU013";
import type { Factor } from "./DarDeAltaFactorCDU017";
import {
  ErrorFeedback,
  FieldError,
  mapErrorsToFields,
} from "./form-errors";
import MensajeInformativo from "./MensajeInformativo";
import { useAutoDismissMessage } from "./useAutoDismissMessage";

export interface OpcionPonderada {
    orden: number;
    descripcion: string;
    ponderacion: number;
  }
  
  export interface GrupoOpcionesRespuesta {
    id: string;
    nombre: string;
    opciones: { fila?: number; orden: number; descripcion: string }[];
  }
  
  export const MAX_LONGITUD_PREGUNTA = {
    nombre: 80,
    pregunta: 250,
    descripcion: 300,
  } as const;
  
  export interface Pregunta {
    id: number;
    nombre: string;
    pregunta?: string;
    competenciaId: number;
    factorId: number;
    descripcion?: string;
    opcionRespuestaId?: string;
    opcionesPonderadas?: OpcionPonderada[];
    estado: "Activa" | "Dada de baja";
    eliminadaPor?: string;
    eliminadaEn?: string;
  }
  
  interface GestionarPreguntasProps {
    preguntas: Pregunta[];
    competencias: Competencia[];
    factores: Factor[];
    usuarioActual?: string;
    opcionesCargadas?: boolean;
    gruposOpciones?: GrupoOpcionesRespuesta[];
    onBuscarPreguntas: (filtros: {
      competencia: string;
      factor: string;
      pregunta: string;
    }) => Promise<Pregunta[]>;
    onActualizarPreguntas: (lista: Pregunta[]) => Promise<void>;
    onSalir: () => void;
  }

interface CriteriosPregunta {
  competencia: string;
  factor: string;
  nombre: string;
}

type SubflujoPregunta = null | "CU021" | "CU022";

const CRITERIOS_VACIOS: CriteriosPregunta = {
  competencia: "",
  factor: "",
  nombre: "",
};

export default function GestionarPreguntasCDU020({
  preguntas,
  competencias,
  factores,
  usuarioActual = "CONSULTOR",
  opcionesCargadas = true,
  gruposOpciones = [],
  onBuscarPreguntas,
  onActualizarPreguntas,
  onSalir,
}: GestionarPreguntasProps) {
    const competenciasActivas = competencias.filter((c) => c.estado === "Activa");
    const factoresActivos = factores.filter((f) => f.estado === "Activo");
  
    const obtenerNombreCompetencia = (id: number) =>
      competencias.find((c) => c.id === id)?.nombre ?? "SIN COMPETENCIA";
  
    const obtenerNombreFactor = (id: number) =>
      factores.find((f) => f.id === id)?.nombre ?? "SIN FACTOR";
  
    const [criterios, setCriterios] =
      useState<CriteriosPregunta>(CRITERIOS_VACIOS);
    const [criteriosAplicados, setCriteriosAplicados] =
      useState<CriteriosPregunta | null>(null);
    const [resultados, setResultados] = useState<Pregunta[]>([]);
    const [buscando, setBuscando] = useState(false);
    const [seleccionadaId, setSeleccionadaId] = useState<number | null>(null);
  
    const [subflujo, setSubflujo] = useState<SubflujoPregunta>(null);
    const [formNombre, setFormNombre] = useState("");
    const [formPregunta, setFormPregunta] = useState("");
    const [formCompetenciaId, setFormCompetenciaId] = useState("");
    const [formFactorId, setFormFactorId] = useState("");
    const [formDescripcion, setFormDescripcion] = useState("");
    const [formOpcionRespuestaId, setFormOpcionRespuestaId] = useState("");
    const [formOpcionesPonderadas, setFormOpcionesPonderadas] = useState<
      OpcionPonderada[]
    >([]);
  
    const [erroresSubflujo, setErroresSubflujo] = useState<string[]>([]);
    const [creadaNombre, setCreadaNombre] = useState<string | null>(null);
    const [aviso, setAviso] = useAutoDismissMessage();
    const [error, setError] = useState<string | null>(null);
    const nombreInputRef = useRef<HTMLInputElement>(null);
  const [preguntaAEliminar, setPreguntaAEliminar] = useState<Pregunta | null>( null);
  const [cartelEliminada, setCartelEliminada] = useAutoDismissMessage();
  const { fields: erroresCampo, general: erroresGenerales } =
    mapErrorsToFields(erroresSubflujo, {
      competencia: ["competencia"],
      factor: ["factor"],
      nombre: ["nombre", "titulo", "título"],
      pregunta: ["pregunta"],
      descripcion: ["descripcion", "descripción"],
      respuesta: [
        "opcion de respuesta",
        "opciones de respuesta",
        "configuracion de opciones",
        "configuración de opciones",
      ],
      ponderaciones: ["ponderacion", "ponderación"],
    });
  
    const preguntaSeleccionada =
      resultados.find((p) => p.id === seleccionadaId) ?? null;
  
    const factoresDeCompetenciaForm =
      formCompetenciaId === ""
        ? []
        : factoresActivos.filter(
            (f) => f.competenciaId === Number(formCompetenciaId)
          );
  
    const resetearCamposSubflujo = () => {
      setFormNombre("");
      setFormPregunta("");
      setFormCompetenciaId("");
      setFormFactorId("");
      setFormDescripcion("");
      setFormOpcionRespuestaId("");
      setFormOpcionesPonderadas([]);
      setErroresSubflujo([]);
    };
  
    const limpiarSubflujo = () => {
      setSubflujo(null);
      resetearCamposSubflujo();
      setCreadaNombre(null);
      setError(null);
    };
  
    const consultarPreguntas = (filtros: CriteriosPregunta) =>
      onBuscarPreguntas({
        competencia: filtros.competencia.trim(),
        factor: filtros.factor.trim(),
        pregunta: filtros.nombre.trim(),
      });

    const refrescarResultados = async () => {
      if (criteriosAplicados === null) return;
      try {
        setResultados(await consultarPreguntas(criteriosAplicados));
      } catch (error) {
        setResultados([]);
        setError(
          error instanceof Error
            ? `La operación se guardó, pero no se pudo actualizar la búsqueda: ${error.message}`
            : "La operación se guardó, pero no se pudo actualizar la búsqueda."
        );
      }
    };

    const buscarPreguntas = async (e: React.FormEvent) => {
      e.preventDefault();
      const tieneAlMenosUno =
        criterios.competencia.trim() !== "" ||
        criterios.factor.trim() !== "" ||
        criterios.nombre.trim() !== "";
  
      if (!tieneAlMenosUno) {
        setError(
          "Ingresá al menos un criterio de búsqueda (Competencia, Factor o Nombre de Pregunta)."
        );
        return;
      }
  
      setError(null);
      setAviso(null);
      setSeleccionadaId(null);
      setCriteriosAplicados(null);
      setResultados([]);
      setBuscando(true);
      try {
        const encontrados = await consultarPreguntas(criterios);
        setResultados(encontrados);
        setCriteriosAplicados({ ...criterios });
      } catch (error) {
        setError(
          error instanceof Error
            ? error.message
            : "No se pudieron buscar las preguntas."
        );
      } finally {
        setBuscando(false);
      }
    };
  
    const abrirNuevo = () => {
      setError(null);
      setAviso(null);
      setSeleccionadaId(null);
      resetearCamposSubflujo();
      setCreadaNombre(null);
      setSubflujo("CU021");
    };
  
    const abrirModificar = () => {
      if (!preguntaSeleccionada) {
        setError(
          "Seleccioná una pregunta de la lista antes de presionar Modificar."
        );
        return;
      }
      setError(null);
      setAviso(null);
      setCreadaNombre(null);
      setErroresSubflujo([]);
      setFormCompetenciaId(String(preguntaSeleccionada.competenciaId));
      setFormFactorId(String(preguntaSeleccionada.factorId));
      setFormNombre(preguntaSeleccionada.nombre);
      setFormPregunta(preguntaSeleccionada.pregunta ?? preguntaSeleccionada.nombre);
      setFormDescripcion(preguntaSeleccionada.descripcion ?? "");
      setFormOpcionRespuestaId(preguntaSeleccionada.opcionRespuestaId ?? "");
      setFormOpcionesPonderadas(
        [...(preguntaSeleccionada.opcionesPonderadas ?? [])].sort(
          (a, b) => a.orden - b.orden
        )
      );
      setSubflujo("CU022");
    };
  
    const cambiarCompetenciaForm = (nuevoCompId: string) => {
      setFormCompetenciaId(nuevoCompId);
      setFormFactorId("");
    };
  
    const cambiarOpcionRespuestaForm = (grupoId: string) => {
      setFormOpcionRespuestaId(grupoId);
      const grupo = gruposOpciones.find((g) => g.id === grupoId);
      if (!grupo) {
        setFormOpcionesPonderadas([]);
        return;
      }
      const ordenadas = [...grupo.opciones]
        .sort((a, b) => a.orden - b.orden)
        .map((op) => ({
          orden: op.orden,
          descripcion: op.descripcion,
          ponderacion: 0,
        }));
      setFormOpcionesPonderadas(ordenadas);
    };
  
    const cambiarPonderacionOpcion = (orden: number, valorRaw: string) => {
      const numero = valorRaw.trim() === "" ? 0 : Number(valorRaw);
      setFormOpcionesPonderadas((prev) =>
        prev.map((op) =>
          op.orden === orden
            ? { ...op, ponderacion: Number.isNaN(numero) ? -1 : numero }
            : op
        )
      );
    };
  
    // 1.A.1 -> CU 33 - Generar con IA
    const confirmarSubflujo = async (e: React.FormEvent) => {
      e.preventDefault();
      const nombre = formNombre.trim().toUpperCase();
      const preguntaTexto = formPregunta.trim().toUpperCase();
      const descripcion = formDescripcion.trim().toUpperCase();
      const compIdNum = Number(formCompetenciaId);
      const facIdNum = Number(formFactorId);
  
      // 2.A: detallar TODAS las omisiones juntas (Descripción es opcional)
      const omisiones: string[] = [];
      if (formCompetenciaId === "") omisiones.push("Falta seleccionar Competencia.");
      if (formFactorId === "") omisiones.push("Falta seleccionar Factor.");
      if (!nombre) omisiones.push("Falta completar Nombre de Pregunta.");
      if (!preguntaTexto) omisiones.push("Falta completar Pregunta.");
      if (formOpcionRespuestaId === "") {
        omisiones.push("Falta seleccionar Opción de Respuesta.");
      }
  
      if (omisiones.length > 0) {
        setErroresSubflujo(omisiones);
        return;
      }
  
      // 2.B: detallar TODOS los campos que exceden longitud máxima
      const excedidos: string[] = [];
      if (nombre.length > MAX_LONGITUD_PREGUNTA.nombre) {
        excedidos.push(
          `Nombre de Pregunta supera el máximo de ${MAX_LONGITUD_PREGUNTA.nombre} caracteres.`
        );
      }
      if (preguntaTexto.length > MAX_LONGITUD_PREGUNTA.pregunta) {
        excedidos.push(
          `Pregunta supera el máximo de ${MAX_LONGITUD_PREGUNTA.pregunta} caracteres.`
        );
      }
      if (descripcion.length > MAX_LONGITUD_PREGUNTA.descripcion) {
        excedidos.push(
          `Descripción supera el máximo de ${MAX_LONGITUD_PREGUNTA.descripcion} caracteres.`
        );
      }
  
      if (excedidos.length > 0) {
        setErroresSubflujo(excedidos);
        return;
      }
  
      // Observación: ponderaciones >= 0 y suma exacta de 10 puntos
      const erroresPonderacion: string[] = [];
      if (formOpcionesPonderadas.some((op) => op.ponderacion < 0)) {
        erroresPonderacion.push(
          "Las ponderaciones de las opciones deben ser 0 o positivas."
        );
      }
      const sumaPonderaciones = formOpcionesPonderadas.reduce(
        (acc, op) => acc + op.ponderacion,
        0
      );
      if (sumaPonderaciones !== 10) {
        erroresPonderacion.push(
          `Las ponderaciones de las opciones deben sumar 10 puntos (actual: ${sumaPonderaciones}).`
        );
      }
  
      if (erroresPonderacion.length > 0) {
        setErroresSubflujo(erroresPonderacion);
        return;
      }
  
      // 2.C + Obs (1): existencia por nombre Y por pregunta en esa competencia y factor
      const excluirId = subflujo === "CU022" ? preguntaSeleccionada?.id : null;
      const candidatosMismoAmbito = preguntas.filter(
        (p) =>
          p.estado === "Activa" &&
          p.id !== excluirId &&
          p.competenciaId === compIdNum &&
          p.factorId === facIdNum
      );
  
      const nombreExiste = candidatosMismoAmbito.some(
        (p) => p.nombre.trim().toUpperCase() === nombre
      );
      const preguntaExiste = candidatosMismoAmbito.some(
        (p) => (p.pregunta ?? p.nombre).trim().toUpperCase() === preguntaTexto
      );
  
      if (nombreExiste || preguntaExiste) {
        const duplicados: string[] = [];
        if (nombreExiste) {
          duplicados.push(
            `Ya existe el Nombre de Pregunta "${nombre}" para esa competencia y factor.`
          );
        }
        if (preguntaExiste) {
          duplicados.push(
            `Ya existe la Pregunta "${preguntaTexto}" para esa competencia y factor.`
          );
        }
        setErroresSubflujo(duplicados);
        setErroresSubflujo(duplicados);
      if (subflujo === "CU022") {
        nombreInputRef.current?.focus();
      }
        return;
      }
  
      const opcionesOrdenadas = [...formOpcionesPonderadas].sort(
        (a, b) => a.orden - b.orden
      );
  
      if (subflujo === "CU021") {
        const nueva: Pregunta = {
          id: 0,
          nombre,
          pregunta: preguntaTexto,
          competenciaId: compIdNum,
          factorId: facIdNum,
          descripcion: descripcion || undefined,
          opcionRespuestaId: formOpcionRespuestaId,
          opcionesPonderadas: opcionesOrdenadas,
          estado: "Activa",
        };
        try {
          await onActualizarPreguntas([nueva, ...preguntas]);
        } catch (error) {
          setErroresSubflujo([
            error instanceof Error
              ? error.message
              : "No se pudo guardar la pregunta.",
          ]);
          return;
        }
        setErroresSubflujo([]);
        setCreadaNombre(nombre);
        setAviso(`Se creó la pregunta "${nombre}".`);
        await refrescarResultados();
        return;
      }
  
      if (subflujo === "CU022" && preguntaSeleccionada) {
        const actualizada = preguntas.map((p) =>
          p.id === preguntaSeleccionada.id
            ? {
                ...p,
                nombre,
                pregunta: preguntaTexto,
                competenciaId: preguntaSeleccionada.competenciaId,
                factorId: preguntaSeleccionada.factorId,
                descripcion: descripcion || undefined,
                opcionRespuestaId: formOpcionRespuestaId,
                opcionesPonderadas: opcionesOrdenadas,
              }
            : p
        );
        try {
          await onActualizarPreguntas(actualizada);
        } catch (error) {
          setErroresSubflujo([
            error instanceof Error
              ? error.message
              : "No se pudo actualizar la pregunta.",
          ]);
          return;
        }
        setAviso("La operación ha culminado con éxito");
        limpiarSubflujo();
        await refrescarResultados();
        }
          };
        
          const cargarOtraPregunta = () => {
            resetearCamposSubflujo();
            setCreadaNombre(null);
            setAviso(null);
          };
        
          const finalizarAltaPregunta = () => {
            const creada = creadaNombre;
            limpiarSubflujo();
            if (creada) {
              setAviso(`CU021 finalizado: se dio de alta "${creada}".`);
            }
          };
        
          const eliminarSeleccionada = () => {
            if (!preguntaSeleccionada) {
              setError(
                "Seleccioná una pregunta de la lista antes de presionar Eliminar."
              );
              return;
            }
            setError(null);
            setAviso(null);
            setCartelEliminada(null);
            setPreguntaAEliminar(preguntaSeleccionada);
          };
        
          // Paso 3: confirmar ELIMINAR -> baja lógica + auditoría + cartel
          const confirmarEliminacion = async () => {
            if (!preguntaAEliminar) return;
            const fechaHora = new Date().toLocaleString("es-AR");
            const nombreEliminada = preguntaAEliminar.nombre;
        
            const actualizada = preguntas.map((p) =>
              p.id === preguntaAEliminar.id
                ? {
                    ...p,
                    estado: "Dada de baja" as const,
                    eliminadaPor: usuarioActual,
                    eliminadaEn: fechaHora,
                  }
                : p
            );
        
            try {
              await onActualizarPreguntas(actualizada);
            } catch (error) {
              setError(
                error instanceof Error
                  ? error.message
                  : "No se pudo eliminar la pregunta."
              );
              return;
            }
            setSeleccionadaId(null);
            limpiarSubflujo();
            setPreguntaAEliminar(null);
            setCartelEliminada(
              `Los datos de la pregunta ${nombreEliminada} han sido eliminados del sistema.`
            );
            await refrescarResultados();
          };
        
          // 3.A: CANCELAR -> datos intactos, termina el CU
          const cancelarEliminacion = () => {
            salirSinGuardar();
          };
        
          // Pasos 4 y 5: presionar cualquier tecla cierra el cartel y termina el CU
          useEffect(() => {
            if (cartelEliminada === null) return;
            const cerrarConTecla = () => {
              setCartelEliminada(null);
            };
            window.addEventListener("keydown", cerrarConTecla);
            return () => window.removeEventListener("keydown", cerrarConTecla);
          }, [cartelEliminada, setCartelEliminada])

  const salirSinGuardar = () => {
    setCriterios(CRITERIOS_VACIOS);
    setCriteriosAplicados(null);
    setSeleccionadaId(null);
    setPreguntaAEliminar(null);
    limpiarSubflujo();
    setError(null);
    setAviso(null);
    onSalir();
  };

  // <-- Acá va la Parte 3 (buscador + formulario CU021/CU022)
  return (
    <div className="space-y-6">
      <ErrorFeedback
        errors={[...erroresSubflujo, ...(error ? [error] : [])]}
      />
      {!opcionesCargadas ? (
        <section className="border p-6 rounded-xl shadow-sm bg-amber-50 border-amber-200 space-y-3">
          <h2 className="text-lg font-bold text-amber-950">
            Gestionar Preguntas (CDU 020)
          </h2>
          <p className="text-sm text-amber-900">
            Precondición no cumplida: las opciones de respuestas deben haber
            sido previamente cargadas.
          </p>
          <button
            type="button"
            onClick={salirSinGuardar}
            className="bg-gray-200 text-gray-800 px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-300 transition"
          >
            Salir
          </button>
        </section>
      ) : (
        <>
          <section className="border p-6 rounded-xl shadow-sm bg-white space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  Gestionar Preguntas (CDU 020)
                </h2>
                <p className="text-xs text-gray-500">
                  Actor: Consultor · Búsqueda por Competencia, Factor y Nombre
                  de Pregunta
                </p>
              </div>

              <button
                type="button"
                onClick={salirSinGuardar}
                className="bg-gray-200 text-gray-800 px-3.5 py-2 rounded-lg text-sm font-medium hover:bg-gray-300 transition"
              >
                Salir
              </button>
            </div>

            <form onSubmit={buscarPreguntas} className="space-y-4">
              <div className="grid sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1 text-gray-800">
                    Competencia
                  </label>
                  <input
                    type="text"
                    value={criterios.competencia}
                    onChange={(e) =>
                      setCriterios((prev) => ({
                        ...prev,
                        competencia: e.target.value,
                      }))
                    }
                    placeholder="Ej: Comunicación"
                    className="w-full border p-2 rounded text-black bg-white"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1 text-gray-800">
                    Factor
                  </label>
                  <input
                    type="text"
                    value={criterios.factor}
                    onChange={(e) =>
                      setCriterios((prev) => ({
                        ...prev,
                        factor: e.target.value,
                      }))
                    }
                    placeholder="Ej: Escucha activa"
                    className="w-full border p-2 rounded text-black bg-white"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1 text-gray-800">
                    Nombre de Pregunta
                  </label>
                  <input
                    type="text"
                    value={criterios.nombre}
                    onChange={(e) =>
                      setCriterios((prev) => ({
                        ...prev,
                        nombre: e.target.value,
                      }))
                    }
                    placeholder="Ej: Parafrasea al interlocutor"
                    className="w-full border p-2 rounded text-black bg-white"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  type="submit"
                  disabled={buscando}
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition disabled:opacity-50"
                >
                  {buscando ? "Buscando..." : "Buscar"}
                </button>

                <button
                  type="button"
                  onClick={abrirNuevo}
                  className="bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-emerald-700 transition"
                >
                  Nuevo
                </button>
              </div>
            </form>

            {error && (
              <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-800">
                {error}
              </div>
            )}

            {aviso && (
              <div className="p-3 rounded-lg bg-blue-50 border border-blue-200 text-sm text-blue-900">
                {aviso}
              </div>
            )}
          </section>

          {subflujo !== null && (
            <section className="border p-6 rounded-xl shadow-sm bg-white space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-lg font-bold text-gray-900">
                  {subflujo === "CU021"
                    ? "CU021 – Dar alta Pregunta"
                    : "CU022 – Modificar Pregunta"}
                </h3>
                <span className="text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200 px-2.5 py-0.5 rounded-full">
                  {subflujo === "CU021" ? "«extend» CU021" : "«include» CU022"}
                </span>
              </div>

              {subflujo === "CU021" && creadaNombre !== null ? (
                <div className="p-4 rounded-lg bg-emerald-50 border border-emerald-200 space-y-3">
                  <p className="text-sm font-medium text-emerald-950">
                    ¿Desea cargar otra pregunta?
                  </p>
                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={cargarOtraPregunta}
                      className="bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-emerald-700 transition"
                    >
                      SI
                    </button>
                    <button
                      type="button"
                      onClick={finalizarAltaPregunta}
                      className="bg-gray-200 text-gray-800 px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-300 transition"
                    >
                      NO
                    </button>
                    <button
                      type="button"
                      onClick={salirSinGuardar}
                      className="bg-gray-200 text-gray-800 px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-300 transition"
                    >
                      Cancelar
                    </button>
                  </div>
                </div>
              ) : (
                <form
                  onSubmit={confirmarSubflujo}
                  noValidate
                  className="space-y-4"
                >
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-1 text-gray-800">
                        Competencia
                      </label>
                      {subflujo === "CU022" ? (
                        <input
                          type="text"
                          value={obtenerNombreCompetencia(
                            Number(formCompetenciaId)
                          )}
                          readOnly
                          disabled
                          className="w-full border p-2 rounded text-gray-700 bg-gray-100 cursor-not-allowed"
                        />
                      ) : (
                        <select
                          value={formCompetenciaId}
                          onChange={(e) =>
                            cambiarCompetenciaForm(e.target.value)
                          }
                          className="w-full border p-2 rounded text-black bg-white"
                        >
                          <option value="">Seleccionar competencia...</option>
                          {competenciasActivas.map((c) => (
                            <option key={c.id} value={String(c.id)}>
                              {c.codigo} - {c.nombre}
                            </option>
                          ))}
                        </select>
                      )}
                      <FieldError messages={erroresCampo.competencia} />
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-1 text-gray-800">
                        Factor
                      </label>
                      {subflujo === "CU022" ? (
                        <input
                          type="text"
                          value={obtenerNombreFactor(Number(formFactorId))}
                          readOnly
                          disabled
                          className="w-full border p-2 rounded text-gray-700 bg-gray-100 cursor-not-allowed"
                        />
                      ) : (
                        <select
                          value={formFactorId}
                          onChange={(e) => setFormFactorId(e.target.value)}
                          disabled={formCompetenciaId === ""}
                          className="w-full border p-2 rounded text-black bg-white disabled:opacity-50"
                        >
                          <option value="">Seleccionar factor...</option>
                          {factoresDeCompetenciaForm.map((f) => (
                            <option key={f.id} value={String(f.id)}>
                              {f.codigo} - {f.nombre}
                            </option>
                          ))}
                        </select>
                      )}
                      <FieldError messages={erroresCampo.factor} />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1 text-gray-800">
                      Nombre de Pregunta
                    </label>
                    <input
                      ref={nombreInputRef}
                      type="text"
                      value={formNombre}
                      onChange={(e) =>
                        setFormNombre(e.target.value.toUpperCase())
                      }
                      placeholder="EJ: PARAFRASEO PREVIO"
                      className="w-full border p-2 rounded text-black bg-white uppercase"
                    />
                    <FieldError messages={erroresCampo.nombre} />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1 text-gray-800">
                      Pregunta
                    </label>
                    <textarea
                      rows={2}
                      value={formPregunta}
                      onChange={(e) =>
                        setFormPregunta(e.target.value.toUpperCase())
                      }
                      placeholder="EJ: ¿CONFIRMA LO QUE ENTENDIÓ ANTES DE RESPONDER?"
                      className="w-full border p-2 rounded text-black bg-white uppercase"
                    />
                    <FieldError messages={erroresCampo.pregunta} />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1 text-gray-800">
                      Descripción (Opcional)
                    </label>
                    <textarea
                      rows={2}
                      value={formDescripcion}
                      onChange={(e) =>
                        setFormDescripcion(e.target.value.toUpperCase())
                      }
                      className="w-full border p-2 rounded text-black bg-white uppercase"
                    />
                    <FieldError messages={erroresCampo.descripcion} />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1 text-gray-800">
                      Opción de Respuesta
                    </label>
                    <select
                      value={formOpcionRespuestaId}
                      onChange={(e) =>
                        cambiarOpcionRespuestaForm(e.target.value)
                      }
                      className="w-full border p-2 rounded text-black bg-white"
                    >
                      <option value="">Seleccionar opción de respuesta...</option>
                      {gruposOpciones.map((g) => (
                        <option key={g.id} value={g.id}>
                          {g.nombre}
                        </option>
                      ))}
                    </select>
                    <FieldError messages={erroresCampo.respuesta} />
                  </div>

                  {formOpcionesPonderadas.length > 0 && (
                    <div className="overflow-x-auto bg-white rounded-lg border">
                      <table className="w-full text-left text-sm">
                        <thead className="bg-gray-50 border-b text-gray-700">
                          <tr>
                            <th className="p-2.5 font-semibold">Orden</th>
                            <th className="p-2.5 font-semibold">Descripción</th>
                            <th className="p-2.5 font-semibold">Ponderación</th>
                          </tr>
                        </thead>
                        <tbody>
                          {formOpcionesPonderadas.map((op) => (
                            <tr
                              key={op.orden}
                              className="border-b last:border-b-0"
                            >
                              <td className="p-2.5 text-gray-700">
                                {op.orden}
                              </td>
                              <td className="p-2.5 text-gray-900">
                                {op.descripcion}
                              </td>
                              <td className="p-2.5 w-32">
                                <input
                                  type="number"
                                  min={0}
                                  step={1}
                                  value={op.ponderacion}
                                  onChange={(e) =>
                                    cambiarPonderacionOpcion(
                                      op.orden,
                                      e.target.value
                                    )
                                  }
                                  className="w-full border p-1.5 rounded text-black bg-white"
                                />
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                      <p className="px-3 py-2 text-xs text-gray-600 bg-gray-50 border-t">
                        Suma actual:{" "}
                        <strong>
                          {formOpcionesPonderadas.reduce(
                            (acc, op) => acc + op.ponderacion,
                            0
                          )}
                        </strong>{" "}
                        / 10 puntos
                      </p>
                    </div>
                  )}
                  <FieldError messages={erroresCampo.ponderaciones} />

                  {erroresGenerales.length > 0 && (
                    <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-800">
                      <ul className="list-disc pl-5 space-y-1">
                        {erroresGenerales.map((msg) => (
                          <li key={msg}>{msg}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  <div className="flex flex-wrap gap-3">
                    <button
                      type="submit"
                      className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition"
                    >
                      Aceptar
                    </button>

                    <button
                      type="button"
                      onClick={salirSinGuardar}
                      className="bg-gray-200 text-gray-800 px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-300 transition"
                    >
                      Cancelar
                    </button>
                  </div>
                </form>
              )}
            </section>
          )}

<section className="bg-gray-100 p-5 rounded-xl space-y-4 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-bold text-lg text-gray-800">
                Resultados de búsqueda
              </h3>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={abrirModificar}
                  disabled={!preguntaSeleccionada}
                  className="text-xs font-semibold bg-amber-100 text-amber-900 hover:bg-amber-200 disabled:opacity-40 px-3 py-1.5 rounded transition"
                >
                  Modificar
                </button>

                <button
                  type="button"
                  onClick={eliminarSeleccionada}
                  disabled={!preguntaSeleccionada}
                  className="text-xs font-semibold bg-red-100 text-red-800 hover:bg-red-200 disabled:opacity-40 px-3 py-1.5 rounded transition"
                >
                  Eliminar
                </button>
              </div>
            </div>

            {preguntaAEliminar && (
              <div className="p-4 rounded-lg bg-red-50 border border-red-200 space-y-3">
                <p className="text-sm font-medium text-red-950">
                  Los datos de la pregunta {preguntaAEliminar.nombre} serán
                  eliminados del sistema
                </p>
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={confirmarEliminacion}
                    className="bg-red-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-red-700 transition"
                  >
                    ELIMINAR
                  </button>
                  <button
                    type="button"
                    onClick={cancelarEliminacion}
                    className="bg-gray-200 text-gray-800 px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-300 transition"
                  >
                    CANCELAR
                  </button>
                </div>
              </div>
            )}

            {cartelEliminada && (
              <div
                onClick={() => setCartelEliminada(null)}
                className="p-4 rounded-lg bg-emerald-50 border border-emerald-200 space-y-1 cursor-pointer"
              >
                <p className="text-sm font-medium text-emerald-950">
                  {cartelEliminada}
                </p>
                <p className="text-xs text-emerald-800">
                  Presioná cualquier tecla para continuar.
                </p>
              </div>
            )}

            {criteriosAplicados === null ? (
              <p className="text-sm text-gray-500 italic">
                {buscando
                  ? "Buscando preguntas..."
                  : "Ingresá al menos un criterio y presioná Buscar, o presioná Nuevo."}
              </p>
            ) : resultados.length === 0 ? (
              <MensajeInformativo>
                No se encontraron preguntas que coincidan con los criterios
                ingresados.
              </MensajeInformativo>
            ) : (
              <div className="overflow-x-auto bg-white rounded-lg border">
                <table className="w-full text-left text-sm">
                  <thead className="bg-gray-50 border-b text-gray-700">
                    <tr>
                      <th className="p-3 font-semibold">Competencia</th>
                      <th className="p-3 font-semibold">Factor</th>
                      <th className="p-3 font-semibold">Pregunta</th>
                    </tr>
                  </thead>
                  <tbody>
                    {resultados.map((pregunta) => {
                      const seleccionada = pregunta.id === seleccionadaId;
                      return (
                        <tr
                          key={pregunta.id}
                          onClick={() => {
                            setSeleccionadaId(pregunta.id);
                            if (subflujo === "CU022") limpiarSubflujo();
                          }}
                          className={`border-b last:border-b-0 cursor-pointer transition ${
                            seleccionada ? "bg-blue-50" : "hover:bg-gray-50"
                          }`}
                        >
                          <td className="p-3 text-gray-800">
                            {obtenerNombreCompetencia(pregunta.competenciaId)}
                          </td>
                          <td className="p-3 text-gray-800">
                            {obtenerNombreFactor(pregunta.factorId)}
                          </td>
                          <td className="p-3 font-medium text-gray-900">
                            {pregunta.nombre}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}