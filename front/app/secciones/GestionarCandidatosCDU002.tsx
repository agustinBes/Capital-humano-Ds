"use client";

import { useState } from "react";
import { ErrorFeedback, FieldError } from "./form-errors";

export interface Candidato {
  id: number;
  nombre: string;
  apellido: string;
  dni: string;
  email: string;
  fecha: string;
  tipoDocumento: string;
  nacionalidad: string;
  genero: string;
  escolaridad: string;
  estado: "Activo";
}

interface GestionarCandidatosProps {
  candidatos: Candidato[];
  onBuscar: (criterio: string) => Promise<void>;
  onSalir: () => void;
}

export default function GestionarCandidatosCDU002({
  candidatos,
  onBuscar,
  onSalir,
}: GestionarCandidatosProps) {
  const [busqueda, setBusqueda] = useState("");
  const [buscando, setBuscando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const buscar = async (e: React.FormEvent) => {
    e.preventDefault();
    setBuscando(true);
    setError(null);
    try {
      await onBuscar(busqueda.trim());
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "No se pudieron buscar los candidatos."
      );
    } finally {
      setBuscando(false);
    }
  };

  return (
    <section className="space-y-5">
      <div className="border p-6 rounded-xl shadow-sm bg-white space-y-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900">
            Consultar candidatos (CDU 002)
          </h2>
          <p className="text-sm text-gray-600">
            Los datos se consultan desde el backend.
          </p>
        </div>

        <form onSubmit={buscar} className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1">
            <input
              type="search"
              value={busqueda}
              onChange={(e) => {
                setBusqueda(e.target.value);
                setError(null);
              }}
              placeholder="Buscar por nombre, apellido o número de candidato"
              className="w-full border p-2 rounded text-black bg-white"
            />
            <FieldError messages={error ? [error] : []} />
          </div>
          <button
            type="submit"
            disabled={buscando}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg disabled:opacity-50"
          >
            {buscando ? "Buscando..." : "Buscar"}
          </button>
          <button
            type="button"
            onClick={onSalir}
            className="bg-gray-200 text-gray-800 px-4 py-2 rounded-lg"
          >
            Cancelar
          </button>
        </form>
        <ErrorFeedback errors={error ? [error] : []} />
      </div>

      <div className="overflow-x-auto bg-white rounded-xl border shadow-sm">
        {candidatos.length === 0 ? (
          <p className="p-5 text-sm text-gray-500">
            No se encontraron candidatos.
          </p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 border-b text-gray-700">
              <tr>
                <th className="p-3 font-semibold">N.º</th>
                <th className="p-3 font-semibold">Nombre</th>
                <th className="p-3 font-semibold">Documento</th>
                <th className="p-3 font-semibold">Correo</th>
                <th className="p-3 font-semibold">Fecha de nacimiento</th>
              </tr>
            </thead>
            <tbody>
              {candidatos.map((candidato) => (
                <tr key={candidato.id} className="border-b last:border-b-0">
                  <td className="p-3">{candidato.id}</td>
                  <td className="p-3">
                    {candidato.nombre} {candidato.apellido}
                  </td>
                  <td className="p-3">
                    {candidato.tipoDocumento} {candidato.dni}
                  </td>
                  <td className="p-3">{candidato.email}</td>
                  <td className="p-3">{candidato.fecha}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
}
