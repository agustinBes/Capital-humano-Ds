'use client';

import { useState } from 'react';
import { Candidato } from './GestionarCandidatosCDU002';
import '../globals.css';

interface CompletarCuestionarioProps {
  candidatos: Candidato[];
  onEnviarCuestionario: (candidatoId: number, respuestasResumen: string) => void;
}

export default function CompletarCuestionarioCDU026({
  candidatos,
  onEnviarCuestionario,
}: CompletarCuestionarioProps) {
  const candidatosActivos = candidatos.filter((c) => c.estado === 'Activo');

  const [candidatoId, setCandidatoId] = useState<number>(
    candidatosActivos[0]?.id ?? 0
  );
  const [respuesta1, setRespuesta1] = useState('');
  const [respuesta2, setRespuesta2] = useState('');
  const [respuesta3, setRespuesta3] = useState('');
  const [enviado, setEnviado] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!candidatoId) return;

    const resumen = `Cuestionario CDU026 completado | Exp: ${respuesta1} | Motivación: ${respuesta2} | Disponibilidad: ${respuesta3}`;
    onEnviarCuestionario(Number(candidatoId), resumen);

    setRespuesta1('');
    setRespuesta2('');
    setRespuesta3('');
    setEnviado(true);
    setTimeout(() => setEnviado(false), 3500);
  };

  return (
    <section className="max-w-2xl mx-auto border p-6 rounded-xl shadow-sm bg-white space-y-5">
      <div className="flex items-center justify-between border-b pb-3">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-purple-700 bg-purple-100 px-2.5 py-0.5 rounded-full">
            Actor: Candidato • uc Evaluaciones
          </span>
          <h2 className="text-xl font-bold text-gray-900 mt-2">
            Completar Cuestionario
          </h2>
        </div>
        <span className="text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200 px-2.5 py-0.5 rounded-full">
          CDU026
        </span>
      </div>

      {candidatosActivos.length === 0 ? (
        <p className="text-sm text-gray-500 italic">
          No hay candidatos activos registrados para completar el cuestionario.
        </p>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Identificate como Candidato
            </label>
            <select
              value={candidatoId}
              onChange={(e) => setCandidatoId(Number(e.target.value))}
              className="w-full border p-2 rounded text-black bg-white"
            >
              {candidatosActivos.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nombre} — Postulante a {c.puesto}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              1. ¿Cuál es tu experiencia principal relacionada con el puesto?
            </label>
            <textarea
              rows={2}
              value={respuesta1}
              onChange={(e) => setRespuesta1(e.target.value)}
              placeholder="Describí brevemente tus proyectos o roles anteriores..."
              className="w-full border p-2 rounded text-black"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              2. ¿Qué te motiva a postularte a esta búsqueda?
            </label>
            <textarea
              rows={2}
              value={respuesta2}
              onChange={(e) => setRespuesta2(e.target.value)}
              placeholder="Contanos tus objetivos profesionales..."
              className="w-full border p-2 rounded text-black"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              3. Disponibilidad horaria e incorporación
            </label>
            <input
              type="text"
              value={respuesta3}
              onChange={(e) => setRespuesta3(e.target.value)}
              placeholder="Ej: Full-time, incorporación inmediata"
              className="w-full border p-2 rounded text-black"
              required
            />
          </div>

          <div className="flex items-center gap-4 pt-2">
            <button
              type="submit"
              className="bg-purple-600 text-white font-semibold px-5 py-2.5 rounded-lg hover:bg-purple-700 transition"
            >
              Enviar Cuestionario
            </button>

            {enviado && (
              <span className="text-sm font-semibold text-green-700">
                ✓ Cuestionario enviado correctamente
              </span>
            )}
          </div>
        </form>
      )}
    </section>
  );
}