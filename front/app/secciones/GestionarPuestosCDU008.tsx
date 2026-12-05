'use client';

import { useState } from 'react';
import '../globals.css';

export interface Puesto {
  id: number;
  nombre: string;
  area: string;
  descripcion: string;
  estado: 'Activo' | 'Dado de baja';
}

interface GestionarPuestosProps {
  puestos: Puesto[];
  onActualizarPuestos: (lista: Puesto[]) => void;
}

export default function GestionarPuestosCDU008({
  puestos,
  onActualizarPuestos,
}: GestionarPuestosProps) {
  // Estados de búsqueda (CDU008)
  const [busqueda, setBusqueda] = useState('');
  const [filtroEstado, setFiltroEstado] = useState<'Todos' | 'Activo' | 'Dado de baja'>('Activo');

  // Estados para Alta (CDU009) y Modificación (CDU010)
  const [editandoId, setEditandoId] = useState<number | null>(null);
  const [nombre, setNombre] = useState('');
  const [area, setArea] = useState('Tecnología');
  const [descripcion, setDescripcion] = useState('');

  const guardarPuesto = (e: React.FormEvent) => {
    e.preventDefault();

    if (editandoId !== null) {
      // CDU010 - Modificar Puesto («include»)
      onActualizarPuestos(
        puestos.map((p) =>
          p.id === editandoId ? { ...p, nombre, area, descripcion } : p
        )
      );
      setEditandoId(null);
    } else {
      // CDU009 - Dar de Alta Puesto («extend»)
      const nuevo: Puesto = {
        id: Date.now(),
        nombre,
        area,
        descripcion,
        estado: 'Activo',
      };
      onActualizarPuestos([nuevo, ...puestos]);
    }

    limpiarFormulario();
  };

  const cargarParaEditar = (puesto: Puesto) => {
    setEditandoId(puesto.id);
    setNombre(puesto.nombre);
    setArea(puesto.area);
    setDescripcion(puesto.descripcion);
  };

  const darDeBajaPuesto = (id: number) => {
    // CDU011 - Dar de baja Puesto («extend»)
    onActualizarPuestos(
      puestos.map((p) =>
        p.id === id ? { ...p, estado: 'Dado de baja' } : p
      )
    );
  };

  const limpiarFormulario = () => {
    setEditandoId(null);
    setNombre('');
    setArea('Tecnología');
    setDescripcion('');
  };

  const puestosFiltrados = puestos.filter((p) => {
    const coincideTexto =
      p.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
      p.area.toLowerCase().includes(busqueda.toLowerCase());
    const coincideEstado = filtroEstado === 'Todos' || p.estado === filtroEstado;
    return coincideTexto && coincideEstado;
  });

  return (
    <div className="space-y-8">
      {/* FORMULARIO ALTA (CDU009) Y MODIFICACIÓN (CDU010) */}
      <section className="border p-6 rounded-xl shadow-sm bg-white">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-gray-900">
            {editandoId !== null
              ? 'Modificar Puesto (CDU010)'
              : 'Dar de Alta Puesto (CDU009)'}
          </h2>
          <span className="text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200 px-2.5 py-0.5 rounded-full">
            {editandoId !== null ? '«include» CDU010' : '«extend» CDU009'}
          </span>
        </div>

        <form onSubmit={guardarPuesto} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Nombre del Puesto</label>
              <input
                type="text"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                placeholder="Ej: Desarrollador Fullstack"
                className="w-full border p-2 rounded text-black"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Área / Departamento</label>
              <select
                value={area}
                onChange={(e) => setArea(e.target.value)}
                className="w-full border p-2 rounded text-black bg-white"
              >
                <option value="Tecnología">Tecnología</option>
                <option value="Producto">Producto</option>
                <option value="Recursos Humanos">Recursos Humanos</option>
                <option value="Comercial">Comercial</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Descripción / Requisitos</label>
            <textarea
              rows={2}
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              placeholder="Conocimientos requeridos, experiencia mínima..."
              className="w-full border p-2 rounded text-black"
              required
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
            >
              {editandoId !== null ? 'Guardar Cambios' : 'Registrar Puesto'}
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

      {/* LISTADO Y GESTIÓN (CDU008 + CDU010 + CDU011) */}
      <section className="bg-gray-100 p-5 rounded-xl space-y-4 shadow-sm">
        <div className="flex items-center justify-between">
          <h2 className="font-bold text-lg text-gray-800">
            Padrón de Puestos (CDU008)
          </h2>
          <span className="text-xs font-semibold text-gray-600">
            {puestosFiltrados.length} resultados
          </span>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar por nombre de puesto o área..."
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
          {puestosFiltrados.length === 0 ? (
            <p className="text-sm text-gray-500 italic">
              No se encontraron puestos con ese criterio.
            </p>
          ) : (
            puestosFiltrados.map((puesto) => (
              <div
                key={puesto.id}
                className="bg-white p-4 rounded-lg border flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm"
              >
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-semibold uppercase tracking-wider bg-blue-100 text-blue-800 px-2 py-0.5 rounded">
                      {puesto.area}
                    </span>
                    <span
                      className={`text-xs font-semibold px-2 py-0.5 rounded ${
                        puesto.estado === 'Activo'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-red-100 text-red-700'
                      }`}
                    >
                      {puesto.estado}
                    </span>
                  </div>

                  <h3 className="font-bold text-lg text-gray-900 mt-1">
                    {puesto.nombre}
                  </h3>
                  <p className="text-sm text-gray-600">{puesto.descripcion}</p>
                </div>

                {/* Acciones CDU010 y CDU011 */}
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => cargarParaEditar(puesto)}
                    className="text-xs font-semibold bg-amber-100 text-amber-800 hover:bg-amber-200 px-3 py-1.5 rounded transition"
                  >
                    Modificar (CDU010)
                  </button>

                  {puesto.estado === 'Activo' && (
                    <button
                      type="button"
                      onClick={() => darDeBajaPuesto(puesto.id)}
                      className="text-xs font-semibold bg-red-100 text-red-700 hover:bg-red-200 px-3 py-1.5 rounded transition"
                    >
                      Dar de baja (CDU011)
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