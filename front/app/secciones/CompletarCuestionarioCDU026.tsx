"use client";

import { useState } from "react";
import {
  backendJson,
  type CuestionarioDto,
  type RespuestaCuestionarioDto,
} from "../../modelos/backend-api";
import { ErrorFeedback, FieldError } from "./form-errors";

interface CompletarCuestionarioProps {
  cuestionario: CuestionarioDto;
  token: string;
  onSalir: () => void;
}

export default function CompletarCuestionarioCDU026({
  cuestionario: cuestionarioInicial,
  token,
  onSalir,
}: CompletarCuestionarioProps) {
  const [cuestionario, setCuestionario] =
    useState<CuestionarioDto>(cuestionarioInicial);
  const [respuestas, setRespuestas] = useState<Record<number, string>>({});
  const [iniciado, setIniciado] = useState(() =>
    cuestionarioInicial.bloques.some((bloque) => bloque.completado)
  );
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [preguntasFaltantes, setPreguntasFaltantes] = useState<number[]>([]);

  const totalBloques = cuestionario.bloques.length;
  const bloquesCompletados = cuestionario.bloques.filter(
    (bloque) => bloque.completado
  ).length;
  const progreso =
    totalBloques === 0
      ? 0
      : Math.round((bloquesCompletados / totalBloques) * 100);
  const bloqueActual =
    cuestionario.bloques.find((bloque) => !bloque.completado) ?? null;
  const completado = cuestionario.bloques.length > 0 && bloqueActual === null;
  const esUltimoBloque =
    bloqueActual !== null &&
    !cuestionario.bloques.some(
      (bloque) =>
        bloque.numero > bloqueActual.numero && !bloque.completado
    );

  const enviarBloque = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bloqueActual || guardando) return;

    const faltantes = bloqueActual.items.filter(
      (item) => {
        const respuesta =
          respuestas[item.idPregunta] ?? item.opcionSeleccionada;
        return (
          respuesta === null ||
          respuesta === "" ||
          Number(respuesta) <= 0
        );
      }
    );
    if (faltantes.length > 0) {
      setPreguntasFaltantes(faltantes.map((item) => item.idPregunta));
      return;
    }

    const cuerpo: RespuestaCuestionarioDto = {
      id_candidato: cuestionario.idCandidato,
      id_puesto: cuestionario.idPuesto,
      items: bloqueActual.items.map((item) => ({
        idpregunta: item.idPregunta,
        NroBloque: bloqueActual.numero,
        opcion: Number(
          respuestas[item.idPregunta] ?? item.opcionSeleccionada
        ),
      })),
    };

    setGuardando(true);
    setError(null);
    setPreguntasFaltantes([]);
    try {
      const actualizado = await backendJson<CuestionarioDto>(
        `/cuestionario/${cuestionario.idCuestionario}/editar`,
        token,
        {
          method: "PATCH",
          body: JSON.stringify(cuerpo),
        }
      );
      setCuestionario(actualizado);
      setRespuestas({});
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "No se pudo guardar el bloque del cuestionario."
      );
    } finally {
      setGuardando(false);
    }
  };

  return (
    <section className="max-w-3xl mx-auto border p-6 rounded-xl shadow-sm bg-white space-y-5">
      <div className="space-y-2">
        <div className="flex items-center justify-between text-sm font-medium text-gray-700">
          <span>Progreso del cuestionario</span>
          <span>
            {progreso}% ({bloquesCompletados} de {totalBloques} bloques)
          </span>
        </div>
        <div
          className="h-3 w-full overflow-hidden rounded-full bg-blue-100"
          role="progressbar"
          aria-label="Progreso del cuestionario"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progreso}
          aria-valuetext={`${bloquesCompletados} de ${totalBloques} bloques completados`}
        >
          <div
            className="h-full rounded-full bg-blue-600 transition-all duration-300"
            style={{ width: `${progreso}%` }}
          />
        </div>
      </div>

      <ErrorFeedback
        errors={[
          ...(preguntasFaltantes.length
            ? ["Respondé todas las preguntas del bloque para continuar."]
            : []),
          ...(error ? [error] : []),
        ]}
      />
      <div className="border-b pb-3">
        <span className="text-xs font-bold uppercase tracking-wider text-purple-700 bg-purple-100 px-2.5 py-0.5 rounded-full">
          Cuestionario asignado
        </span>
        <h2 className="text-xl font-bold text-gray-900 mt-2">
          {completado
            ? "Cuestionario completado"
            : bloqueActual
              ? `Bloque ${bloqueActual.numero}`
              : "Cuestionario"}
        </h2>
      </div>

      {completado ? (
        <div className="space-y-4">
          <p className="text-sm text-emerald-800">
            Tus respuestas se guardaron correctamente.
          </p>
          <button
            type="button"
            onClick={onSalir}
            className="bg-gray-200 text-gray-800 font-semibold px-5 py-2.5 rounded-lg"
          >
            Cerrar sesión
          </button>
        </div>
      ) : !bloqueActual ? (
        <div className="space-y-4">
          <p className="text-sm text-gray-600">
            Este cuestionario no contiene bloques para responder.
          </p>
          <button
            type="button"
            onClick={onSalir}
            className="bg-gray-200 text-gray-800 font-semibold px-5 py-2.5 rounded-lg"
          >
            Cerrar sesión
          </button>
        </div>
      ) : !iniciado ? (
        <div className="space-y-4">
          <p className="text-sm text-gray-700">
            Respondé todas las preguntas de cada bloque. Al guardar, las
            respuestas se enviarán al sistema y podrás continuar con el bloque
            siguiente.
          </p>
          <button
            type="button"
            onClick={() => setIniciado(true)}
            className="bg-purple-600 text-white font-semibold px-5 py-2.5 rounded-lg hover:bg-purple-700"
          >
            Comenzar
          </button>
          <button
            type="button"
            onClick={onSalir}
            className="ml-3 bg-gray-200 text-gray-800 font-semibold px-5 py-2.5 rounded-lg"
          >
            Salir
          </button>
        </div>
      ) : (
        <form onSubmit={enviarBloque} className="space-y-5">
          {bloqueActual.items.map((item, index) => (
            <div key={item.idPregunta}>
              <label className="block text-sm font-medium text-gray-800 mb-1">
                {index + 1}. {item.pregunta || item.titulo}
              </label>
              {item.descripcion && (
                <p className="text-sm text-gray-600 mb-2">{item.descripcion}</p>
              )}
              <select
                value={
                  respuestas[item.idPregunta] ??
                  (item.opcionSeleccionada !== null &&
                  item.opcionSeleccionada > 0
                    ? String(item.opcionSeleccionada)
                    : "")
                }
                onChange={(e) =>
                  {
                    setRespuestas((prev) => ({
                      ...prev,
                      [item.idPregunta]: e.target.value,
                    }));
                    setPreguntasFaltantes((prev) =>
                      prev.filter((id) => id !== item.idPregunta)
                    );
                  }
                }
                className="w-full border p-2 rounded text-black bg-white"
              >
                <option value="">Seleccionar respuesta...</option>
                {item.opciones.map((opcion) => (
                  <option key={opcion.fila} value={String(opcion.fila)}>
                    {opcion.descripcion}
                  </option>
                ))}
              </select>
              <FieldError
                messages={
                  preguntasFaltantes.includes(item.idPregunta)
                    ? ["Respondé esta pregunta para continuar."]
                    : []
                }
              />
            </div>
          ))}

          {preguntasFaltantes.length > 0 && (
            <p
              className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800"
              role="alert"
            >
              Respondé todas las preguntas del bloque antes de continuar.
            </p>
          )}

          {error && (
            <p className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-800">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={guardando}
            className="bg-purple-600 text-white font-semibold px-5 py-2.5 rounded-lg hover:bg-purple-700 disabled:opacity-50"
          >
            {guardando
              ? "Guardando bloque..."
              : esUltimoBloque
                ? "Finalizar"
                : "Guardar bloque"}
          </button>
          <button
            type="button"
            onClick={onSalir}
            disabled={guardando}
            className="ml-3 bg-gray-200 text-gray-800 font-semibold px-5 py-2.5 rounded-lg disabled:opacity-50"
          >
            Salir del cuestionario
          </button>
        </form>
      )}
    </section>
  );
}
