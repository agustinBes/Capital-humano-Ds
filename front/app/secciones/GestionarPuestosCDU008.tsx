"use client";

import { useState } from "react";
import type { Competencia } from "./DarDeAltaCompetenciaCDU013";
import {
  ErrorFeedback,
  FieldError,
  mapErrorsToFields,
} from "./form-errors";
import MensajeInformativo from "./MensajeInformativo";
import { useAutoDismissMessage } from "./useAutoDismissMessage";




interface GestionarPuestosProps {
  puestos: Puesto[];
  competencias: Competencia[];
  onActualizarPuestos: (lista: Puesto[]) => Promise<void>;
  onSalir: () => void;
}

interface CriteriosBusqueda {
  codigo: string;
  nombre: string;
  empresa: string;
}

type SubflujoActivo = null | "CU009" | "CU010";

const CRITERIOS_VACIOS: CriteriosBusqueda = {
  codigo: "",
  nombre: "",
  empresa: "",
};

function filtrarPuestos(
  lista: Puesto[],
  criterios: CriteriosBusqueda
): Puesto[] {
  const cod = criterios.codigo.trim().toLowerCase();
  const nom = criterios.nombre.trim().toLowerCase();
  const emp = criterios.empresa.trim().toLowerCase();

  return lista.filter((p) => {
    if (p.estado !== "Activo") return false;
    const okCodigo = !cod || p.codigo.toLowerCase().includes(cod);
    const okNombre = !nom || p.nombre.toLowerCase().includes(nom);
    const okEmpresa = !emp || p.empresa.toLowerCase().includes(emp);
    return okCodigo && okNombre && okEmpresa;
  });
}
export interface CaracteristicaPuesto {
  competencia: string;
  competenciaId: number;
  ponderacion: number;
}

export interface Puesto {
  id: number;
  codigo: string;
  nombre: string;
  empresa: string;
  estado: "Activo" | "Dado de baja";
  area?: string;
  descripcion?: string;
  caracteristicas?: CaracteristicaPuesto[];
}
export default function GestionarPuestosCDU008({
  puestos,
  competencias,
  onActualizarPuestos,
  onSalir,
}: GestionarPuestosProps) {
  const [criterios, setCriterios] =
    useState<CriteriosBusqueda>(CRITERIOS_VACIOS);
  const [criteriosAplicados, setCriteriosAplicados] =
    useState<CriteriosBusqueda | null>(null);
  const [seleccionadoId, setSeleccionadoId] = useState<number | null>(null);

  const [subflujo, setSubflujo] = useState<SubflujoActivo>(null);
  const [formCodigo, setFormCodigo] = useState("");
  const [formNombre, setFormNombre] = useState("");
  const [formEmpresa, setFormEmpresa] = useState("");
  const [formDescripcion, setFormDescripcion] = useState("");
  const [formCaracteristicas, setFormCaracteristicas] = useState<
    CaracteristicaPuesto[]
  >([]);
  const [compInput, setCompInput] = useState("");
  const [pondInput, setPondInput] = useState("");
  const [erroresAlta, setErroresAlta] = useState<string[]>([]);
  const [puestoCreadoNombre, setPuestoCreadoNombre] = useState<string | null>(
    null
  );

  const [aviso, setAviso] = useAutoDismissMessage();
  const [error, setError] = useState<string | null>(null);
  const { fields: erroresCampo, general: erroresGenerales } =
    mapErrorsToFields(erroresAlta, {
      codigo: ["codigo", "código"],
      nombre: ["nombre"],
      empresa: ["empresa", "longitud excedida"],
      descripcion: ["descripcion", "descripción"],
      competencia: ["competencia", "caracteristica", "característica"],
      ponderacion: ["ponderacion", "ponderación", "calificacion"],
    });

  const resultados =
    criteriosAplicados === null
      ? []
      : filtrarPuestos(puestos, criteriosAplicados);

  const puestoSeleccionado =
    resultados.find((p) => p.id === seleccionadoId) ?? null;

    //--------------------------------------------------------------
    const resetearCamposAlta = () => {
      setFormCodigo("");
      setFormNombre("");
      setFormDescripcion("");
      setFormEmpresa("");
      setFormCaracteristicas([]);
      setCompInput("");
      setPondInput("");
      setErroresAlta([]);
    };
  
    const limpiarSubflujo = () => {
      setSubflujo(null);
      resetearCamposAlta();
      setPuestoCreadoNombre(null);
      setError(null);
    };
  
    const buscarPuestos = (e: React.FormEvent) => {
      e.preventDefault();
      const tieneAlMenosUno =
        criterios.codigo.trim() !== "" ||
        criterios.nombre.trim() !== "" ||
        criterios.empresa.trim() !== "";
  
      if (!tieneAlMenosUno) {
        setError(
          "Ingresá al menos un criterio de búsqueda (Código, Nombre del Puesto o Empresa)."
        );
        return;
      }
  
      setError(null);
      setAviso(null);
      setSeleccionadoId(null);
      setCriteriosAplicados({ ...criterios });
    };
  
    const abrirNuevo = () => {
      setError(null);
      setAviso(null);
      setSeleccionadoId(null);
      resetearCamposAlta();
      setPuestoCreadoNombre(null);
      setSubflujo("CU009");
    };
  
    const abrirModificar = () => {
      if (!puestoSeleccionado) {
        setError("Seleccioná un puesto de la lista antes de presionar Modificar.");
        return;
      }
      setError(null);
      setAviso(null);
      setPuestoCreadoNombre(null);
      setErroresAlta([]);
      setFormCodigo(puestoSeleccionado.codigo);
      setFormNombre(puestoSeleccionado.nombre);
      setFormDescripcion(puestoSeleccionado.descripcion ?? "");
      setFormEmpresa(puestoSeleccionado.empresa);
      setFormCaracteristicas(puestoSeleccionado.caracteristicas ?? []);
      setSubflujo("CU010");
    };
  
    const agregarCaracteristica = () => {
      const competenciaId = Number(compInput);
      const competenciaSeleccionada = competencias.find(
        (item) => item.id === competenciaId
      );
      const competencia = competenciaSeleccionada?.nombre ?? "";
      const ponderacion = Number(pondInput);
      const fallas: string[] = [];
  
      if (!competencia) {
        fallas.push("Seleccioná una competencia.");
      } else if (
        formCaracteristicas.some((c) => c.competenciaId === competenciaId)
      ) {
        fallas.push(`La competencia "${competencia}" ya fue agregada.`);
      }
  
      if (
        pondInput.trim() === "" ||
        Number.isNaN(ponderacion) ||
        ponderacion < 0 ||
        ponderacion > 10
      ) {
        fallas.push("La ponderación debe ser un valor entre 0 y 10.");
      }
  
      if (fallas.length > 0) {
        setErroresAlta(fallas);
        return;
      }
  
      setFormCaracteristicas((prev) => [
        ...prev,
        { competencia, competenciaId, ponderacion },
      ]);
      setCompInput("");
      setPondInput("");
      setErroresAlta([]);
    };
  
    const quitarCaracteristica = (competencia: string) => {
      setFormCaracteristicas((prev) =>
        prev.filter((c) => c.competencia !== competencia)
      );
    };
  
    const confirmarSubflujo = async (e: React.FormEvent) => {
      e.preventDefault();
      const codigo = formCodigo.trim().toUpperCase();
      const nombre = formNombre.trim().toUpperCase();
      const descripcion = formDescripcion.trim().toUpperCase();
      const empresa = formEmpresa.trim().toUpperCase();
  
      if (subflujo === "CU009") {
        // 2.A: detallar TODAS las omisiones juntas
        const omisiones: string[] = [];
        if (!codigo) omisiones.push("Falta completar Código.");
        if (!nombre) omisiones.push("Falta completar Nombre del Puesto.");
        if (!descripcion) omisiones.push("Falta completar Descripción.");
        if (!empresa) omisiones.push("Falta completar Empresa.");
        if (formCaracteristicas.length < 2) {
          omisiones.push(
            "Agregá al menos dos características (competencia y ponderación)."
          );
        }
  
        if (omisiones.length > 0) {
          setErroresAlta(omisiones);
          return;
        }
  
        // 2.B: código y/o nombre ya existen
        const codigoExiste = puestos.some(
          (p) => p.codigo.trim().toUpperCase() === codigo
        );
        const nombreExiste = puestos.some(
          (p) => p.nombre.trim().toUpperCase() === nombre
        );
  
        if (codigoExiste || nombreExiste) {
          const duplicados: string[] = [];
          if (codigoExiste) {
            duplicados.push(`El código "${codigo}" ya existe.`);
          }
          if (nombreExiste) {
            duplicados.push(`El nombre "${nombre}" ya existe.`);
          }
          setErroresAlta(duplicados);
          return;
        }
  
        const nuevo: Puesto = {
          id: 0,
          codigo,
          nombre,
          descripcion,
          empresa,
          caracteristicas: formCaracteristicas,
          estado: "Activo",
        };
        try {
          await onActualizarPuestos([nuevo, ...puestos]);
        } catch (error) {
          setErroresAlta([
            error instanceof Error
              ? error.message
              : "No se pudo guardar el puesto.",
          ]);
          return;
        }
        setErroresAlta([]);
        setPuestoCreadoNombre(nombre); // Pasos 3 y 4: pregunta SI / NO
        setAviso(`Se creó el puesto "${nombre}".`);
        return;
      }
  
      if (subflujo === "CU010" && puestoSeleccionado) {
        const erroresModificacion: string[] = [];
        if (!codigo) erroresModificacion.push("Falta completar Código.");
        if (!nombre) erroresModificacion.push("Falta completar Nombre del Puesto.");
        if (descripcion.length < 30) {
          erroresModificacion.push(
            "La descripción requiere al menos 30 caracteres."
          );
        }
        if (!empresa) erroresModificacion.push("Falta completar Empresa.");
        if (formCaracteristicas.length < 2) {
          erroresModificacion.push(
            "El puesto debe asociar al menos dos competencias."
          );
        }
        if (erroresModificacion.length > 0) {
          setErroresAlta(erroresModificacion);
          return;
        }
        const actualizada = puestos.map((p) =>
          p.id === puestoSeleccionado.id
            ? {
                ...p,
                codigo,
                nombre,
                descripcion,
                empresa,
                caracteristicas: formCaracteristicas,
              }
            : p
        );
        try {
          await onActualizarPuestos(actualizada);
        } catch (error) {
          setErroresAlta([
            error instanceof Error
              ? error.message
              : "No se pudo actualizar el puesto.",
          ]);
          return;
        }
        setAviso(`CU010 finalizado: se modificó "${nombre}" (${codigo}).`);
        limpiarSubflujo();
      }
    };
  
    // 5.A: eligió "SI" -> vuelve al punto 1 de CU009
    const cargarOtroPuesto = () => {
      resetearCamposAlta();
      setPuestoCreadoNombre(null);
      setAviso(null);
    };
  
    // 5: eligió "NO" -> termina CU009
    const finalizarAlta = () => {
      const creado = puestoCreadoNombre;
      limpiarSubflujo();
      if (creado) {
        setAviso(`CU009 finalizado: se dio de alta "${creado}".`);
      }
    };
  
    const eliminarSeleccionado = async () => {
      if (!puestoSeleccionado) {
        setError("Seleccioná un puesto de la lista antes de presionar Eliminar.");
        return;
      }
      setError(null);
      const actualizada = puestos.map((p) =>
        p.id === puestoSeleccionado.id
          ? { ...p, estado: "Dado de baja" as const }
          : p
      );
      try {
        await onActualizarPuestos(actualizada);
      } catch (error) {
        setError(
          error instanceof Error
            ? error.message
            : "No se pudo eliminar el puesto."
        );
        return;
      }
      setSeleccionadoId(null);
      limpiarSubflujo();
      setAviso(
        `CU011 finalizado: "${puestoSeleccionado.nombre}" (${puestoSeleccionado.codigo}) pasó a estado "Dado de baja".`
      );
    };
  
    const salirSinGuardar = () => {
      setCriterios(CRITERIOS_VACIOS);
      setCriteriosAplicados(null);
      setSeleccionadoId(null);
      limpiarSubflujo();
      setError(null);
      setAviso(null);
      onSalir();
    };
   // ----------------------------------------------------------

    return (
      <div className="space-y-6">
        <ErrorFeedback
          errors={[...erroresAlta, ...(error ? [error] : [])]}
        />
        <section className="border p-6 rounded-xl shadow-sm bg-white space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-xl font-bold text-gray-900">
                Gestionar Puestos o funciones (CDU 008)
              </h2>
              <p className="text-xs text-gray-500">
                Actor: Consultor · Búsqueda por coincidencia parcial (&quot;contiene&quot;)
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
  
          <form onSubmit={buscarPuestos} className="space-y-4">
            <div className="grid sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1 text-gray-800">
                  Código
                </label>
                <input
                  type="text"
                  value={criterios.codigo}
                  onChange={(e) =>
                    setCriterios((prev) => ({ ...prev, codigo: e.target.value }))
                  }
                  placeholder="Ej: DEV-01"
                  className="w-full border p-2 rounded text-black bg-white"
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
                    setCriterios((prev) => ({ ...prev, nombre: e.target.value }))
                  }
                  placeholder="Ej: Analista Funcional"
                  className="w-full border p-2 rounded text-black bg-white"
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
                    setCriterios((prev) => ({ ...prev, empresa: e.target.value }))
                  }
                  placeholder="Ej: Litoral Tech"
                  className="w-full border p-2 rounded text-black bg-white"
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
              {subflujo === "CU009"
                ? "CU009 – Dar de alta Puesto o función"
                : "CU010 – Modificar Puesto o función"}
            </h3>
            <span className="text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200 px-2.5 py-0.5 rounded-full">
              «extend» {subflujo}
            </span>
          </div>

          {subflujo === "CU009" && puestoCreadoNombre !== null ? (
            <div className="p-4 rounded-lg bg-emerald-50 border border-emerald-200 space-y-3">
              <p className="text-sm font-medium text-emerald-950">
                ¿Desea cargar otro puesto?
              </p>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={cargarOtroPuesto}
                  className="bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-emerald-700 transition"
                >
                  SI
                </button>
                <button
                  type="button"
                  onClick={finalizarAlta}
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
            <form onSubmit={confirmarSubflujo} noValidate className="space-y-4">
              <div className="grid sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1 text-gray-800">
                    Código
                  </label>
                  <input
                    type="text"
                    value={formCodigo}
                    onChange={(e) =>
                      setFormCodigo(e.target.value.toUpperCase())
                    }
                    className="w-full border p-2 rounded text-black bg-white uppercase"
                  />
                  <FieldError messages={erroresCampo.codigo} />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1 text-gray-800">
                    Nombre del Puesto
                  </label>
                  <input
                    type="text"
                    value={formNombre}
                    onChange={(e) =>
                      setFormNombre(e.target.value.toUpperCase())
                    }
                    className="w-full border p-2 rounded text-black bg-white uppercase"
                  />
                  <FieldError messages={erroresCampo.nombre} />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1 text-gray-800">
                    Empresa
                  </label>
                  <input
                    type="text"
                    value={formEmpresa}
                    onChange={(e) =>
                      setFormEmpresa(e.target.value.toUpperCase())
                    }
                    className="w-full border p-2 rounded text-black bg-white uppercase"
                  />
                  <FieldError messages={erroresCampo.empresa} />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1 text-gray-800">
                  Descripción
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

              <div className="border rounded-lg p-4 bg-gray-50 space-y-3">
                <p className="text-sm font-semibold text-gray-800">
                  Características del Puesto (ponderación de 0 a 10)
                </p>

                <div className="grid sm:grid-cols-[1fr_140px_auto] gap-3 items-end">
                  <div>
                    <label className="block text-xs font-medium mb-1 text-gray-700">
                      Competencia
                    </label>
                    <select
                      value={compInput}
                      onChange={(e) => setCompInput(e.target.value)}
                      className="w-full border p-2 rounded text-black bg-white uppercase"
                    >
                      <option value="">Seleccionar competencia...</option>
                      {competencias
                        .filter(
                          (competencia) => competencia.estado === "Activa"
                        )
                        .map((competencia) => (
                          <option
                            key={competencia.id}
                            value={String(competencia.id)}
                          >
                            {competencia.nombre}
                          </option>
                        ))}
                    </select>
                    <FieldError messages={erroresCampo.competencia} />
                  </div>

                  <div>
                    <label className="block text-xs font-medium mb-1 text-gray-700">
                      Ponderación (0–10)
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={10}
                      step={1}
                      value={pondInput}
                      onChange={(e) => setPondInput(e.target.value)}
                      className="w-full border p-2 rounded text-black bg-white"
                    />
                    <FieldError messages={erroresCampo.ponderacion} />
                  </div>

                  <button
                    type="button"
                    onClick={agregarCaracteristica}
                    className="bg-slate-800 text-white px-3.5 py-2 rounded-lg text-sm font-medium hover:bg-slate-900 transition"
                  >
                    Agregar
                  </button>
                </div>

                {formCaracteristicas.length > 0 && (
                  <ul className="divide-y bg-white border rounded-lg text-sm">
                    {formCaracteristicas.map((item) => (
                      <li
                        key={item.competencia}
                        className="flex items-center justify-between px-3 py-2"
                      >
                        <span className="text-gray-900">
                          {item.competencia} —{" "}
                          <strong>{item.ponderacion}</strong>/10
                        </span>
                        <button
                          type="button"
                          onClick={() => quitarCaracteristica(item.competencia)}
                          className="text-xs font-semibold text-red-700 hover:underline"
                        >
                          Quitar
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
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
              <div className="flex gap-3">
                <button
                  type="submit"
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition"
                >
                  {subflujo === "CU009" ? "Aceptar" : "Guardar cambios"}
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
              disabled={!puestoSeleccionado}
              className="text-xs font-semibold bg-amber-100 text-amber-900 hover:bg-amber-200 disabled:opacity-40 px-3 py-1.5 rounded transition"
            >
              Modificar
            </button>

            <button
              type="button"
              onClick={eliminarSeleccionado}
              disabled={!puestoSeleccionado}
              className="text-xs font-semibold bg-red-100 text-red-800 hover:bg-red-200 disabled:opacity-40 px-3 py-1.5 rounded transition"
            >
              Eliminar
            </button>
          </div>
        </div>

        {criteriosAplicados === null ? (
          <p className="text-sm text-gray-500 italic">
            Ingresá al menos un criterio y presioná Buscar, o presioná Nuevo.
          </p>
        ) : resultados.length === 0 ? (
          <MensajeInformativo>
            No se encontraron puestos que coincidan con los criterios ingresados.
          </MensajeInformativo>
        ) : (
          <div className="overflow-x-auto bg-white rounded-lg border">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 border-b text-gray-700">
                <tr>
                  <th className="p-3 font-semibold">Código</th>
                  <th className="p-3 font-semibold">Nombre del puesto</th>
                  <th className="p-3 font-semibold">Empresa</th>
                </tr>
              </thead>
              <tbody>
                {resultados.map((puesto) => {
                  const seleccionado = puesto.id === seleccionadoId;
                  return (
                    <tr
                      key={puesto.id}
                      onClick={() => setSeleccionadoId(puesto.id)}
                      className={`border-b last:border-b-0 cursor-pointer transition ${
                        seleccionado ? "bg-blue-50" : "hover:bg-gray-50"
                      }`}
                    >
                      <td className="p-3 font-medium text-gray-900">
                        {puesto.codigo}
                      </td>
                      <td className="p-3 text-gray-900">{puesto.nombre}</td>
                      <td className="p-3 text-gray-700">{puesto.empresa}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}