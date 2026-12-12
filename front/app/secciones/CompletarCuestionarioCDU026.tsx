"use client";

import { useState } from "react";
import { Candidato } from "./GestionarCandidatosCDU002";
import type { Pregunta } from "./GestionarPreguntasCDU020";

export type EstadoCuestionarioCDU026 =
  | "Activo"
  | "En Proceso"
  | "Completo"
  | "Incompleto"
  | "Sin Contestar";

interface CompletarCuestionarioProps {
  candidatos: Candidato[];
  preguntas?: Pregunta[];
  maxAccesos?: number;
  onEnviarCuestionario: (candidatoId: number, respuestasResumen: string) => void;
  onSalir?: () => void;
}

interface ItemWizard {
  id: string;
  factorId: number;
  enunciado: string;
  opciones: { orden: number; descripcion: string; ponderacion: number }[];
}

interface SesionCuestionario {
  estado: EstadoCuestionarioCDU026;
  accesos: number;
  fechaInicio?: string;
  fechaEstado?: string;
  bloques: ItemWizard[][];
  bloqueActual: number;
  respuestas: Record<string, string>;
}

const ITEMS_RESPALDO: ItemWizard[] = [
  {
    id: "respaldo-1",
    factorId: -1,
    enunciado:
      "¿Cuál es tu experiencia principal relacionada con el puesto?",
    opciones: [],
  },
  {
    id: "respaldo-2",
    factorId: -2,
    enunciado: "¿Qué te motiva a postularte a esta búsqueda?",
    opciones: [],
  },
  {
    id: "respaldo-3",
    factorId: -2,
    enunciado: "Disponibilidad horaria e incorporación",
    opciones: [],
  },
];

function armarBloquesWizard(preguntas: Pregunta[]): ItemWizard[][] {
  const activas = preguntas.filter((p) => p.estado === "Activa");
  const porFactor = new Map<number, Pregunta[]>();

  for (const p of activas) {
    const grupo = porFactor.get(p.factorId) ?? [];
    grupo.push(p);
    porFactor.set(p.factorId, grupo);
  }

  // Paso 3: factores con al menos 2 preguntas, elegidas al azar
  const elegibles: ItemWizard[] = [];
  for (const [factorId, lista] of porFactor.entries()) {
    if (lista.length < 2) continue;
    const mezcladas = [...lista].sort(() => Math.random() - 0.5);
    for (const p of mezcladas) {
      elegibles.push({
        id: `preg-${p.id}`,
        factorId,
        enunciado: p.pregunta ?? p.nombre,
        opciones: [...(p.opcionesPonderadas ?? [])].sort(
          (a, b) => a.orden - b.orden
        ),
      });
    }
  }

  const base =
    elegibles.length > 0
      ? elegibles
      : activas.length > 0
      ? activas.map((p) => ({
          id: `preg-${p.id}`,
          factorId: p.factorId,
          enunciado: p.pregunta ?? p.nombre,
          opciones: [...(p.opcionesPonderadas ?? [])].sort(
            (a, b) => a.orden - b.orden
          ),
        }))
      : ITEMS_RESPALDO;

  // 2 preguntas por bloque (paso del wizard)
  const bloques: ItemWizard[][] = [];
  for (let i = 0; i < base.length; i += 2) {
    bloques.push(base.slice(i, i + 2));
  }
  return bloques;
}

export default function CompletarCuestionarioCDU026({
  candidatos,
  preguntas = [],
  maxAccesos = 3,
  onEnviarCuestionario,
  onSalir,
}: CompletarCuestionarioProps) {
  const candidatosActivos = candidatos.filter((c) => c.estado === "Activo");

  const [candidatoId, setCandidatoId] = useState<number>(
    candidatosActivos[0]?.id ?? 0
  );
  const [sesiones, setSesiones] = useState<Record<number, SesionCuestionario>>(
    {}
  );
  const [pantalla, setPantalla] = useState<"instrucciones" | "wizard">(
    "instrucciones"
  );
  const [errores, setErrores] = useState<string[]>([]);
  const [aviso, setAviso] = useState<string | null>(null);

  const sesionActual: SesionCuestionario = sesiones[candidatoId] ?? {
    estado: "Activo",
    accesos: 0,
    bloques: [],
    bloqueActual: 0,
    respuestas: {},
  };

  // <-- Acá va la Parte 2 (transiciones 1.A, 1.B, 1.C, 2.A y pasos 3–8)
  const actualizarSesion = (
    id: number,
    updater: (prev: SesionCuestionario) => SesionCuestionario
  ) => {
    setSesiones((prev) => {
      const base: SesionCuestionario = prev[id] ?? {
        estado: "Activo",
        accesos: 0,
        bloques: [],
        bloqueActual: 0,
        respuestas: {},
      };
      return { ...prev, [id]: updater(base) };
    });
  };

  const cambiarCandidato = (nuevoId: number) => {
    setCandidatoId(nuevoId);
    setPantalla("instrucciones");
    setErrores([]);
    setAviso(null);
  };

  // Paso 2 + Precondición accesos + 1.C (reanudar "En Proceso")
  const aceptarInstrucciones = () => {
    if (!candidatoId) {
      setErrores(["Seleccioná un candidato activo."]);
      return;
    }

    if (
      sesionActual.estado !== "Activo" &&
      sesionActual.estado !== "En Proceso"
    ) {
      setErrores([
        `El cuestionario se encuentra en estado "${sesionActual.estado}" y no puede completarse.`,
      ]);
      return;
    }

    const nuevoAcceso = sesionActual.accesos + 1;
    const ahora = new Date().toLocaleString("es-AR");

    // Precondición: superó cantidad máxima de accesos -> "Incompleto"
    if (nuevoAcceso > maxAccesos) {
      actualizarSesion(candidatoId, (prev) => ({
        ...prev,
        accesos: nuevoAcceso,
        estado: "Incompleto",
        fechaEstado: ahora,
      }));
      setPantalla("instrucciones");
      setErrores([
        `Superaste la cantidad máxima de accesos (${maxAccesos}). El cuestionario pasó a estado "Incompleto".`,
      ]);
      return;
    }

    setErrores([]);
    setAviso(null);

    // 1.C: ya estaba "En Proceso" -> conserva bloques y retoma en bloqueActual
    if (sesionActual.estado === "En Proceso" && sesionActual.bloques.length > 0) {
      actualizarSesion(candidatoId, (prev) => ({
        ...prev,
        accesos: nuevoAcceso,
      }));
      setPantalla("wizard");
      return;
    }

    // Paso 3: armar cuestionario idéntico para futuros reingresos -> "En Proceso"
    const bloques = armarBloquesWizard(preguntas);
    actualizarSesion(candidatoId, (prev) => ({
      ...prev,
      accesos: nuevoAcceso,
      estado: "En Proceso",
      fechaInicio: prev.fechaInicio ?? ahora,
      bloques,
      bloqueActual: 0,
    }));
    setPantalla("wizard");
  };

  // 2.A: Cancelar en instrucciones -> termina el CU
  const cancelarInstrucciones = () => {
    setErrores([]);
    setAviso(null);
    setPantalla("instrucciones");
    onSalir?.();
  };

  // 1.A: superó tiempo máximo para completar -> "Incompleto" + fecha/hora
  const simularVencimientoCompletar = () => {
    if (!candidatoId) return;
    const ahora = new Date().toLocaleString("es-AR");
    actualizarSesion(candidatoId, (prev) => ({
      ...prev,
      estado: "Incompleto",
      fechaEstado: ahora,
    }));
    setPantalla("instrucciones");
    setErrores([]);
    setAviso(
      `Tiempo máximo para completar superado (${ahora}). El cuestionario pasó a estado "Incompleto".`
    );
  };

  // 1.B: superó tiempo máximo en estado Activo -> "Sin Contestar" + fecha/hora
  const simularVencimientoActivo = () => {
    if (!candidatoId) return;
    const ahora = new Date().toLocaleString("es-AR");
    actualizarSesion(candidatoId, (prev) => ({
      ...prev,
      estado: "Sin Contestar",
      fechaEstado: ahora,
    }));
    setPantalla("instrucciones");
    setErrores([]);
    setAviso(
      `Tiempo máximo en estado Activo superado (${ahora}). El cuestionario pasó a estado "Sin Contestar".`
    );
  };

  const cambiarRespuesta = (itemId: string, valor: string) => {
    if (!candidatoId) return;
    actualizarSesion(candidatoId, (prev) => ({
      ...prev,
      respuestas: { ...prev.respuestas, [itemId]: valor },
    }));
  };

  // Pasos 5, 6, 6.A, 7, 8 y 8.A
  const avanzarBloque = (e: React.FormEvent) => {
    e.preventDefault();
    const bloque = sesionActual.bloques[sesionActual.bloqueActual] ?? [];

    // 6.A: indicar qué preguntas faltan sin perder las ya respondidas
    const faltantes = bloque
      .filter((item) => !(sesionActual.respuestas[item.id] ?? "").trim())
      .map((item) => `Falta responder: ${item.enunciado}`);

    if (faltantes.length > 0) {
      setErrores(faltantes);
      return;
    }

    setErrores([]);
    const esUltimo =
      sesionActual.bloqueActual >= sesionActual.bloques.length - 1;

    // 8.A: quedan más bloques -> guarda progreso y avanza al siguiente
    if (!esUltimo) {
      actualizarSesion(candidatoId, (prev) => ({
        ...prev,
        bloqueActual: prev.bloqueActual + 1,
      }));
      return;
    }

    // Paso 8: último paso -> calcular resumen, pasar a "Completo"
    const todosLosItems = sesionActual.bloques.flat();
    let puntajeTotal = 0;
    const detalle = todosLosItems.map((item) => {
      const valor = (sesionActual.respuestas[item.id] ?? "").trim();
      const opcion = item.opciones.find((o) => String(o.orden) === valor);
      if (opcion) {
        puntajeTotal += opcion.ponderacion;
        return `${item.enunciado}: ${opcion.descripcion} (${opcion.ponderacion} pts)`;
      }
      return `${item.enunciado}: ${valor}`;
    });

    const ahora = new Date().toLocaleString("es-AR");
    actualizarSesion(candidatoId, (prev) => ({
      ...prev,
      estado: "Completo",
      fechaEstado: ahora,
    }));

    const resumen = `Cuestionario CDU026 completado | Puntaje: ${puntajeTotal} | ${detalle.join(
      " | "
    )}`;
    onEnviarCuestionario(Number(candidatoId), resumen);
    setPantalla("instrucciones");
    setAviso("El Cuestionario ha sido completado con éxito.");
  };

  // Salir a mitad del wizard deja estado "En Proceso" para demostrar 1.C
  const pausarYVolverAInstrucciones = () => {
    setErrores([]);
    setPantalla("instrucciones");
    setAviso(
      "Progreso guardado en estado \"En Proceso\". Al presionar Aceptar retomás en el bloque pendiente."
    );
  };

  // <-- Acá va la Parte 3 (JSX y cierre)
  const bloqueVisible = sesionActual.bloques[sesionActual.bloqueActual] ?? [];
  const esUltimoBloque =
    sesionActual.bloques.length > 0 &&
    sesionActual.bloqueActual >= sesionActual.bloques.length - 1;

  return (
    <section className="max-w-2xl mx-auto border p-6 rounded-xl shadow-sm bg-white space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-purple-700 bg-purple-100 px-2.5 py-0.5 rounded-full">
            Actor: Candidato • uc Evaluaciones
          </span>
          <h2 className="text-xl font-bold text-gray-900 mt-2">
            {pantalla === "instrucciones"
              ? "Cuestionario – Instrucciones"
              : `Cuestionario — Bloque ${sesionActual.bloqueActual + 1} de ${
                  sesionActual.bloques.length
                }`}
          </h2>
        </div>

        <span className="text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200 px-2.5 py-0.5 rounded-full">
          CDU026 · {sesionActual.estado}
        </span>
      </div>

      {candidatosActivos.length === 0 ? (
        <p className="text-sm text-gray-500 italic">
          No hay candidatos activos registrados para completar el cuestionario.
        </p>
      ) : pantalla === "instrucciones" ? (
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Identificate como Candidato
            </label>
            <select
              value={candidatoId}
              onChange={(e) => cambiarCandidato(Number(e.target.value))}
              className="w-full border p-2 rounded text-black bg-white"
            >
              {candidatosActivos.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nombre} — Postulante a {c.puesto}
                </option>
              ))}
            </select>
          </div>

          <div className="p-4 rounded-lg bg-gray-50 border text-sm text-gray-800 space-y-1.5">
            <p className="font-semibold text-gray-900">
              Instrucciones antes de comenzar
            </p>
            <p>
              Respondé todas las preguntas de cada bloque para avanzar. Si salís
              con el cuestionario en proceso, retomás en el bloque pendiente.
            </p>
            <p className="text-xs text-gray-600">
              Estado: <strong>{sesionActual.estado}</strong> · Accesos:{" "}
              <strong>
                {sesionActual.accesos}/{maxAccesos}
              </strong>
              {sesionActual.fechaEstado
                ? ` · Último cambio: ${sesionActual.fechaEstado}`
                : ""}
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={aceptarInstrucciones}
              className="bg-purple-600 text-white font-semibold px-5 py-2.5 rounded-lg hover:bg-purple-700 transition"
            >
              Aceptar
            </button>

            <button
              type="button"
              onClick={cancelarInstrucciones}
              className="bg-gray-200 text-gray-800 font-medium px-4 py-2.5 rounded-lg hover:bg-gray-300 transition"
            >
              Cancelar
            </button>
          </div>

          <div className="pt-3 border-t border-dashed flex flex-wrap gap-2">
            <button
              type="button"
              onClick={simularVencimientoCompletar}
              className="text-xs font-medium bg-amber-100 text-amber-900 hover:bg-amber-200 px-3 py-1.5 rounded transition"
            >
              Simular 1.A (venció al completar)
            </button>

            <button
              type="button"
              onClick={simularVencimientoActivo}
              className="text-xs font-medium bg-red-100 text-red-900 hover:bg-red-200 px-3 py-1.5 rounded transition"
            >
              Simular 1.B (venció en Activo)
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={avanzarBloque} noValidate className="space-y-4">
          {bloqueVisible.map((item, idx) => (
            <div key={item.id}>
              <label className="block text-sm font-medium text-gray-800 mb-1">
                {idx + 1}. {item.enunciado}
              </label>

              {item.opciones.length > 0 ? (
                <select
                  value={sesionActual.respuestas[item.id] ?? ""}
                  onChange={(e) => cambiarRespuesta(item.id, e.target.value)}
                  className="w-full border p-2 rounded text-black bg-white"
                >
                  <option value="">Seleccionar respuesta...</option>
                  {item.opciones.map((op) => (
                    <option key={op.orden} value={String(op.orden)}>
                      {op.descripcion}
                    </option>
                  ))}
                </select>
              ) : (
                <textarea
                  rows={2}
                  value={sesionActual.respuestas[item.id] ?? ""}
                  onChange={(e) => cambiarRespuesta(item.id, e.target.value)}
                  placeholder="Escribí tu respuesta..."
                  className="w-full border p-2 rounded text-black bg-white"
                />
              )}
            </div>
          ))}

          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="submit"
              className="bg-purple-600 text-white font-semibold px-5 py-2.5 rounded-lg hover:bg-purple-700 transition"
            >
              {esUltimoBloque ? "Finalizar" : "Siguiente"}
            </button>

            <button
              type="button"
              onClick={pausarYVolverAInstrucciones}
              className="bg-gray-200 text-gray-800 font-medium px-4 py-2.5 rounded-lg hover:bg-gray-300 transition"
            >
              Guardar y salir
            </button>
          </div>
        </form>
      )}

      {errores.length > 0 && (
        <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-800">
          <ul className="list-disc pl-5 space-y-1">
            {errores.map((msg) => (
              <li key={msg}>{msg}</li>
            ))}
          </ul>
        </div>
      )}

      {aviso && (
        <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-sm text-emerald-950">
          {aviso}
        </div>
      )}
    </section>
  );
}