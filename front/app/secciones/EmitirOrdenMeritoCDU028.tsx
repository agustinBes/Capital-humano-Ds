"use client";

import { useEffect, useState } from "react";
import {
  ErrorFeedback,
  FieldError,
  mapErrorsToFields,
} from "./form-errors";
import type {
  EvaluacionOrdenMeritoDto,
  PuestoOrdenMeritoDto,
} from "../../modelos/backend-api";

interface EmitirOrdenMeritoProps {
  onBuscarPuestos: (filtros: {
    codigo: string;
    puesto: string;
    empresa: string;
  }) => Promise<PuestoOrdenMeritoDto[]>;
  onObtenerEvaluaciones: (
    puestoId: number
  ) => Promise<EvaluacionOrdenMeritoDto[]>;
  onExportarReporte: (
    puestoId: number,
    cuestionarioIds: number[]
  ) => Promise<Blob>;
  onSalir: () => void;
}

interface CriteriosPuestoMerito {
  codigo: string;
  puesto: string;
  empresa: string;
}

const CRITERIOS_VACIOS: CriteriosPuestoMerito = {
  codigo: "",
  puesto: "",
  empresa: "",
};

function nombreArchivoReporte(): string {
  const fecha = new Date();
  const pad = (valor: number) => String(valor).padStart(2, "0");
  return `orden-merito-${fecha.getFullYear()}${pad(
    fecha.getMonth() + 1
  )}${pad(fecha.getDate())}_${pad(fecha.getHours())}${pad(
    fecha.getMinutes()
  )}.pdf`;
}

export default function EmitirOrdenMeritoCDU028({
  onBuscarPuestos,
  onObtenerEvaluaciones,
  onExportarReporte,
  onSalir,
}: EmitirOrdenMeritoProps) {
  const [criterios, setCriterios] =
    useState<CriteriosPuestoMerito>(CRITERIOS_VACIOS);
  const [puestosEncontrados, setPuestosEncontrados] = useState<
    PuestoOrdenMeritoDto[] | null
  >(null);
  const [puestoElegido, setPuestoElegido] =
    useState<PuestoOrdenMeritoDto | null>(null);
  const [evaluaciones, setEvaluaciones] = useState<EvaluacionOrdenMeritoDto[]>(
    []
  );
  const [seleccionados, setSeleccionados] = useState<number[]>([]);
  const [reportePdf, setReportePdf] = useState<Blob | null>(null);
  const [urlReporte, setUrlReporte] = useState<string | null>(null);
  const [buscando, setBuscando] = useState(false);
  const [cargandoEvaluaciones, setCargandoEvaluaciones] = useState(false);
  const [exportando, setExportando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const { fields: erroresCampo, general: erroresGenerales } =
    mapErrorsToFields(error ? [error] : [], {
      codigo: ["codigo", "código", "criterio de búsqueda"],
      puesto: ["puesto", "funcion", "función"],
      empresa: ["empresa"],
    });

  useEffect(() => {
    if (!reportePdf) {
      setUrlReporte(null);
      return;
    }

    const url = URL.createObjectURL(reportePdf);
    setUrlReporte(url);
    return () => URL.revokeObjectURL(url);
  }, [reportePdf]);

  const buscarPuestos = async (e: React.FormEvent) => {
    e.preventDefault();
    const filtros = {
      codigo: criterios.codigo.trim(),
      puesto: criterios.puesto.trim(),
      empresa: criterios.empresa.trim(),
    };
    if (!filtros.codigo && !filtros.puesto && !filtros.empresa) {
      setError(
        "Ingresá al menos un criterio de búsqueda (Código, Nombre del Puesto o Empresa)."
      );
      return;
    }

    setBuscando(true);
    setError(null);
    setAviso(null);
    setPuestoElegido(null);
    setEvaluaciones([]);
    setSeleccionados([]);
    setReportePdf(null);
    try {
      const resultados = await onBuscarPuestos(filtros);
      setPuestosEncontrados(resultados);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "No se pudieron buscar los puestos."
      );
    } finally {
      setBuscando(false);
    }
  };

  const seleccionarPuesto = async (puesto: PuestoOrdenMeritoDto) => {
    setCargandoEvaluaciones(true);
    setError(null);
    setAviso(null);
    setPuestoElegido(puesto);
    setEvaluaciones([]);
    setSeleccionados([]);
    setReportePdf(null);
    try {
      const resultados = await onObtenerEvaluaciones(puesto.id);
      setEvaluaciones(resultados);
      if (resultados.length === 0) {
        setAviso(`El puesto ${puesto.nombre} no posee evaluaciones.`);
      }
    } catch (error) {
      setPuestoElegido(null);
      setError(
        error instanceof Error
          ? error.message
          : "No se pudieron consultar las evaluaciones."
      );
    } finally {
      setCargandoEvaluaciones(false);
    }
  };

  const cambiarSeleccion = (id: number) => {
    setSeleccionados((actuales) =>
      actuales.includes(id)
        ? actuales.filter((seleccionado) => seleccionado !== id)
        : [...actuales, id]
    );
    setReportePdf(null);
    setError(null);
    setAviso(null);
  };

  const seleccionarTodas = () => {
    const todasSeleccionadas =
      evaluaciones.length > 0 &&
      evaluaciones.every((evaluacion) =>
        seleccionados.includes(evaluacion.idCuestionario)
      );
    setSeleccionados(
      todasSeleccionadas
        ? []
        : evaluaciones.map((evaluacion) => evaluacion.idCuestionario)
    );
    setReportePdf(null);
    setAviso(null);
  };

  const exportarReporte = async () => {
    if (!puestoElegido || seleccionados.length === 0) return;
    setExportando(true);
    setError(null);
    setAviso(null);
    setReportePdf(null);
    try {
      const blob = await onExportarReporte(puestoElegido.id, seleccionados);
      setReportePdf(blob);
      setAviso("El reporte PDF está listo para previsualizar y descargar.");
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "No se pudo generar el reporte PDF."
      );
    } finally {
      setExportando(false);
    }
  };

  const cancelar = () => {
    setCriterios(CRITERIOS_VACIOS);
    setPuestosEncontrados(null);
    setPuestoElegido(null);
    setEvaluaciones([]);
    setSeleccionados([]);
    setReportePdf(null);
    setError(null);
    setAviso(null);
    onSalir();
  };

  return (
    <div className="space-y-6">
      <ErrorFeedback errors={error ? [error] : []} />
      <section className="border p-6 rounded-xl shadow-sm bg-white space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-xl font-bold text-gray-900">
              Emitir Orden de mérito (CDU 028)
            </h2>
            <p className="text-xs text-gray-500">Actor: Consultor</p>
          </div>
          <span className="text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200 px-2.5 py-0.5 rounded-full">
            CDU028
          </span>
        </div>

        <form onSubmit={buscarPuestos} className="space-y-4">
          <div className="grid sm:grid-cols-3 gap-4">
            {(
              [
                ["codigo", "Código", "Ej: DEV-01"],
                ["puesto", "Nombre del Puesto", "Ej: Desarrollador"],
                ["empresa", "Empresa", "Ej: Litoral Tech"],
              ] as const
            ).map(([campo, etiqueta, placeholder]) => (
              <div key={campo}>
                <label
                  htmlFor={`filtro-${campo}`}
                  className="block text-sm font-medium mb-1 text-gray-800"
                >
                  {etiqueta}
                </label>
                <div>
                  <input
                    id={`filtro-${campo}`}
                    type="text"
                    value={criterios[campo]}
                    onChange={(e) =>
                      setCriterios((actuales) => ({
                        ...actuales,
                        [campo]: e.target.value,
                      }))
                    }
                    placeholder={placeholder}
                    className="w-full border p-2 rounded text-black bg-white"
                  />
                  <FieldError messages={erroresCampo[campo]} />
                </div>
              </div>
            ))}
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
              onClick={cancelar}
              className="bg-gray-200 text-gray-800 px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-300 transition"
            >
              Cancelar
            </button>
          </div>
        </form>

        {erroresGenerales.length > 0 && (
          <p className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-800">
            {erroresGenerales.map((message, index) => (
              <span key={`${message}-${index}`} className="block">
                {message}
              </span>
            ))}
          </p>
        )}
        {aviso && (
          <p className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-sm text-amber-950">
            {aviso}
          </p>
        )}
      </section>

      {puestosEncontrados !== null && (
        <section className="bg-gray-100 p-5 rounded-xl space-y-4 shadow-sm">
          <h3 className="font-bold text-lg text-gray-800">Puestos encontrados</h3>
          {puestosEncontrados.length === 0 ? (
            <p className="text-sm text-gray-500">
              No se encontraron puestos con esos criterios.
            </p>
          ) : (
            <div className="overflow-x-auto bg-white rounded-lg border">
              <table className="w-full text-left text-sm">
                <thead className="bg-gray-50 border-b text-gray-700">
                  <tr>
                    <th className="p-3 font-semibold">Código</th>
                    <th className="p-3 font-semibold">Nombre del puesto</th>
                    <th className="p-3 font-semibold">Empresa</th>
                    <th className="p-3 font-semibold">Candidatos</th>
                    <th className="p-3 font-semibold">Evaluaciones completas</th>
                    <th className="p-3 font-semibold">Acción</th>
                  </tr>
                </thead>
                <tbody>
                  {puestosEncontrados.map((puesto) => (
                    <tr
                      key={puesto.id}
                      className="border-b last:border-b-0 hover:bg-gray-50"
                    >
                      <td className="p-3 font-medium text-gray-900">
                        {puesto.codigo}
                      </td>
                      <td className="p-3 text-gray-900">{puesto.nombre}</td>
                      <td className="p-3 text-gray-700">{puesto.empresa}</td>
                      <td className="p-3 text-gray-800">{puesto.candidatos}</td>
                      <td className="p-3 text-gray-800">
                        {puesto.evaluacionesCompletadas}
                      </td>
                      <td className="p-3">
                        <button
                          type="button"
                          disabled={cargandoEvaluaciones}
                          onClick={() => seleccionarPuesto(puesto)}
                          className="text-xs font-semibold bg-blue-100 text-blue-900 hover:bg-blue-200 px-3 py-1.5 rounded transition disabled:opacity-50"
                        >
                          Consultar evaluaciones
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {puestoElegido && (
        <section className="border p-6 rounded-xl shadow-sm bg-white space-y-4">
          <div>
            <h3 className="text-lg font-bold text-gray-900">
              Evaluaciones — {puestoElegido.nombre}
            </h3>
            <p className="text-sm text-gray-600">
              Seleccioná los cuestionarios que querés incluir en el reporte.
            </p>
          </div>

          {cargandoEvaluaciones ? (
            <p className="text-sm text-gray-600">Cargando evaluaciones...</p>
          ) : evaluaciones.length === 0 ? (
            <p className="text-sm text-gray-600">
              El backend no devolvió evaluaciones para este puesto.
            </p>
          ) : (
            <>
              <button
                type="button"
                onClick={seleccionarTodas}
                className="bg-blue-100 text-blue-900 px-3 py-1.5 rounded-lg text-sm font-medium hover:bg-blue-200 transition"
              >
                {evaluaciones.every((evaluacion) =>
                  seleccionados.includes(evaluacion.idCuestionario)
                )
                  ? "Deseleccionar todos"
                  : "Seleccionar todos"}
              </button>
              <div className="overflow-x-auto rounded-lg border">
                <table className="w-full text-left text-sm">
                  <thead className="bg-gray-50 border-b text-gray-700">
                    <tr>
                      <th className="p-3">Candidato</th>
                      <th className="p-3">Estado</th>
                      <th className="p-3">Fecha</th>
                    </tr>
                  </thead>
                  <tbody>
                    {evaluaciones.map((evaluacion) => {
                      const seleccionado = seleccionados.includes(
                        evaluacion.idCuestionario
                      );
                      return (
                        <tr
                          key={evaluacion.idCuestionario}
                          onClick={() =>
                            cambiarSeleccion(evaluacion.idCuestionario)
                          }
                          onKeyDown={(event) => {
                            if (
                              event.key === "Enter" ||
                              event.key === " "
                            ) {
                              event.preventDefault();
                              cambiarSeleccion(evaluacion.idCuestionario);
                            }
                          }}
                          role="button"
                          tabIndex={0}
                          aria-pressed={seleccionado}
                          className={`border-b last:border-b-0 cursor-pointer ${
                            seleccionado
                              ? "bg-blue-50"
                              : "hover:bg-gray-50"
                          }`}
                        >
                          <td className="p-3 text-gray-900">
                            {evaluacion.nombreCandidato}
                          </td>
                          <td className="p-3 text-gray-800">
                            {evaluacion.estado}
                          </td>
                          <td className="p-3 text-gray-800">
                            {evaluacion.fecha}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </>
          )}

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={exportarReporte}
              disabled={
                exportando || cargandoEvaluaciones || seleccionados.length === 0
              }
              className="bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-emerald-700 transition disabled:opacity-50"
            >
              {exportando ? "Generando reporte..." : "Generar reporte PDF"}
            </button>
          </div>

          {reportePdf && urlReporte && (
            <section className="space-y-3 rounded-lg border p-4">
              <h4 className="font-semibold text-gray-900">
                Vista previa del orden de mérito
              </h4>
              <iframe
                src={urlReporte}
                title="Vista previa del reporte PDF de orden de mérito"
                className="h-[720px] w-full rounded border"
              />
              <a
                href={urlReporte}
                download={nombreArchivoReporte()}
                className="inline-block bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition"
              >
                Descargar PDF
              </a>
            </section>
          )}
        </section>
      )}
    </div>
  );
}
