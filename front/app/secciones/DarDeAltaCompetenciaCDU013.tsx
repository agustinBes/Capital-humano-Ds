"use client";

import { useState } from "react";
import {
  ErrorFeedback,
  FieldError,
  mapErrorsToFields,
} from "./form-errors";
import MensajeInformativo from "./MensajeInformativo";
import { useAutoDismissMessage } from "./useAutoDismissMessage";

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
  onBuscarCompetencias: (criterio: string) => Promise<Competencia[]>;
  onCerrar: (mensaje?: string) => void;
}

export default function DarDeAltaCompetenciaCDU013({
  competencias,
  onActualizarCompetencias,
  onBuscarCompetencias,
  onCerrar,
}: DarDeAltaCompetenciaProps) {
  const [codigo, setCodigo] = useState("");
  const [nombre, setNombre] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [tipo, setTipo] = useState<Competencia["tipo"] | "">("");
  const [errores, setErrores] = useState<string[]>([]);
  const [creadaNombre, setCreadaNombre] = useState<string | null>(null);
  const [editandoId, setEditandoId] = useState<number | null>(null);
  const [formularioAbierto, setFormularioAbierto] = useState(false);
  const [filtro, setFiltro] = useState("");
  const [resultados, setResultados] = useState<Competencia[] | null>(null);
  const [buscando, setBuscando] = useState(false);
  const [idBaja, setIdBaja] = useState<number | null>(null);
  const [aviso, setAviso] = useAutoDismissMessage();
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
    setEditandoId(null);
  };

  const cargarResultados = async () => {
    if (resultados === null) return;
    const criterio = filtro.trim();

    try {
      setResultados(await onBuscarCompetencias(criterio));
    } catch (error) {
      setErrores([
        error instanceof Error
          ? error.message
          : "No se pudieron actualizar las competencias listadas.",
      ]);
    }
  };

  const buscar = async (e: React.FormEvent) => {
    e.preventDefault();
    const criterio = filtro.trim();
    setBuscando(true);
    setErrores([]);
    try {
      setResultados(await onBuscarCompetencias(criterio));
    } catch (error) {
      setErrores([
        error instanceof Error
          ? error.message
          : "No se pudieron buscar las competencias.",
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
      (c) =>
        c.id !== editandoId && c.codigo.trim().toUpperCase() === cod
    );
    const nombreExiste = competencias.some(
      (c) => c.id !== editandoId && c.nombre.trim().toUpperCase() === nom
    );

    if (codigoExiste || nombreExiste) {
      const duplicados: string[] = [];
      if (codigoExiste) duplicados.push(`El código "${cod}" ya existe.`);
      if (nombreExiste) duplicados.push(`El nombre "${nom}" ya existe.`);
      setErrores(duplicados);
      return;
    }

    if (editandoId !== null) {
      const actual = competencias.find((c) => c.id === editandoId);
      if (!actual) {
        setErrores(["No se encontró la competencia que se intenta modificar."]);
        return;
      }

      const actualizada = { ...actual, nombre: nom, descripcion: desc };
      try {
        await onActualizarCompetencias(
          competencias.map((c) => (c.id === editandoId ? actualizada : c))
        );
      } catch (error) {
        setErrores([
          error instanceof Error
            ? error.message
            : "No se pudo actualizar la competencia.",
        ]);
        return;
      }
      setAviso(`Se actualizaron los datos de "${nom}".`);
      setCreadaNombre(null);
      resetearCampos();
      setFormularioAbierto(false);
      await cargarResultados();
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
    setAviso(`Se creó la competencia "${nom}".`);
    await cargarResultados();
  };

  const iniciarEdicion = (competencia: Competencia) => {
    setEditandoId(competencia.id);
    setFormularioAbierto(true);
    setCodigo(competencia.codigo);
    setNombre(competencia.nombre);
    setDescripcion(competencia.descripcion);
    setTipo(competencia.tipo);
    setCreadaNombre(null);
    setAviso(null);
    setErrores([]);
  };

  const confirmarBaja = async () => {
    const competencia = competencias.find((c) => c.id === idBaja);
    if (!competencia) {
      setErrores(["No se encontró la competencia que se intenta eliminar."]);
      return;
    }

    try {
      await onActualizarCompetencias(
        competencias.map((c) =>
          c.id === idBaja ? { ...c, estado: "Dada de baja" } : c
        )
      );
      setErrores([]);
      setAviso(`Se dio de baja la competencia "${competencia.nombre}".`);
      setIdBaja(null);
      if (editandoId === competencia.id) resetearCampos();
      await cargarResultados();
    } catch (error) {
      setErrores([
        error instanceof Error
          ? error.message
          : "No se pudo eliminar la competencia.",
      ]);
    }
  };

  // 5.A: eligió "SI" -> vuelve al paso 1
  const cargarOtra = () => {
    resetearCampos();
    setCreadaNombre(null);
    setAviso(null);
  };

  // 5: eligió "NO" -> termina el CU
  const finalizar = () => {
    const creada = creadaNombre;
    resetearCampos();
    setCreadaNombre(null);
    setAviso(null);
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
  const cancelarEdicion = () => {
    resetearCampos();
    setAviso(null);
    setFormularioAbierto(false);
  };
  const iniciarAlta = () => {
    resetearCampos();
    setCreadaNombre(null);
    setAviso(null);
    setFormularioAbierto(true);
  };
  return (
    <section className="border p-6 rounded-xl shadow-sm bg-white space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-xl font-bold text-gray-900">
            Gestionar Competencias (CDU 013)
          </h2>
          <p className="text-xs text-gray-500">
            Actor: Consultor · Ingreso literal siempre en MAYÚSCULAS
          </p>
        </div>

        <span className="text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200 px-2.5 py-0.5 rounded-full">
          «extend» CDU013
        </span>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row">
        <form onSubmit={buscar} className="flex min-w-0 flex-1 flex-col gap-2 sm:flex-row">
          <input
            type="search"
            value={filtro}
            onChange={(e) => setFiltro(e.target.value)}
            placeholder="Buscar por nombre"
            aria-label="Buscar competencias por nombre"
            className="min-w-0 flex-1 rounded border p-2 text-black"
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
        (creadaNombre !== null ? (
        <div className="p-4 rounded-lg bg-emerald-50 border border-emerald-200 space-y-3">
          <p className="text-sm font-medium text-emerald-950">
            ¿Desea cargar otra competencia?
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
          {editandoId !== null && (
            <p className="rounded-lg bg-blue-50 p-3 text-sm text-blue-900">
              Se pueden modificar el nombre y la descripción. El código y el
              tipo permanecen sin cambios.
            </p>
          )}
          <div>
            <label className="block text-sm font-medium mb-1 text-gray-800">
              Tipo
            </label>
            <select
              value={tipo}
              disabled={editandoId !== null}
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
            Competencias registradas
          </h3>
          <p className="text-sm text-gray-600">
            El código y el tipo no se modifican luego del alta.
          </p>
        </div>

        {resultados.length === 0 ? (
          <MensajeInformativo>
            No se encontraron competencias.
          </MensajeInformativo>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase text-gray-600">
                <tr>
                  <th scope="col" className="px-3 py-2">Código</th>
                  <th scope="col" className="px-3 py-2">Nombre</th>
                  <th scope="col" className="px-3 py-2">Descripción</th>
                  <th scope="col" className="px-3 py-2">Tipo</th>
                  <th scope="col" className="px-3 py-2">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-gray-800">
                {resultados.map((competencia) => (
                  <tr key={competencia.id}>
                    <td className="px-3 py-2">{competencia.codigo}</td>
                    <td className="px-3 py-2 font-medium">
                      {competencia.nombre}
                    </td>
                    <td className="max-w-sm px-3 py-2">
                      {competencia.descripcion}
                    </td>
                    <td className="px-3 py-2">{competencia.tipo}</td>
                    <td className="px-3 py-2">
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => iniciarEdicion(competencia)}
                          className="rounded border border-blue-300 px-2 py-1 text-blue-700 hover:bg-blue-50"
                        >
                          Editar
                        </button>
                        {idBaja === competencia.id ? (
                          <>
                            <span className="basis-full text-xs text-red-700">
                              ¿Confirmás dar de baja esta competencia?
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
                              setIdBaja(competencia.id);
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