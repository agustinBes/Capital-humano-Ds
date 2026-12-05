'use client';

import { useState } from 'react';
import '../globals.css';

export interface Candidato {
  id: number;
  nombre: string;
  dni: string;
  email: string;
  puesto: string;
  estado: 'Activo' | 'Dado de baja';
  puntajeEvaluacion?: number;
  observaciones?: string;
}

interface GestionarCandidatosProps {
  candidatos: Candidato[];
  onActualizarCandidatos: (lista: Candidato[]) => void;
}

export default function GestionarCandidatosCDU002({
  candidatos,
  onActualizarCandidatos,
}: GestionarCandidatosProps) {
  // Estados de búsqueda (CDU002)
  const [busqueda, setBusqueda] = useState('');
  const [filtroEstado, setFiltroEstado] = useState<'Todos' | 'Activo' | 'Dado de baja'>('Activo');

  // Estados para Alta (CDU003) y Modificación (CDU004)
  const [editandoId, setEditandoId] = useState<number | null>(null);
  const [nombre, setNombre] = useState('');
  const [dni, setDni] = useState('');
  const [email, setEmail] = useState('');
  const [puesto, setPuesto] = useState('Desarrollador/a Frontend');

  const guardarCandidato = (e: React.FormEvent) => {
    e.preventDefault();

    if (editandoId !== null) {
      // CDU004 - Modificar candidato
      onActualizarCandidatos(
        candidatos.map((c) =>
          c.id === editandoId ? { ...c, nombre, dni, email, puesto } : c
        )
      );
      setEditandoId(null);
    } else {
      // CDU003 - Dar de Alta Candidato
      const nuevo: Candidato = {
        id: Date.now(),
        nombre,
        dni,
        email,
        puesto,
        estado: 'Activo',
      };
      onActualizarCandidatos([nuevo, ...candidatos]);
    }

    limpiarFormulario();
  };

  const cargarParaEditar = (candidato: Candidato) => {
    setEditandoId(candidato.id);
    setNombre(candidato.nombre);
    setDni(candidato.dni);
    setEmail(candidato.email);
    setPuesto(candidato.puesto);
  };

  const darDeBajaCandidato = (id: number) => {
    // CDU005 - Dar de baja Candidato
    onActualizarCandidatos(
      candidatos.map((c) =>
        c.id === id ? { ...c, estado: 'Dado de baja' } : c
      )
    );
  };

  const limpiarFormulario = () => {
    setEditandoId(null);
    setNombre('');
    setDni('');
    setEmail('');
    setPuesto('Desarrollador/a Frontend');
  };

  const candidatosFiltrados = candidatos.filter((c) => {
    const coincideTexto =
      c.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
      c.dni.includes(busqueda) ||
      c.puesto.toLowerCase().includes(busqueda.toLowerCase());
    const coincideEstado = filtroEstado === 'Todos' || c.estado === filtroEstado;
    return coincideTexto && coincideEstado;
  });

  return (
    <div className="space-y-8">
      {/* FORMULARIO ALTA (CDU003) Y MODIFICACIÓN (CDU004) */}
      <section className="border p-6 rounded-xl shadow-sm bg-white">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-gray-900">
            {editandoId !== null
              ? 'Modificar Candidato (CDU004)'
              : 'Dar de Alta Candidato (CDU003)'}
          </h2>
          <span className="text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200 px-2.5 py-0.5 rounded-full">
            {editandoId !== null ? '«include» CDU004' : '«extend» CDU003'}
          </span>
        </div>

        <form onSubmit={guardarCandidato} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Nombre completo</label>
              <input
                type="text"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                placeholder="Ej: Ana García"
                className="w-full border p-2 rounded text-black"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">DNI</label>
              <input
                type="text"
                value={dni}
                onChange={(e) => setDni(e.target.value)}
                placeholder="Ej: 39.123.456"
                className="w-full border p-2 rounded text-black"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="ana@email.com"
                className="w-full border p-2 rounded text-black"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Puesto al que postula</label>
              <select
                value={puesto}
                onChange={(e) => setPuesto(e.target.value)}
                className="w-full border p-2 rounded text-black bg-white"
              >
                <option value="Desarrollador/a Frontend">Desarrollador/a Frontend</option>
                <option value="Desarrollador/a Backend">Desarrollador/a Backend</option>
                <option value="Analista Funcional">Analista Funcional</option>
                <option value="QA Tester">QA Tester</option>
              </select>
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
            >
              {editandoId !== null ? 'Guardar Cambios' : 'Registrar Candidato'}
            </button>

            {editandoId !== null && (
              <button
                type="button"
                onClick={limpiarFormulario}
                className="bg-gray-200 text-gray-800 px-4 py-2 rounded-lg hover:bg-gray-300 transition"
              >
                Cancelar edición
              </button>
            )}
          </div>
        </form>
      </section>

      {/* LISTADO Y GESTIÓN (CDU002 + CDU004 + CDU005) */}
      <section className="bg-gray-100 p-5 rounded-xl space-y-4 shadow-sm">
        <div className="flex items-center justify-between">
          <h2 className="font-bold text-lg text-gray-800">
            Padrón de Candidatos (CDU002)
          </h2>
          <span className="text-xs font-semibold text-gray-600">
            {candidatosFiltrados.length} resultados
          </span>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar por nombre, DNI o puesto..."
            className="flex-1 border p-2 rounded text-black bg-white"
          />

          <select
            value={filtroEstado}
            onChange={(e) => setFiltroEstado(e.target.value as 'Todos' | 'Activo' | 'Dado de baja')}
            className="border p-2 rounded text-black bg-white"
          >
            <option value="Activo">Solo Activos</option>
            <option value="Dado de baja">Dados de baja</option>
            <option value="Todos">Todos</option>
          </select>
        </div>

        <div className="grid gap-3 pt-2">
          {candidatosFiltrados.length === 0 ? (
            <p className="text-sm text-gray-500 italic">
              No se encontraron candidatos con ese criterio.
            </p>
          ) : (
            candidatosFiltrados.map((cand) => (
              <div
                key={cand.id}
                className="bg-white p-4 rounded-lg border flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm"
              >
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-semibold uppercase tracking-wider bg-blue-100 text-blue-800 px-2 py-0.5 rounded">
                      {cand.puesto}
                    </span>
                    <span
                      className={`text-xs font-semibold px-2 py-0.5 rounded ${
                        cand.estado === 'Activo'
                        ? 'bg-green-100 text-green-800'
                        : 'bg-red-100 text-red-700'
                    }`}
                  >
                    {cand.estado}
                  </span>
                  {cand.puntajeEvaluacion !== undefined && (
                    <span className="text-xs font-semibold bg-purple-100 text-purple-800 px-2 py-0.5 rounded">
                      Nota: {cand.puntajeEvaluacion}/100
                    </span>
                  )}
                </div>

                <h3 className="font-bold text-lg text-gray-900 mt-1">
                  {cand.nombre}{' '}
                  <span className="text-sm font-normal text-gray-500">
                    (DNI: {cand.dni})
                  </span>
                </h3>
                <p className="text-sm text-gray-500">{cand.email}</p>
              </div>

              {/* Acciones CDU004 y CDU005 */}
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => cargarParaEditar(cand)}
                  className="text-xs font-semibold bg-amber-100 text-amber-800 hover:bg-amber-200 px-3 py-1.5 rounded transition"
                >
                  Modificar (CDU004)
                </button>

                {cand.estado === 'Activo' && (
                  <button
                    type="button"
                    onClick={() => darDeBajaCandidato(cand.id)}
                    className="text-xs font-semibold bg-red-100 text-red-700 hover:bg-red-200 px-3 py-1.5 rounded transition"
                  >
                    Dar de baja (CDU005)
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </section>
  </div>
);
}