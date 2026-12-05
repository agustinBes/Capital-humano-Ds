'use client';

import { useState } from 'react';
import HeroGenerar from './secciones/HeroGenerar';
import LoginCDU001 from './secciones/LoginCDU001';
import EvaluarCandidatosCDU025 from './secciones/EvaluarCandidatosCDU025';
import GestionarPuestosCDU008, { Puesto } from './secciones/GestionarPuestosCDU008';
import GestionarCandidatosCDU002, {
  Candidato,
} from './secciones/GestionarCandidatosCDU002';
import ImportarCandidatosCDU006 from './secciones/ImportarCandidatosCDU006';
import CompletarCuestionarioCDU026 from './secciones/CompletarCuestionarioCDU026';

export default function PanelConsultorPage() {
  // 1. Estado de sesión (CDU001)
  const [estaAutenticado, setEstaAutenticado] = useState(false);
  const [usuarioLogueado, setUsuarioLogueado] = useState('');

  // 2. Estado de navegación conectado con HeroGenerar
  const [vistaActiva, setVistaActiva] = useState('autenticar');
  const [rolActivo, setRolActivo] = useState<'Consultor' | 'Candidato'>('Consultor');

  // 3. Padrón de candidatos compartido entre los casos de uso
  const [candidatos, setCandidatos] = useState<Candidato[]>([
    {
      id: 1,
      nombre: 'Lucía Fernández',
      dni: '38.456.123',
      email: 'lucia.f@email.com',
      puesto: 'Desarrolladora Frontend',
      estado: 'Activo',
      puntajeEvaluacion: 88,
      observaciones: 'Muy buen dominio de React y Next.js.',
    },
    {
      id: 2,
      nombre: 'Martín Gómez',
      dni: '36.987.654',
      email: 'martin.gomez@email.com',
      puesto: 'Analista Funcional',
      estado: 'Activo',
    },
  ]);
  const [puestos, setPuestos] = useState<Puesto[]>([
    {
      id: 1,
      nombre: 'Desarrollador/a Frontend',
      area: 'Tecnología',
      descripcion: 'Experiencia en React, Next.js y Tailwind CSS.',
      estado: 'Activo',
    },
    {
      id: 2,
      nombre: 'Analista Funcional',
      area: 'Producto',
      descripcion: 'Relevamiento de requerimientos y diagramas UML.',
      estado: 'Activo',
    },
  ]);

  const handleLoginExitoso = (usuario: string) => {
    setUsuarioLogueado(usuario);
    setEstaAutenticado(true);
    setVistaActiva('gestionar');
  };

  const handleCerrarSesion = () => {
    setUsuarioLogueado('');
    setEstaAutenticado(false);
    setVistaActiva('autenticar');
  };

  return (
    <main className="max-w-5xl mx-auto p-6 space-y-8">
      <header className="border-b pb-4 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Panel del Consultor</h1>
          <p className="text-gray-500 text-sm">
            {estaAutenticado
              ? `Sesión iniciada como: ${usuarioLogueado}`
              : 'Autenticate para operar sobre los candidatos.'}
          </p>
        </div>

        {estaAutenticado && (
          <button
            type="button"
            onClick={handleCerrarSesion}
            className="text-xs font-semibold bg-gray-200 hover:bg-gray-300 text-gray-800 px-3 py-2 rounded-lg transition"
          >
            Cerrar sesión
          </button>
        )}
      </header>

      {/* Hero conectado a los estados de sesión y vista activa */}
      <HeroGenerar
        vistaActiva={vistaActiva}
        onSeleccionarVista={setVistaActiva}
        estaAutenticado={estaAutenticado}
        rolActivo={rolActivo}
        onCambiarRol={setRolActivo}
      />

      {/* CDU001: Autenticar usuario */}
      {!estaAutenticado && (
        <LoginCDU001 onLoginExitoso={handleLoginExitoso} />
      )}

      {/* CDU002 (+ CDU003, CDU004, CDU005): Gestionar Candidatos */}
      {estaAutenticado && vistaActiva === 'gestionar' && (
        <GestionarCandidatosCDU002
          candidatos={candidatos}
          onActualizarCandidatos={setCandidatos}
        />
      )}

      {/* CDU006: Importar Candidatos */}
      {estaAutenticado && vistaActiva === 'importar' && (
        <ImportarCandidatosCDU006
          onImportar={(nuevos) => {
            setCandidatos([...nuevos, ...candidatos]);
            setVistaActiva('gestionar');
          }}
        />
      )}
       {/* CDU008 (+ CDU009, CDU010, CDU011): Gestionar Puestos */}
       {estaAutenticado && vistaActiva === 'puestos' && (
        <GestionarPuestosCDU008
          puestos={puestos}
          onActualizarPuestos={setPuestos}
        />
      )}
   {estaAutenticado && vistaActiva === 'evaluar' && (
        <EvaluarCandidatosCDU025
          candidatos={candidatos}
          onGuardarEvaluacion={(id, puntaje, observaciones) => {
            setCandidatos(
              candidatos.map((c) =>
                c.id === id
                  ? { ...c, puntajeEvaluacion: puntaje, observaciones }
                  : c
              )
            );
          }}
        />
      )}

      {estaAutenticado && rolActivo === 'Candidato' && vistaActiva === 'cuestionario' && (
        <CompletarCuestionarioCDU026
          candidatos={candidatos}
          onEnviarCuestionario={(candidatoId, respuestasResumen) => {
            setCandidatos(
              candidatos.map((c) =>
                c.id === candidatoId
                  ? { ...c, observaciones: respuestasResumen }
                  : c
              )
            );
          }}
        />
      )}
    </main>
  );
}