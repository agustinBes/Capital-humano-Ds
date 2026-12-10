"use client";

import { useState } from "react";

export interface NuevaEncuestaData {
  titulo: string;
  preguntas: string[];
}

interface CrearEncuestaProps {
  onGuardarEncuesta?: (datos: NuevaEncuestaData) => void;
}

export default function CrearEncuesta({ onGuardarEncuesta }: CrearEncuestaProps) {
  const [titulo, setTitulo] = useState("");
  const [preguntas, setPreguntas] = useState<string[]>([""]);

  const agregarPregunta = () => {
    setPreguntas((prev) => [...prev, ""]);
  };

  const actualizarPregunta = (index: number, texto: string) => {
    setPreguntas((prev) => {
      const nuevas = [...prev];
      nuevas[index] = texto;
      return nuevas;
    });
  };

  const guardarEncuesta = (e: React.FormEvent) => {
    e.preventDefault();
    const datos = { titulo, preguntas };
    console.log(datos);
    onGuardarEncuesta?.(datos);
    alert("Encuesta lista (revisa la consola para ver los datos)");
  };

  return (
    <section className="max-w-2xl mx-auto p-6 bg-white border rounded-xl shadow-sm">
      <h2 className="text-2xl font-bold mb-4 text-gray-900">
        Panel del Consultor: Nueva Encuesta
      </h2>

      <form onSubmit={guardarEncuesta} className="space-y-4">
        <div>
          <label className="block font-medium mb-1 text-gray-800">
            Título de la encuesta
          </label>
          <input
            type="text"
            value={titulo}
            onChange={(e) => setTitulo(e.target.value)}
            placeholder="Ej: Encuesta de satisfacción"
            className="w-full border p-2 rounded text-black"
            required
          />
        </div>

        <div className="space-y-2">
          <label className="block font-medium text-gray-800">Preguntas</label>
          {preguntas.map((pregunta, index) => (
            <input
              key={index}
              type="text"
              value={pregunta}
              onChange={(e) => actualizarPregunta(index, e.target.value)}
              placeholder={`Pregunta #${index + 1}`}
              className="w-full border p-2 rounded text-black"
              required
            />
          ))}
        </div>

        <div className="flex gap-3 pt-2">
          <button
            type="button"
            onClick={agregarPregunta}
            className="bg-gray-200 text-black px-4 py-2 rounded hover:bg-gray-300"
          >
            + Agregar pregunta
          </button>

          <button
            type="submit"
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
          >
            Guardar Encuesta
          </button>
        </div>
      </form>
    </section>
  );
}