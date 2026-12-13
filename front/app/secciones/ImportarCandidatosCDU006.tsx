"use client";

import { useState } from "react";
import { ErrorFeedback, FieldError } from "./form-errors";
import { useAutoDismissMessage } from "./useAutoDismissMessage";

interface ImportarCandidatosProps {
  onImportar: (archivo: File | null) => Promise<string>;
  onSalir: () => void;
}

export default function ImportarCandidatosCDU006({
  onImportar,
  onSalir,
}: ImportarCandidatosProps) {
  const [archivo, setArchivo] = useState<File | null>(null);
  const [procesando, setProcesando] = useState(false);
  const [resultado, setResultado] = useAutoDismissMessage();
  const [error, setError] = useState<string | null>(null);
  const cancelar = () => {
    setArchivo(null);
    setResultado(null);
    setError(null);
    onSalir();
  };

  const procesarImportacion = async (e: React.FormEvent) => {
    e.preventDefault();
    const formulario = e.currentTarget;
    setProcesando(true);
    setResultado(null);
    setError(null);
    try {
      setResultado(await onImportar(archivo));
      setArchivo(null);
      formulario instanceof HTMLFormElement && formulario.reset();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "No se pudo importar el archivo."
      );
    } finally {
      setProcesando(false);
    }
  };

  return (
    <section className="border p-6 rounded-xl shadow-sm bg-white space-y-4">
      <div>
        <h2 className="text-xl font-bold text-gray-900">
          Importar candidatos (CDU 006)
        </h2>
        <p className="text-sm text-gray-600">
          Seleccioná el archivo CSV que se enviará al backend.
        </p>
      </div>

      <form onSubmit={procesarImportacion} className="space-y-4">
        <input
          type="file"
          accept=".csv,.txt"
          onChange={(e) => {
            setArchivo(e.target.files?.[0] ?? null);
            setError(null);
          }}
          className="block w-full text-sm text-gray-600"
        />
        <FieldError messages={error ? [error] : []} />
        <button
          type="submit"
          disabled={procesando}
          className="bg-blue-600 text-white px-5 py-2.5 rounded-lg disabled:opacity-50"
        >
          {procesando ? "Importando..." : "Importar archivo"}
        </button>
        <button
          type="button"
          onClick={cancelar}
          disabled={procesando}
          className="ml-3 bg-gray-200 text-gray-800 px-5 py-2.5 rounded-lg disabled:opacity-50"
        >
          Cancelar
        </button>
      </form>

      {resultado && (
        <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-sm text-emerald-900 space-y-3">
          <p>{resultado}</p>
          <button
            type="button"
            onClick={onSalir}
            className="bg-emerald-700 text-white px-4 py-2 rounded-lg"
          >
            Aceptar
          </button>
        </div>
      )}
      <ErrorFeedback errors={error ? [error] : []} />
    </section>
  );
}
