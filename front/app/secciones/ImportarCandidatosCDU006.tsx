'use client';

import { useState } from 'react';
import { Candidato } from './GestionarCandidatosCDU002';
import '../globals.css';

interface ImportarCandidatosProps {
  onImportar: (nuevosCandidatos: Candidato[]) => void;
}

export default function ImportarCandidatosCDU006({
  onImportar,
}: ImportarCandidatosProps) {
  const [textoCsv, setTextoCsv] = useState(
    'Sofía Pérez, 40.111.222, sofia@email.com, QA Tester\nDiego Ruiz, 35.444.555, diego@email.com, Backend Developer'
  );

  const handleArchivoCsv = (e: React.ChangeEvent<HTMLInputElement>) => {
    const archivo = e.target.files?.[0];
    if (!archivo) return;

    const lector = new FileReader();
    lector.onload = (evento) => {
      const contenido = evento.target?.result;
      if (typeof contenido === 'string') {
        setTextoCsv(contenido);
      }
    };
    lector.readAsText(archivo);
  };

  const procesarImportacion = (e: React.FormEvent) => {
    e.preventDefault();

    const lineas = textoCsv
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);

    const nuevos: Candidato[] = lineas.map((linea, idx) => {
      const [
        nombre = 'Sin nombre',
        dni = '00.000.000',
        email = 'sin@email.com',
        puesto = 'General',
      ] = linea.split(',').map((item) => item.trim());

      return {
        id: Date.now() + idx,
        nombre,
        dni,
        email,
        puesto,
        estado: 'Activo',
      };
    });

    if (nuevos.length > 0) {
      onImportar(nuevos);
    }
  };

  return (
    <section className="border p-6 rounded-xl shadow-sm bg-white space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-gray-900">Importar Candidatos</h2>
        <span className="text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200 px-2.5 py-0.5 rounded-full">
          CDU006
        </span>
      </div>

      <p className="text-sm text-gray-600">
        Subí un archivo <strong>.csv / .txt</strong> o pegá un candidato por línea con el formato:{' '}
        <strong>Nombre, DNI, Email, Puesto</strong>.
      </p>

      <form onSubmit={procesarImportacion} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Seleccionar archivo desde tu dispositivo (opcional)
          </label>
          <input
            type="file"
            accept=".csv,.txt"
            onChange={handleArchivoCsv}
            className="block w-full text-sm text-gray-600 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Vista previa / Carga manual de datos
          </label>
          <textarea
            rows={5}
            value={textoCsv}
            onChange={(e) => setTextoCsv(e.target.value)}
            className="w-full border p-3 rounded-lg font-mono text-sm text-black"
            placeholder="Juan Pérez, 35.123.456, juan@mail.com, Analista Funcional"
            required
          />
        </div>

        <button
          type="submit"
          className="bg-blue-600 text-white px-5 py-2.5 rounded-lg hover:bg-blue-700 transition"
        >
          Procesar e Importar Candidatos
        </button>
      </form>
    </section>
  );
}