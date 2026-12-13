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
  const [iniciado, setIniciado] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [preguntasFaltantes, setPreguntasFaltantes] = useState<number[]>([]);

  const bloqueActual =
    cuestionario.bloques.find((bloque) => !bloque.completado) ?? null;
  const completado = cuestionario.bloques.length > 0 && bloqueActual === null;

  const enviarBloque = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bloqueActual) return;

    const faltantes = bloqueActual.items.filter(
      (item) =>
        !respuestas[item.idPregunta] && item.opcionSeleccionada === null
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

    const parametros = new URLSearchParams();
    parametros.set("id_candidato", String(cuerpo.id_candidato));
    parametros.set("id_puesto", String(cuerpo.id_puesto));
    cuerpo.items.forEach((item, index) => {
      parametros.set(`items[${index}].idpregunta`, String(item.idpregunta));
      parametros.set(`items[${index}].NroBloque`, String(item.NroBloque));
      parametros.set(`items[${index}].opcion`, String(item.opcion));
    });

    setGuardando(true);
    setError(null);
    setPreguntasFaltantes([]);
    try {
      const actualizado = await backendJson<CuestionarioDto>(
        `/cuestionario/${cuestionario.idCuestionario}/editar`,
        token,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8",
          },
          body: parametros,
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
            Volver al inicio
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
            Volver al inicio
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
            Cancelar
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
                  (item.opcionSeleccionada === null
                    ? ""
                    : String(item.opcionSeleccionada))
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
            {guardando ? "Guardando..." : "Guardar bloque"}
          </button>
          <button
            type="button"
            onClick={onSalir}
            disabled={guardando}
            className="ml-3 bg-gray-200 text-gray-800 font-semibold px-5 py-2.5 rounded-lg disabled:opacity-50"
          >
            Cancelar
          </button>
        </form>
      )}
    </section>
  );
}
