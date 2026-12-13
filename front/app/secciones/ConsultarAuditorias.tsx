"use client";

import { useEffect, useState } from "react";
import { backendJson, type AuditoriaDto } from "../../modelos/backend-api";
import MensajeInformativo from "./MensajeInformativo";

interface ConsultarAuditoriasProps {
  token: string;
}

export default function ConsultarAuditorias({
  token,
}: ConsultarAuditoriasProps) {
  const [auditorias, setAuditorias] = useState<AuditoriaDto[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let vigente = true;

    backendJson<AuditoriaDto[]>("/auditorias/lista", token)
      .then((resultado) => {
        if (vigente) setAuditorias(resultado);
      })
      .catch((fallo: unknown) => {
        if (vigente) {
          setError(
            fallo instanceof Error
              ? fallo.message
              : "No se pudieron cargar las auditorías."
          );
        }
      })
      .finally(() => {
        if (vigente) setCargando(false);
      });

    return () => {
      vigente = false;
    };
  }, [token]);

  return (
    <section className="mx-auto max-w-6xl rounded-xl border bg-white p-6 shadow-sm">
      <h1 className="mb-5 text-2xl font-bold text-gray-900">Auditorías</h1>

      {cargando ? (
        <p className="text-sm text-gray-600" role="status">
          Cargando auditorías...
        </p>
      ) : error ? (
        <p
          className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800"
          role="alert"
        >
          {error}
        </p>
      ) : auditorias.length === 0 ? (
        <MensajeInformativo>
          Todavía no hay auditorías registradas.
        </MensajeInformativo>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 text-left text-sm">
            <thead className="bg-gray-50 text-xs uppercase text-gray-600">
              <tr>
                <th scope="col" className="px-4 py-3">Registro</th>
                <th scope="col" className="px-4 py-3">Tipo</th>
                <th scope="col" className="px-4 py-3">Fecha</th>
                <th scope="col" className="px-4 py-3">Consultor</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-gray-800">
              {auditorias.map((auditoria) => {
                const fecha = new Date(auditoria.fecha);
                return (
                  <tr key={auditoria.id}>
                    <td className="px-4 py-3 font-medium">
                      {auditoria.registro}
                    </td>
                    <td className="px-4 py-3">{auditoria.tipo}</td>
                    <td className="px-4 py-3">
                      {Number.isNaN(fecha.getTime())
                        ? auditoria.fecha
                        : fecha.toLocaleString("es-AR")}
                    </td>
                    <td className="px-4 py-3">{auditoria.consultor}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
