"use client";

import { useState } from "react";
import type { GrupoOpcionesRespuesta } from "./GestionarPreguntasCDU020";
import {
  ErrorFeedback,
  FieldError,
  mapErrorsToFields,
} from "./form-errors";
import MensajeInformativo from "./MensajeInformativo";
import { useAutoDismissMessage } from "./useAutoDismissMessage";

export interface OpcionRespuestaGestion extends GrupoOpcionesRespuesta {
  descripcion: string;
  estado: "Activa" | "Dada de baja";
}

interface GestionarOpcionesRespuestaProps {
  opcionesRespuesta: OpcionRespuestaGestion[];
  onActualizarOpcionesRespuesta: (
    lista: OpcionRespuestaGestion[]
  ) => Promise<string | undefined>;
  onSalir: () => void;
}

type SubflujoOpcion = null | "CU029" | "CU030";

function filtrarOpciones(
  lista: OpcionRespuestaGestion[],
  criterioNombre: string
): OpcionRespuestaGestion[] {
  const q = criterioNombre.trim().toLowerCase();
  return lista.filter((op) => {
    if (op.estado !== "Activa") return false;
    if (!q) return true;
    return op.nombre.toLowerCase().includes(q);
  });
}

export default function GestionarOpcionesRespuestaCDU024({
  opcionesRespuesta,
  onActualizarOpcionesRespuesta,
  onSalir,
}: GestionarOpcionesRespuestaProps) {
  const [nombreBusqueda, setNombreBusqueda] = useState("");
  const [criterioAplicado, setCriterioAplicado] = useState<string | null>(null);
  const [seleccionadaId, setSeleccionadaId] = useState<string | null>(null);
  const [opcionAEliminar, setOpcionAEliminar] =
    useState<OpcionRespuestaGestion | null>(null);

  const [subflujo, setSubflujo] = useState<SubflujoOpcion>(null);
  const [formNombre, setFormNombre] = useState("");
  const [formDescripcion, setFormDescripcion] = useState("");
  const [formItems, setFormItems] = useState<
    { fila?: number; orden: number; descripcion: string }[]
  >([]);
  const [nuevoItemOrden, setNuevoItemOrden] = useState("1");
  const [nuevoItemTexto, setNuevoItemTexto] = useState("");
  const [erroresSubflujo, setErroresSubflujo] = useState<string[]>([]);
  const [creadaNombre, setCreadaNombre] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { fields: erroresCampo, general: erroresGenerales } =
    mapErrorsToFields(erroresSubflujo, {
      nombre: ["nombre", "longitud excedida"],
      item: [
        "descripcion de opcion",
        "descripción de opción",
        "descripcion en una o mas opciones",
        "lista de opciones",
        "opciones de respuesta",
        "opciones[",
        "fila",
        "cantidad de opciones",
      ],
      descripcion: ["descripcion", "descripción", "longitud excedida"],
      orden: ["orden de visualizacion", "orden de visualización"],
    });

  const [aviso, setAviso] = useAutoDismissMessage();

  const resultados =
    criterioAplicado === null
      ? []
      : filtrarOpciones(opcionesRespuesta, criterioAplicado);

  const opcionSeleccionada =
    resultados.find((op) => op.id === seleccionadaId) ?? null;

  // <-- Acá va la Parte 2 (acciones de CDU024, CU029, CU030 y CU031)
  const resetearSubflujo = () => {
    setFormNombre("");
    setFormDescripcion("");
    setFormItems([]);
    setNuevoItemOrden("1");
    setNuevoItemTexto("");
    setErroresSubflujo([]);
    setCreadaNombre(null);
  };

  const limpiarSubflujo = () => {
    setSubflujo(null);
    resetearSubflujo();
  };
  const buscarOpciones = (e: React.FormEvent) => {
    e.preventDefault();
    setAviso(null);
    setSeleccionadaId(null);
    setCriterioAplicado(nombreBusqueda);
  };

  // 3.A: Nuevo -> CU029 - Dar de alta Opción de Respuesta
  const abrirNuevo = () => {
    setAviso(null);
    setSeleccionadaId(null);
    resetearSubflujo();
    setSubflujo("CU029");
  };

  // 5.A: Modificar -> CU030 - Modificar Opción de Respuesta
  const abrirModificar = () => {
    if (!opcionSeleccionada) return;
    setAviso(null);
    setErroresSubflujo([]);
    setCreadaNombre(null);
    const ordenadas = [...opcionSeleccionada.opciones].sort(
      (a, b) => a.orden - b.orden
    );
    setFormNombre(opcionSeleccionada.nombre);
    setFormDescripcion(opcionSeleccionada.descripcion);
    setFormItems(ordenadas);
    setNuevoItemOrden(String(ordenadas.length + 1));
    setNuevoItemTexto("");
    setSubflujo("CU030");
  };

  const agregarItem = () => {
    const desc = nuevoItemTexto.trim();
    const ordenNum = Number(nuevoItemOrden);

    if (
      nuevoItemOrden.trim() === "" ||
      !Number.isInteger(ordenNum) ||
      ordenNum < 1
    ) {
      setErroresSubflujo([
        "El orden de visualización debe ser un entero positivo.",
      ]);
      return;
    }

    setFormItems((prev) => [
      ...prev,
      { orden: ordenNum, descripcion: desc },
    ]);
    setNuevoItemOrden(String(ordenNum + 1));
    setNuevoItemTexto("");
    setErroresSubflujo([]);
  };

  const cambiarOrdenItem = (idx: number, valor: string) => {
    const num = Number(valor);
    setFormItems((prev) =>
      prev.map((it, i) =>
        i === idx ? { ...it, orden: Number.isNaN(num) ? 0 : num } : it
      )
    );
  };

  const cambiarDescripcionItem = (idx: number, valor: string) => {
    setFormItems((prev) =>
      prev.map((it, i) => (i === idx ? { ...it, descripcion: valor } : it))
    );
  };

  // No renumera solo para poder probar 2.C en defensa
  const quitarItem = (idx: number) => {
    setFormItems((prev) => prev.filter((_, i) => i !== idx));
  };

  const confirmarSubflujo = async (e: React.FormEvent) => {
    e.preventDefault();
    const nombre =
      subflujo === "CU030"
        ? opcionSeleccionada?.nombre ?? formNombre
        : formNombre.trim();
    const descripcion = formDescripcion.trim();
    const itemsLimpios = formItems.map((it) => ({
      fila: it.fila ?? it.orden,
      orden: it.orden,
      descripcion: it.descripcion.trim(),
    }));

    // 2.A: detallar TODAS las omisiones juntas
    const omisiones: string[] = [];
    if (!nombre) omisiones.push("Falta completar Nombre.");
    if (!descripcion) omisiones.push("Falta completar Descripción.");
    if (itemsLimpios.length === 0) {
      omisiones.push("Falta cargar al menos una opción en Lista de Opciones.");
    } else if (itemsLimpios.some((it) => !it.descripcion)) {
      omisiones.push("Falta completar la descripción en una o más opciones.");
    }

    if (omisiones.length > 0) {
      setErroresSubflujo(omisiones);
      return;
    }

    // 2.B: El nombre ya existe
    const excluirId = subflujo === "CU030" ? opcionSeleccionada?.id : null;
    const duplicada = opcionesRespuesta.some(
      (op) =>
        op.estado === "Activa" &&
        op.id !== excluirId &&
        op.nombre.trim().toUpperCase() === nombre.trim().toUpperCase()
    );
    if (duplicada) {
      setErroresSubflujo([`El nombre "${nombre}" ya existe.`]);
      return;
    }

    // 2.C: El orden de visualización no es consecutivo (1, 2, ..., N)
    const ordenes = itemsLimpios.map((it) => it.orden).sort((a, b) => a - b);
    const esConsecutivo = ordenes.every((val, idx) => val === idx + 1);
    if (!esConsecutivo) {
      setErroresSubflujo([
        "El orden de visualización no es consecutivo (debe ser 1, 2, ..., N sin saltos ni repetidos).",
      ]);
      return;
    }

    // 2.D: La descripción de opción está más de una vez
    const conteoDesc = new Map<string, number>();
    for (const it of itemsLimpios) {
      const descripcionNormalizada = it.descripcion.toUpperCase();
      conteoDesc.set(
        descripcionNormalizada,
        (conteoDesc.get(descripcionNormalizada) ?? 0) + 1
      );
    }
    const repetidas = Array.from(conteoDesc.entries())
      .filter(([, cant]) => cant > 1)
      .map(([d]) => d);
    if (repetidas.length > 0) {
      setErroresSubflujo([
        `La descripción de opción está repetida: ${repetidas.join(", ")}.`,
      ]);
      return;
    }

    const ordenadas = [...itemsLimpios].sort((a, b) => a.orden - b.orden);

    if (subflujo === "CU029") {
      const nueva: OpcionRespuestaGestion = {
        id: "",
        nombre,
        descripcion,
        opciones: ordenadas,
        estado: "Activa",
      };
      try {
        await onActualizarOpcionesRespuesta([nueva, ...opcionesRespuesta]);
      } catch (error) {
        setErroresSubflujo([
          error instanceof Error
            ? error.message
            : "No se pudo guardar la opción de respuesta.",
        ]);
        return;
      }
      setErroresSubflujo([]);
      setCreadaNombre(nombre); // Pasos 3 y 4: SI / NO
      setAviso(`Se creó la opción de respuesta "${nombre}".`);
      return;
    }

    if (subflujo === "CU030" && opcionSeleccionada) {
      const actualizada = opcionesRespuesta.map((op) =>
        op.id === opcionSeleccionada.id
          ? { ...op, nombre, descripcion, opciones: ordenadas }
          : op
      );
      try {
        await onActualizarOpcionesRespuesta(actualizada);
      } catch (error) {
        setErroresSubflujo([
          error instanceof Error
            ? error.message
            : "No se pudo actualizar la opción de respuesta.",
        ]);
        return;
      }
      limpiarSubflujo();
      setAviso(`CU030 finalizado: se modificó "${nombre}".`);
    }
  };

  // 5.A: eligió "SI" -> vuelve al punto 1 de CU029
  const cargarOtraOpcion = () => {
    resetearSubflujo();
    setAviso(null);
  };

  // 5: eligió "NO" -> termina CU029
  const finalizarAltaOpcion = () => {
    const creada = creadaNombre;
    limpiarSubflujo();
    if (creada) {
      setAviso(`CU029 finalizado: se dio de alta "${creada}".`);
    }
  };

  // 5.B: Eliminar -> CU031 - Dar de baja Opción de Respuesta
  const eliminarSeleccionada = () => {
    if (!opcionSeleccionada) {
      setError(
        "Seleccioná una opción de respuesta de la lista antes de presionar Eliminar."
      );
      return;
    }

    setError(null);
    setAviso(null);
    setOpcionAEliminar(opcionSeleccionada);
  };

  const confirmarEliminacion = async () => {
    if (!opcionAEliminar) return;
    const nombreEliminada = opcionAEliminar.nombre;
    const actualizada = opcionesRespuesta.map((op) =>
      op.id === opcionAEliminar.id
        ? { ...op, estado: "Dada de baja" as const }
        : op
    );
    let mensajeBackend: string | undefined;
    try {
      mensajeBackend = await onActualizarOpcionesRespuesta(actualizada);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "No se pudo eliminar la opción de respuesta."
      );
      return;
    }
    if (!mensajeBackend?.trim()) {
      setError("El backend no devolvió un mensaje de eliminación.");
      return;
    }
    setSeleccionadaId(null);
    setOpcionAEliminar(null);
    limpiarSubflujo();
    setAviso(mensajeBackend);
  };

  const cancelarEliminacion = () => {
    salirSinGuardar();
  };

  // Observación: Salir sin guardar en cualquier flujo
  const salirSinGuardar = () => {
    setNombreBusqueda("");
    setCriterioAplicado(null);
    setSeleccionadaId(null);
    setOpcionAEliminar(null);
    limpiarSubflujo();
    setError(null);
    setAviso(null);
    onSalir();
  };

  // <-- Acá va la Parte 3 (JSX y cierre)
  return (
    <div className="space-y-6">
      <section className="border p-6 rounded-xl shadow-sm bg-white space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-xl font-bold text-gray-900">
              Gestionar Opciones de Respuestas (CDU 024)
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

        <form onSubmit={buscarOpciones} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1 text-gray-800">
              Nombre de la opción de respuesta
            </label>
            <input
              type="text"
              value={nombreBusqueda}
              onChange={(e) => setNombreBusqueda(e.target.value)}
              placeholder="Dejá vacío y presioná Buscar para ver todas"
              className="w-full border p-2 rounded text-black bg-white"
            />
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

        {aviso && (
          <div className="p-3 rounded-lg bg-blue-50 border border-blue-200 text-sm text-blue-900">
            {aviso}
          </div>
        )}
      </section>

      {error && (
        <p className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-800" role="alert">
          {error}
        </p>
      )}
      <ErrorFeedback
        errors={[...erroresSubflujo, ...(error ? [error] : [])]}
      />

      {subflujo !== null && (
        <section className="border p-6 rounded-xl shadow-sm bg-white space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-lg font-bold text-gray-900">
              {subflujo === "CU029"
                ? "CU029 – Dar de alta Opción de Respuesta"
                : "CU030 – Modificar Opción de Respuesta"}
            </h3>
            <span className="text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200 px-2.5 py-0.5 rounded-full">
              «extend» {subflujo}
            </span>
          </div>

          {subflujo === "CU029" && creadaNombre !== null ? (
            <div className="p-4 rounded-lg bg-emerald-50 border border-emerald-200 space-y-3">
              <p className="text-sm font-medium text-emerald-950">
                ¿Desea cargar otra opción de respuesta?
              </p>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={cargarOtraOpcion}
                  className="bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-emerald-700 transition"
                >
                  SI
                </button>
                <button
                  type="button"
                  onClick={finalizarAltaOpcion}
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
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1 text-gray-800">
                    Nombre
                  </label>
                  <input
                    type="text"
                    value={formNombre}
                    onChange={(e) => setFormNombre(e.target.value)}
                    disabled={subflujo === "CU030"}
                    placeholder="EJ: ESCALA DE FRECUENCIA"
                    className="w-full border p-2 rounded text-black bg-white disabled:bg-gray-200 disabled:text-gray-500 disabled:cursor-not-allowed disabled:select-none"
                  />
                  <FieldError messages={erroresCampo.nombre} />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1 text-gray-800">
                    Descripción
                  </label>
                  <input
                    type="text"
                    value={formDescripcion}
                    onChange={(e) =>
                      setFormDescripcion(
                        subflujo === "CU030"
                          ? e.target.value.toUpperCase()
                          : e.target.value
                      )
                    }
                    placeholder="EJ: MIDE FRECUENCIA DE CONDUCTAS"
                    className="w-full border p-2 rounded text-black bg-white"
                  />
                  <FieldError messages={erroresCampo.descripcion} />
                </div>
              </div>

              <div className="border rounded-lg p-4 bg-gray-50 space-y-3">
                <p className="text-sm font-semibold text-gray-800">
                  Lista de Opciones (orden de visualización y descripción)
                </p>

                <div className="flex flex-wrap items-center gap-2">
                  {subflujo === "CU029" && (
                    <>
                      <div className="w-full sm:w-28">
                        <input
                          type="number"
                          min={1}
                          step={1}
                          value={nuevoItemOrden}
                          onChange={(e) => setNuevoItemOrden(e.target.value)}
                          placeholder="Orden"
                          className="w-full border p-2 rounded text-black bg-white"
                        />
                        <FieldError messages={erroresCampo.orden} />
                      </div>
                      <input
                        type="text"
                        value={nuevoItemTexto}
                        onChange={(e) => setNuevoItemTexto(e.target.value)}
                        placeholder="EJ: SIEMPRE"
                        className="w-full sm:flex-1 border p-2 rounded text-black bg-white"
                      />
                    </>
                  )}
                  {subflujo === "CU029" && (
                    <button
                      type="button"
                      onClick={agregarItem}
                      className="bg-slate-800 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-slate-900 transition"
                    >
                      Agregar
                    </button>
                  )}
                </div>

                {formItems.length > 0 && (
                  <ul className="divide-y bg-white border rounded-lg text-sm">
                    {formItems.map((it, idx) => (
                      <li
                        key={idx}
                        className="grid sm:grid-cols-[90px_1fr_auto] items-center gap-2 px-3 py-2"
                      >
                        <input
                          type="number"
                          min={1}
                          step={1}
                          value={it.orden}
                          onChange={(e) =>
                            cambiarOrdenItem(idx, e.target.value)
                          }
                          className="w-full border p-1.5 rounded text-black bg-white"
                        />
                        <input
                          type="text"
                          value={it.descripcion}
                          onChange={(e) =>
                            cambiarDescripcionItem(
                              idx,
                              subflujo === "CU030"
                                ? e.target.value.toUpperCase()
                                : e.target.value
                            )
                          }
                          className="w-full border p-1.5 rounded text-black bg-white"
                        />
                        {subflujo === "CU029" && (
                          <button
                            type="button"
                            onClick={() => quitarItem(idx)}
                            className="text-xs font-semibold text-red-700 hover:underline"
                          >
                            Quitar
                          </button>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
                <FieldError messages={erroresCampo.item} />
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
              disabled={!opcionSeleccionada}
              className="text-xs font-semibold bg-amber-100 text-amber-900 hover:bg-amber-200 disabled:opacity-40 px-3 py-1.5 rounded transition"
            >
              Modificar
            </button>

            <button
              type="button"
              onClick={eliminarSeleccionada}
              disabled={!opcionSeleccionada}
              className="text-xs font-semibold bg-red-100 text-red-800 hover:bg-red-200 disabled:opacity-40 px-3 py-1.5 rounded transition"
            >
              Eliminar
            </button>
          </div>
        </div>

        {opcionAEliminar && (
          <div className="p-4 rounded-lg bg-red-50 border border-red-200 space-y-3">
            <p className="text-sm font-medium text-red-950">
              Los datos de la opción de respuesta {opcionAEliminar.nombre} serán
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

        {criterioAplicado === null ? (
          <p className="text-sm text-gray-500 italic">
            Ingresá un nombre (o dejalo vacío) y presioná Buscar, o presioná
            Nuevo.
          </p>
        ) : resultados.length === 0 ? (
          <MensajeInformativo>
            No se encontraron opciones de respuesta que coincidan.
          </MensajeInformativo>
        ) : (
          <div className="overflow-x-auto bg-white rounded-lg border">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 border-b text-gray-700">
                <tr>
                  <th className="p-3 font-semibold">Nombre</th>
                  <th className="p-3 font-semibold">Descripción</th>
                </tr>
              </thead>
              <tbody>
                {resultados.map((op) => {
                  const seleccionada = op.id === seleccionadaId;
                  return (
                    <tr
                      key={op.id}
                      onClick={() => {
                        setSeleccionadaId(op.id);
                        if (subflujo === "CU030") limpiarSubflujo();
                      }}
                      className={`border-b last:border-b-0 cursor-pointer transition ${
                        seleccionada ? "bg-blue-50" : "hover:bg-gray-50"
                      }`}
                    >
                      <td className="p-3 font-medium text-gray-900">
                        {op.nombre}
                      </td>
                      <td className="p-3 text-gray-700">{op.descripcion}</td>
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