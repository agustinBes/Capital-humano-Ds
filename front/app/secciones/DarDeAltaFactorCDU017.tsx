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
  onBuscarFactores: (
    factor: string,
    competencia: string
  ) => Promise<Factor[]>;
  onCerrar: (mensaje?: string) => void;
}

export default function DarDeAltaFactorCDU017({
  factores,
  competencias,
  onActualizarFactores,
  onBuscarFactores,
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
  const [editandoId, setEditandoId] = useState<number | null>(null);
  const [formularioAbierto, setFormularioAbierto] = useState(false);
  const [filtroFactor, setFiltroFactor] = useState("");
  const [filtroCompetencia, setFiltroCompetencia] = useState("");
  const [resultados, setResultados] = useState<Factor[] | null>(null);
  const [buscando, setBuscando] = useState(false);
  const [idBaja, setIdBaja] = useState<number | null>(null);
  const [aviso, setAviso] = useAutoDismissMessage();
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
            (f) =>
              f.id !== editandoId &&
              f.estado === "Activo" &&
              f.competenciaId === compIdNum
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
    setEditandoId(null);
  };

  const cambiarCompetencia = (nuevoId: string) => {
    setCompetenciaId(nuevoId);
    if (nuevoId === "") {
      setNroOrden("");
      return;
    }
    const idNum = Number(nuevoId);
    const usados = factores
      .filter(
        (f) =>
          f.id !== editandoId &&
          f.estado === "Activo" &&
          f.competenciaId === idNum
      )
      .map((f) => f.nroOrden);
    let libre = 1;
    while (usados.includes(libre)) libre += 1;
    setNroOrden(String(libre));
  };

  const cargarResultados = async () => {
    if (resultados === null) return;
    const criterioFactor = filtroFactor.trim();
    const criterioCompetencia = filtroCompetencia.trim();
    if (!criterioFactor && !criterioCompetencia) {
      setResultados(null);
      return;
    }

    try {
      setResultados(
        await onBuscarFactores(criterioFactor, criterioCompetencia)
      );
    } catch (error) {
      setErrores([
        error instanceof Error
          ? error.message
          : "No se pudieron actualizar los factores listados.",
      ]);
    }
  };

  const buscar = async (e: React.FormEvent) => {
    e.preventDefault();
    const criterioFactor = filtroFactor.trim();
    const criterioCompetencia = filtroCompetencia.trim();
    if (!criterioFactor && !criterioCompetencia) {
      setResultados(null);
      setErrores(["Ingresá al menos un criterio de búsqueda."]);
      return;
    }

    setBuscando(true);
    setErrores([]);
    try {
      setResultados(
        await onBuscarFactores(criterioFactor, criterioCompetencia)
      );
    } catch (error) {
      setErrores([
        error instanceof Error
          ? error.message
          : "No se pudieron buscar los factores.",
      ]);
    } finally {
      setBuscando(false);
    }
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
      (f) => f.id !== editandoId && f.codigo.trim().toUpperCase() === cod
    );
    const nombreExiste = factores.some(
      (f) => f.id !== editandoId && f.nombre.trim().toUpperCase() === nom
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
        f.id !== editandoId &&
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

    if (editandoId !== null) {
      const actual = factores.find((f) => f.id === editandoId);
      if (!actual) {
        setErrores(["No se encontró el factor que se intenta modificar."]);
        return;
      }

      const actualizado: Factor = {
        ...actual,
        nombre: nom,
        descripcion: desc,
        competenciaId: compIdNum,
        nroOrden: ordenNum,
      };
      try {
        await onActualizarFactores(
          factores.map((f) => (f.id === editandoId ? actualizado : f))
        );
      } catch (error) {
        setErrores([
          error instanceof Error
            ? error.message
            : "No se pudo actualizar el factor.",
        ]);
        return;
      }
      setErrores([]);
      setAviso(`Se actualizaron los datos de "${nom}".`);
      setCreadoNombre(null);
      resetearCampos();
      setFormularioAbierto(false);
      await cargarResultados();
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
    setAviso(`Se creó el factor "${nom}".`);
    await cargarResultados();
  };

  const iniciarEdicion = (factor: Factor) => {
    setEditandoId(factor.id);
    setFormularioAbierto(true);
    setCodigo(factor.codigo);
    setNombre(factor.nombre);
    setDescripcion(factor.descripcion);
    setCompetenciaId(String(factor.competenciaId));
    setNroOrden(String(factor.nroOrden));
    setCreadoNombre(null);
    setAviso(null);
    setErrores([]);
  };

  const confirmarBaja = async () => {
    const factor = factores.find((f) => f.id === idBaja);
    if (!factor) {
      setErrores(["No se encontró el factor que se intenta eliminar."]);
      return;
    }

    try {
      await onActualizarFactores(
        factores.map((f) =>
          f.id === idBaja ? { ...f, estado: "Dado de baja" } : f
        )
      );
      setErrores([]);
      setAviso(`Se dio de baja el factor "${factor.nombre}".`);
      setIdBaja(null);
      if (editandoId === factor.id) resetearCampos();
      await cargarResultados();
    } catch (error) {
      setErrores([
        error instanceof Error
          ? error.message
          : "No se pudo eliminar el factor.",
      ]);
    }
  };

  // 5.A: eligió "SI" -> vuelve al paso 1
  const cargarOtro = () => {
    resetearCampos();
    setCreadoNombre(null);
    setAviso(null);
  };

  // 5: eligió "NO" -> termina el CU
  const finalizar = () => {
    const creado = creadoNombre;
    resetearCampos();
    setCreadoNombre(null);
    setAviso(null);
    onCerrar(
      creado ? `CU017 finalizado: se dio de alta "${creado}".` : undefined
    );
  };

  const cancelar = () => {
    resetearCampos();
    setCreadoNombre(null);
    setAviso(null);
    onCerrar("Saliste sin guardar los cambios.");
  };
  const cancelarEdicion = () => {
    resetearCampos();
    setAviso(null);
    setFormularioAbierto(false);
  };
  const iniciarAlta = () => {
    resetearCampos();
    setCreadoNombre(null);
    setAviso(null);
    setFormularioAbierto(true);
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
            Gestionar Factores (CDU 017)
          </h2>
          <p className="text-xs text-gray-500">
            Actor: Consultor · Ingreso literal siempre en MAYÚSCULAS
          </p>
        </div>

        <span className="text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200 px-2.5 py-0.5 rounded-full">
          «extend» CDU017
        </span>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row">
        <form onSubmit={buscar} className="grid flex-1 gap-2 sm:grid-cols-3">
          <input
            type="search"
            value={filtroFactor}
            onChange={(e) => setFiltroFactor(e.target.value)}
            placeholder="Nombre del factor"
            aria-label="Buscar por nombre de factor"
            className="min-w-0 rounded border p-2 text-black"
          />
          <input
            type="search"
            value={filtroCompetencia}
            onChange={(e) => setFiltroCompetencia(e.target.value)}
            placeholder="Competencia"
            aria-label="Filtrar por nombre de competencia"
            className="min-w-0 rounded border p-2 text-black"
          />
          <button
            type="submit"
            disabled={buscando}
            className="rounded bg-slate-700 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
          >
            {buscando ? "Buscando..." : "Buscar"}
          </button>
        </form>
        <button
          type="button"
          disabled={buscando}
          onClick={iniciarAlta}
          className="rounded border px-4 py-2 text-sm font-medium text-gray-700 disabled:opacity-50"
        >
          Nuevo
        </button>
      </div>

      {aviso && (
        <p
          className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-900"
          role="status"
        >
          {aviso}
        </p>
      )}

      {erroresGenerales.length > 0 && (
        <div
          className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800"
          role="alert"
        >
          <ul className="list-disc space-y-1 pl-5">
            {erroresGenerales.map((msg) => (
              <li key={msg}>{msg}</li>
            ))}
          </ul>
        </div>
      )}

      {formularioAbierto &&
        (competenciasActivas.length === 0 ? (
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
            ¿Desea cargar otro factor?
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
          {editandoId !== null && (
            <p className="rounded-lg bg-blue-50 p-3 text-sm text-blue-900">
              Se pueden modificar el nombre, la descripción, la competencia y
              el número de orden. El código permanece sin cambios.
            </p>
          )}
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

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1 text-gray-800">
                Código
              </label>
              <input
                type="text"
                value={codigo}
                disabled={editandoId !== null}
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

          <ErrorFeedback errors={errores} />

          <div className="flex gap-3">
            <button
              type="submit"
              className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition"
            >
              {editandoId === null ? "Aceptar" : "Guardar cambios"}
            </button>

            {editandoId !== null && (
              <button
                type="button"
                onClick={cancelarEdicion}
                className="bg-gray-200 text-gray-800 px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-300 transition"
              >
                Cancelar edición
              </button>
            )}

            <button
              type="button"
              onClick={cancelar}
              className="bg-gray-200 text-gray-800 px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-300 transition"
            >
              Cancelar
            </button>
          </div>
        </form>
      ))}

      {resultados !== null && (
        <div className="space-y-4 border-t pt-5">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">
            Factores registrados
          </h3>
          <p className="text-sm text-gray-600">
            La baja lógica de un factor también da de baja sus preguntas
            asociadas.
          </p>
        </div>

        {resultados.length === 0 ? (
          <MensajeInformativo>
            No se encontraron factores.
          </MensajeInformativo>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase text-gray-600">
                <tr>
                  <th scope="col" className="px-3 py-2">Código</th>
                  <th scope="col" className="px-3 py-2">Nombre</th>
                  <th scope="col" className="px-3 py-2">Descripción</th>
                  <th scope="col" className="px-3 py-2">Competencia</th>
                  <th scope="col" className="px-3 py-2">Orden</th>
                  <th scope="col" className="px-3 py-2">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-gray-800">
                {resultados.map((factor) => (
                  <tr key={factor.id}>
                    <td className="px-3 py-2">{factor.codigo}</td>
                    <td className="px-3 py-2 font-medium">{factor.nombre}</td>
                    <td className="max-w-sm px-3 py-2">
                      {factor.descripcion}
                    </td>
                    <td className="px-3 py-2">
                      {competencias.find(
                        (c) => c.id === factor.competenciaId
                      )?.nombre ?? "—"}
                    </td>
                    <td className="px-3 py-2">{factor.nroOrden}</td>
                    <td className="px-3 py-2">
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => iniciarEdicion(factor)}
                          className="rounded border border-blue-300 px-2 py-1 text-blue-700 hover:bg-blue-50"
                        >
                          Editar
                        </button>
                        {idBaja === factor.id ? (
                          <>
                            <span className="basis-full text-xs text-red-700">
                              ¿Confirmás dar de baja este factor y sus
                              preguntas?
                            </span>
                            <button
                              type="button"
                              onClick={confirmarBaja}
                              className="rounded bg-red-700 px-2 py-1 text-white hover:bg-red-800"
                            >
                              Confirmar baja
                            </button>
                            <button
                              type="button"
                              onClick={() => setIdBaja(null)}
                              className="rounded border px-2 py-1"
                            >
                              No
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setErrores([]);
                              setIdBaja(factor.id);
                            }}
                            className="rounded border border-red-300 px-2 py-1 text-red-700 hover:bg-red-50"
                          >
                            Dar de baja
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        </div>
      )}
    </section>
  );
}