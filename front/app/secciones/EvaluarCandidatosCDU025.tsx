'use client';

import { useState } from 'react';
import { Candidato } from './GestionarCandidatosCDU002';
import '../globals.css';

interface EvaluarCandidatosProps {
  candidatos: Candidato[];
  onGuardarEvaluacion: (
    candidatoId: number,
    puntaje: number,
    observaciones: string
  ) => void;
}

export default function EvaluarCandidatosCDU025({
  candidatos,
  onGuardarEvaluacion,
}: EvaluarCandidatosProps) {
  const candidatosActivos = candidatos.filter((c) => c.estado === 'Activo');

  const [candidatoId, setCandidatoId] = useState<number>(
    candidatosActivos[0]?.id ?? 0
  );
  const [puntaje, setPuntaje] = useState<string>('80');
  const [observaciones, setObservaciones] = useState<string>('');
  const [mensajeExito, setMensajeExito] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!candidatoId) return;

    onGuardarEvaluacion(Number(candidatoId), Number(puntaje), observaciones);
    setObservaciones('');
    setMensajeExito(true);
    setTimeout(() => setMensajeExito(false), 3000);
  };

  return (
    <section className="border p-6 rounded-xl shadow-sm bg-white space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-gray-900">Evaluar a Candidatos</h2>
        <span className="text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200 px-2.5 py-0.5 rounded-full">
          CDU025
        </span>
      </div>

      {candidatosActivos.length === 0 ? (
        <p className="text-sm text-gray-500 italic">
          No hay candidatos activos disponibles para evaluar.
        </p>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">
                Seleccionar Candidato Activo
              </label>
              <select
                value={candidatoId}
                onChange={(e) => setCandidatoId(Number(e.target.value))}
                className="w-full border p-2 rounded text-black bg-white"
              >
                {candidatosActivos.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nombre} — {c.puesto}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                Puntaje obtenido (0 a 100)
              </label>
              <input
                type="number"
                min={0}
                max={100}
                value={puntaje}
                onChange={(e) => setPuntaje(e.target.value)}
                className="w-full border p-2 rounded text-black"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">
              Observaciones del Consultor
            </label>
            <textarea
              rows={3}
              value={observaciones}
              onChange={(e) => setObservaciones(e.target.value)}
              placeholder="Fortalezas técnicas, habilidades blandas, resultado de entrevista..."
              className="w-full border p-2 rounded text-black"
              required
            />
          </div>

          <div className="flex items-center gap-4">
            <button
              type="submit"
              className="bg-blue-600 text-white px-5 py-2.5 rounded-lg hover:bg-blue-700 transition"
            >
              Guardar Evaluación
            </button>

            {mensajeExito && (
              <span className="text-sm font-semibold text-green-700">
                ✓ Evaluación guardada correctamente
              </span>
            )}
          </div>
        </form>
      )}
    </section>
  );
}