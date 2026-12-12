"use client";

import { useState } from "react";
import type { Puesto } from "./GestionarPuestosCDU008";
import type { Candidato } from "./GestionarCandidatosCDU002";

export type EstadoCuestionario = "Completo" | "En curso" | "Sin iniciar";

export interface EvaluacionMerito {
  id: number;
  evaluacionNombre: string;
  puestoId: number;
  candidatoId: number;
  tipoDocumento: string;
  numeroDocumento: string;
  apellido: string;
  nombre: string;
  estadoCuestionario: EstadoCuestionario;
  alcanzoMinimos: boolean;
  puntajeObtenido?: number;
  fechaInicio?: string;
  fechaFin?: string;
  ultimoIngreso?: string;
  cantidadAccesos: number;
}

interface EmitirOrdenMeritoProps {
  puestos: Puesto[];
  candidatos?: Candidato[];
  evaluaciones?: EvaluacionMerito[];
  onSalir?: () => void;
}

interface CriteriosPuestoMerito {
  codigo: string;
  nombre: string;
  empresa: string;
}

const CRITERIOS_VACIOS: CriteriosPuestoMerito = {
  codigo: "",
  nombre: "",
  empresa: "",
};

const EVALUACIONES_DEFECTO: EvaluacionMerito[] = [
  {
    id: 1,
    evaluacionNombre: "CONVOCATORIA JAVA Q1",
    puestoId: 1,
    candidatoId: 1,
    tipoDocumento: "DNI",
    numeroDocumento: "30111222",
    apellido: "PÉREZ",
    nombre: "JUAN",
    estadoCuestionario: "Completo",
    alcanzoMinimos: true,
    puntajeObtenido: 88,
    fechaInicio: "10/12/2026 09:00",
    fechaFin: "10/12/2026 09:35",
    cantidadAccesos: 1,
  },
  {
    id: 2,
    evaluacionNombre: "CONVOCATORIA JAVA Q1",
    puestoId: 1,
    candidatoId: 2,
    tipoDocumento: "DNI",
    numeroDocumento: "32444555",
    apellido: "GÓMEZ",
    nombre: "ANA",
    estadoCuestionario: "Completo",
    alcanzoMinimos: false,
    puntajeObtenido: 54,
    fechaInicio: "10/12/2026 10:15",
    fechaFin: "10/12/2026 10:50",
    cantidadAccesos: 2,
  },
  {
    id: 3,
    evaluacionNombre: "CONVOCATORIA JAVA Q2",
    puestoId: 1,
    candidatoId: 3,
    tipoDocumento: "DNI",
    numeroDocumento: "34999888",
    apellido: "LÓPEZ",
    nombre: "MARTÍN",
    estadoCuestionario: "En curso",
    alcanzoMinimos: false,
    fechaInicio: "11/12/2026 14:00",
    ultimoIngreso: "11/12/2026 14:20",
    cantidadAccesos: 2,
  },
];

export default function EmitirOrdenMeritoCDU028({
  puestos,
  evaluaciones = EVALUACIONES_DEFECTO,
  onSalir,
}: EmitirOrdenMeritoProps) {
  const [criterios, setCriterios] =
    useState<CriteriosPuestoMerito>(CRITERIOS_VACIOS);
  const [criteriosAplicados, setCriteriosAplicados] =
    useState<CriteriosPuestoMerito | null>(null);

  const [puestoElegidoId, setPuestoElegidoId] = useState<number | null>(null);
  const [evaluacionFiltro, setEvaluacionFiltro] = useState<string>("TODAS");
  const [reporteEmitido, setReporteEmitido] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);

  // <-- Acá va la Parte 2 (cálculos y acciones)
  const puestosFiltrados =
  criteriosAplicados === null
    ? []
    : puestos.filter((p) => {
        if (p.estado !== "Activo") return false;
        const cod = criteriosAplicados.codigo.trim().toUpperCase();
        const nom = criteriosAplicados.nombre.trim().toUpperCase();
        const emp = criteriosAplicados.empresa.trim().toUpperCase();
        const okCod = !cod || p.codigo.toUpperCase().includes(cod);
        const okNom = !nom || p.nombre.toUpperCase().includes(nom);
        const okEmp = !emp || p.empresa.toUpperCase().includes(emp);
        return okCod && okNom && okEmp;
      });

const puestoElegido =
  puestos.find((p) => p.id === puestoElegidoId) ?? null;

const evaluacionesDelPuesto =
  puestoElegidoId === null
    ? []
    : evaluaciones.filter((ev) => ev.puestoId === puestoElegidoId);

const nombresEvaluaciones = Array.from(
  new Set(evaluacionesDelPuesto.map((ev) => ev.evaluacionNombre))
);

const registrosSeleccionados =
  evaluacionFiltro === "TODAS"
    ? evaluacionesDelPuesto
    : evaluacionesDelPuesto.filter(
        (ev) => ev.evaluacionNombre === evaluacionFiltro
      );

// Paso 7: Orden de mérito = Completos + alcanzan mínimos, ordenados por puntaje desc
const ordenDeMerito = registrosSeleccionados
  .filter((r) => r.estadoCuestionario === "Completo" && r.alcanzoMinimos)
  .sort((a, b) => (b.puntajeObtenido ?? 0) - (a.puntajeObtenido ?? 0));

// Completos que NO alcanzaron las ponderaciones mínimas
const completosSinMinimos = registrosSeleccionados
  .filter((r) => r.estadoCuestionario === "Completo" && !r.alcanzoMinimos)
  .sort((a, b) => (b.puntajeObtenido ?? 0) - (a.puntajeObtenido ?? 0));

// Resto agrupado por estado del cuestionario (En curso / Sin iniciar)
const estadosIncompletos: EstadoCuestionario[] = ["En curso", "Sin iniciar"];
const gruposPorEstado = estadosIncompletos
  .map((estado) => ({
    estado,
    items: registrosSeleccionados.filter(
      (r) => r.estadoCuestionario === estado
    ),
  }))
  .filter((g) => g.items.length > 0);

const contarResumenPuesto = (puestoId: number) => {
  const lista = evaluaciones.filter((ev) => ev.puestoId === puestoId);
  const candidatosUnicos = new Set(lista.map((ev) => ev.candidatoId)).size;
  const evaluacionesCompletas = lista.filter(
    (ev) => ev.estadoCuestionario === "Completo"
  ).length;
  return { candidatosUnicos, evaluacionesCompletas };
};

// Paso 3: al menos un criterio + botón Buscar
const buscarPuestos = (e: React.FormEvent) => {
  e.preventDefault();
  const cod = criterios.codigo.trim().toUpperCase();
  const nom = criterios.nombre.trim().toUpperCase();
  const emp = criterios.empresa.trim().toUpperCase();

  if (!cod && !nom && !emp) {
    setError(
      "Ingresá al menos un criterio de búsqueda (Código, Nombre del Puesto o Empresa)."
    );
    return;
  }

  setError(null);
  setAviso(null);
  setPuestoElegidoId(null);
  setReporteEmitido(false);
  setCriteriosAplicados({ codigo: cod, nombre: nom, empresa: emp });
};

// Paso 5 y 6.A: seleccionar puesto pulsando "Emitir orden de mérito"
const seleccionarPuestoParaMerito = (puesto: Puesto) => {
  const delPuesto = evaluaciones.filter((ev) => ev.puestoId === puesto.id);
  if (delPuesto.length === 0) {
    // 6.A.1 y 6.A.2: avisa y continúa en el paso 4
    setPuestoElegidoId(null);
    setReporteEmitido(false);
    setError(null);
    setAviso(`El puesto ${puesto.nombre} no posee evaluaciones.`);
    return;
  }

  setError(null);
  setAviso(null);
  setPuestoElegidoId(puesto.id);
  setEvaluacionFiltro("TODAS");
  setReporteEmitido(false);
};

// Paso 7: emitir listado
const emitirListado = () => {
  if (!puestoElegido) return;
  setError(null);
  setAviso(null);
  setReporteEmitido(true);
};

// Pasos 8 y 9: imprimir
const imprimirReporte = () => {
  window.print();
};

// 2.A: Cancelar -> termina el CU
const cancelar = () => {
  setCriterios(CRITERIOS_VACIOS);
  setCriteriosAplicados(null);
  setPuestoElegidoId(null);
  setEvaluacionFiltro("TODAS");
  setReporteEmitido(false);
  setError(null);
  setAviso(null);
  onSalir?.();
};

// <-- Acá va la Parte 3 (JSX y cierre)
const renderDatosAdicionales = (item: EvaluacionMerito) => {
    if (item.estadoCuestionario === "Completo") {
      return `Inicio: ${item.fechaInicio ?? "-"} | Fin: ${
        item.fechaFin ?? "-"
      } | Accesos: ${item.cantidadAccesos}`;
    }
    return `Inicio: ${item.fechaInicio ?? "-"} | Último ingreso: ${
      item.ultimoIngreso ?? "-"
    } | Accesos: ${item.cantidadAccesos}`;
  };

  const renderTablaCandidatos = (
    items: EvaluacionMerito[],
    mostrarPuntaje: boolean
  ) => (
    <div className="overflow-x-auto bg-white rounded-lg border">
      <table className="w-full text-left text-sm">
        <thead className="bg-gray-50 border-b text-gray-700">
          <tr>
            <th className="p-2.5 font-semibold">Tipo doc.</th>
            <th className="p-2.5 font-semibold">Nro. doc.</th>
            <th className="p-2.5 font-semibold">Apellido</th>
            <th className="p-2.5 font-semibold">Nombre</th>
            {mostrarPuntaje && (
              <th className="p-2.5 font-semibold">Puntaje Obtenido</th>
            )}
            <th className="p-2.5 font-semibold">Datos Adicionales</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.id} className="border-b last:border-b-0">
              <td className="p-2.5 text-gray-800">{item.tipoDocumento}</td>
              <td className="p-2.5 text-gray-800">{item.numeroDocumento}</td>
              <td className="p-2.5 font-medium text-gray-900">
                {item.apellido}
              </td>
              <td className="p-2.5 text-gray-900">{item.nombre}</td>
              {mostrarPuntaje && (
                <td className="p-2.5 font-semibold text-gray-900">
                  {item.puntajeObtenido ?? "-"}
                </td>
              )}
              <td className="p-2.5 text-xs text-gray-700">
                {renderDatosAdicionales(item)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  return (
    <div className="space-y-6">
      <section className="border p-6 rounded-xl shadow-sm bg-white space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-xl font-bold text-gray-900">
              Emitir Orden de mérito (CDU 028)
            </h2>
            <p className="text-xs text-gray-500">
              Actor: Consultor · Ingreso literal siempre en MAYÚSCULAS
            </p>
          </div>
          <span className="text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200 px-2.5 py-0.5 rounded-full">
            CDU028
          </span>
        </div>

        <form onSubmit={buscarPuestos} noValidate className="space-y-4">
          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1 text-gray-800">
                Código
              </label>
              <input
                type="text"
                value={criterios.codigo}
                onChange={(e) =>
                  setCriterios((prev) => ({
                    ...prev,
                    codigo: e.target.value.toUpperCase(),
                  }))
                }
                placeholder="EJ: DEV-01"
                className="w-full border p-2 rounded text-black bg-white uppercase"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1 text-gray-800">
                Nombre del Puesto
              </label>
              <input
                type="text"
                value={criterios.nombre}
                onChange={(e) =>
                  setCriterios((prev) => ({
                    ...prev,
                    nombre: e.target.value.toUpperCase(),
                  }))
                }
                placeholder="EJ: DESARROLLADOR JAVA"
                className="w-full border p-2 rounded text-black bg-white uppercase"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1 text-gray-800">
                Empresa
              </label>
              <input
                type="text"
                value={criterios.empresa}
                onChange={(e) =>
                  setCriterios((prev) => ({
                    ...prev,
                    empresa: e.target.value.toUpperCase(),
                  }))
                }
                placeholder="EJ: LITORAL TECH"
                className="w-full border p-2 rounded text-black bg-white uppercase"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition"
            >
              Buscar
            </button>

            <button
              type="submit"
              className="bg-slate-800 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-slate-900 transition"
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

        {error && (
          <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-800">
            {error}
          </div>
        )}

        {aviso && (
          <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-sm text-amber-950">
            {aviso}
          </div>
        )}
      </section>

      {criteriosAplicados !== null && (
        <section className="bg-gray-100 p-5 rounded-xl space-y-4 shadow-sm">
          <h3 className="font-bold text-lg text-gray-800">
            Puestos encontrados
          </h3>

          {puestosFiltrados.length === 0 ? (
            <p className="text-sm text-gray-500 italic">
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
                    <th className="p-3 font-semibold">
                      Evaluaciones Completas
                    </th>
                    <th className="p-3 font-semibold">Acción</th>
                  </tr>
                </thead>
                <tbody>
                  {puestosFiltrados.map((puesto) => {
                    const resumen = contarResumenPuesto(puesto.id);
                    return (
                      <tr
                        key={puesto.id}
                        className="border-b last:border-b-0 hover:bg-gray-50"
                      >
                        <td className="p-3 font-medium text-gray-900">
                          {puesto.codigo}
                        </td>
                        <td className="p-3 text-gray-900">{puesto.nombre}</td>
                        <td className="p-3 text-gray-700">{puesto.empresa}</td>
                        <td className="p-3 text-gray-800">
                          {resumen.candidatosUnicos}
                        </td>
                        <td className="p-3 text-gray-800">
                          {resumen.evaluacionesCompletas}
                        </td>
                        <td className="p-3">
                          <button
                            type="button"
                            onClick={() => seleccionarPuestoParaMerito(puesto)}
                            className="text-xs font-semibold bg-blue-100 text-blue-900 hover:bg-blue-200 px-3 py-1.5 rounded transition"
                          >
                            Emitir orden de mérito
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {puestoElegido && (
        <section className="border p-6 rounded-xl shadow-sm bg-white space-y-4">
          <h3 className="text-lg font-bold text-gray-900">
            Seleccionar evaluación — {puestoElegido.codigo} (
            {puestoElegido.nombre})
          </h3>

          <div className="flex flex-col sm:flex-row gap-3 sm:items-end">
            <div className="flex-1">
              <label className="block text-sm font-medium mb-1 text-gray-800">
                Evaluación
              </label>
              <select
                value={evaluacionFiltro}
                onChange={(e) => {
                  setEvaluacionFiltro(e.target.value);
                  setReporteEmitido(false);
                }}
                className="w-full border p-2 rounded text-black bg-white"
              >
                <option value="TODAS">TODAS</option>
                {nombresEvaluaciones.map((nom) => (
                  <option key={nom} value={nom}>
                    {nom}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={emitirListado}
              className="bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-emerald-700 transition"
            >
              Aceptar
            </button>
          </div>
        </section>
      )}
       {reporteEmitido && puestoElegido && (
        <section className="border p-6 rounded-xl shadow-sm bg-white space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-lg font-bold text-gray-900">
                Orden de mérito — {puestoElegido.nombre} ({evaluacionFiltro})
              </h3>
              <p className="text-xs text-gray-500">
                {puestoElegido.codigo} · {puestoElegido.empresa}
              </p>
            </div>

            <button
              type="button"
              onClick={imprimirReporte}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition"
            >
              Imprimir
            </button>
          </div>

          <div className="space-y-2">
            <h4 className="font-semibold text-sm text-gray-800">
              Orden de mérito (cuestionarios completos con mínimos alcanzados)
            </h4>
            {ordenDeMerito.length === 0 ? (
              <p className="text-sm text-gray-500 italic">
                Ningún candidato alcanzó las ponderaciones mínimas.
              </p>
            ) : (
              renderTablaCandidatos(ordenDeMerito, true)
            )}
          </div>

          {completosSinMinimos.length > 0 && (
            <div className="space-y-2">
              <h4 className="font-semibold text-sm text-gray-800">
                Cuestionarios completos sin alcanzar ponderaciones mínimas
              </h4>
              {renderTablaCandidatos(completosSinMinimos, true)}
            </div>
          )}

          {gruposPorEstado.map((grupo) => (
            <div key={grupo.estado} className="space-y-2">
              <h4 className="font-semibold text-sm text-gray-800">
                Estado del cuestionario: {grupo.estado}
              </h4>
              {renderTablaCandidatos(grupo.items, false)}
            </div>
          ))}
        </section>
      )}
    </div>
  );
}