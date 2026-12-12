'use client';

interface HeroGenerarProps {
  vistaActiva: string;
  onSeleccionarVista: (id: string) => void;
  estaAutenticado?: boolean;
  rolActivo?: 'Consultor' | 'Candidato';
  onCambiarRol?: (rol: 'Consultor' | 'Candidato') => void;
}

interface OpcionCDU {
  id: string;
  codigo: string;
  titulo: string;
  descripcion: string;
  icono: string;
  subCasos?: string[];
}

export default function HeroGenerar({
  vistaActiva,
  onSeleccionarVista,
  estaAutenticado = true,
  rolActivo = 'Consultor',
  onCambiarRol,
}: HeroGenerarProps) {
  // Paquete: uc Autenticación | Actor: UsuarioNoAutenticado
  const opcionesNoAutenticado: OpcionCDU[] = [
    {
      id: 'autenticar',
      codigo: 'CDU001',
      titulo: 'Autenticar usuario',
      descripcion: 'Iniciá sesión con tus credenciales para acceder al sistema.',
      icono: '🔐',
    },
  ];

  // Paquetes: uc Candidatos + uc Evaluaciones | Actor: Consultor
  const opcionesConsultor: OpcionCDU[] = [
    {
      id: 'gestionar',
      codigo: 'CDU002',
      titulo: '1. Gestionar Candidatos',
      descripcion: 'Administrá el padrón de candidatos en el sistema.',
      icono: '👥',
      subCasos: [
        'CDU003 - Dar de Alta',
        'CDU004 - Modificar',
        'CDU005 - Dar de baja',
      ],
    },
    {
      id: 'importar',
      codigo: 'CDU006',
      titulo: '2. Importar Candidatos',
      descripcion: 'Cargá múltiples candidatos de forma masiva desde un archivo.',
      icono: '📥',
    },
    {
      id: 'puestos',
      codigo: 'CDU008',
      titulo: '3. Gestionar Puestos',
      descripcion: 'Administrá los puestos laborales disponibles en el sistema.',
      icono: '💼',
      subCasos: [
        'CDU009 - Dar de Alta',
        'CDU010 - Modificar',
        'CDU011 - Dar de baja',
      ],
    },
    {
      id: 'evaluar',
      codigo: 'CDU025',
      titulo: '4. Evaluar a Candidatos',
      descripcion:
        'Asigná y completá las evaluaciones correspondientes a cada postulante.',
      icono: '📋',
    },
    {
      id: 'competencias',
      codigo: 'CDU013',
      titulo: '5. Dar de Alta Competencia',
      descripcion: 'Registrá competencias laborales en el catálogo del sistema.',
      icono: '🎯',
    },
    {
      id: 'factores',
      codigo: 'CDU017',
      titulo: '6. Dar de Alta Factor',
      descripcion: 'Definí factores asociados a cada competencia y su orden.',
      icono: '📊',
    },
    {
      id: 'preguntas',
      codigo: 'CDU020',
      titulo: '7. Gestionar Preguntas',
      descripcion: 'Buscá, creá, modificá y dá de baja preguntas ponderadas.',
      icono: '❓',
      subCasos: [
        'CDU021 - Dar de Alta',
        'CDU022 - Modificar',
        'CDU023 - Dar de baja',
      ],
    },
    {
      id: 'ordenMerito',
      codigo: 'CDU028',
      titulo: '8. Emitir Orden de mérito',
      descripcion:
        'Consultá el ranking por puesto y evaluación e imprimí el reporte.',
      icono: '🏆',
    },
  ];

  // Paquete: uc Evaluaciones | Actor: Candidato
  const opcionesCandidato: OpcionCDU[] = [
    {
      id: 'cuestionario',
      codigo: 'CDU026',
      titulo: 'Completar Cuestionario',
      descripcion: 'Respondé el cuestionario de evaluación asignado a tu postulación.',
      icono: '📝',
    },
  ];

  const opciones = !estaAutenticado
    ? opcionesNoAutenticado
    : rolActivo === 'Candidato'
    ? opcionesCandidato
    : opcionesConsultor;

  return (
    <section className="w-full max-w-5xl mx-auto px-4 py-6">
      {/* Selector de Actor (Consultor vs Candidato) cuando está autenticado */}
      {estaAutenticado && onCambiarRol && (
        <div className="flex justify-center mb-6">
          <div className="inline-flex bg-gray-100 p-1 rounded-xl border border-gray-200">
            <button
              type="button"
              onClick={() => {
                onCambiarRol('Consultor');
                onSeleccionarVista('gestionar');
              }}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold transition ${
                rolActivo === 'Consultor'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              👔 Vista Consultor
            </button>
            <button
              type="button"
              onClick={() => {
                onCambiarRol('Candidato');
                onSeleccionarVista('cuestionario');
              }}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold transition ${
                rolActivo === 'Candidato'
                  ? 'bg-purple-600 text-white shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              🙋 Vista Candidato
            </button>
          </div>
        </div>
      )}

      {/* Encabezado del Hero según el Actor del diagrama */}
      <div className="text-center max-w-2xl mx-auto mb-8 space-y-2">
        <span
          className={`inline-block text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full ${
            !estaAutenticado
              ? 'bg-blue-100 text-blue-700'
              : rolActivo === 'Candidato'
              ? 'bg-purple-100 text-purple-700'
              : 'bg-blue-100 text-blue-700'
          }`}
        >
          {!estaAutenticado
            ? 'Actor: UsuarioNoAutenticado • uc Autenticación'
            : rolActivo === 'Candidato'
            ? 'Actor: Candidato • uc Evaluaciones'
            : 'Actor: Consultor • uc Candidatos & Evaluaciones'}
        </span>

        <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 tracking-tight">
          {!estaAutenticado
            ? 'Acceso al Sistema'
            : rolActivo === 'Candidato'
            ? 'Portal del Candidato'
            : 'Panel de Gestión del Consultor'}
        </h1>

        <p className="text-gray-600 text-sm sm:text-base">
          {!estaAutenticado
            ? 'Autenticate para habilitar los módulos del sistema.'
            : rolActivo === 'Candidato'
            ? 'Completá tu cuestionario de evaluación.'
            : 'Seleccioná un caso de uso para operar sobre candidatos, puestos o evaluaciones.'}
        </p>
      </div>

      {/* Grilla Responsive */}
      <div
        className={
          estaAutenticado && rolActivo === 'Consultor'
            ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5'
            : 'max-w-md mx-auto'
        }
      >
        {opciones.map((opcion) => {
          const activa = vistaActiva === opcion.id;

          return (
            <button
              key={opcion.id}
              type="button"
              onClick={() => onSeleccionarVista(opcion.id)}
              className={`w-full text-left p-5 rounded-xl border transition-all duration-200 flex flex-col justify-between
                hover:-translate-y-1 active:translate-y-0
                bg-white border-blue-100 shadow-md shadow-blue-500/20 hover:shadow-lg hover:shadow-blue-500/35
                ${activa ? 'ring-2 ring-[#39FF14]' : ''}
              `}
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-2xl">{opcion.icono}</span>
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                    {opcion.codigo}
                  </span>
                </div>

                <h2 className="font-bold text-lg text-gray-900 mb-1">
                  {opcion.titulo}
                </h2>
                <p className="text-sm text-gray-600 leading-relaxed">
                  {opcion.descripcion}
                </p>

                {opcion.subCasos && (
                  <div className="mt-3 pt-3 border-t border-dashed border-gray-200 flex flex-wrap gap-1.5">
                    {opcion.subCasos.map((sub) => (
                      <span
                        key={sub}
                        className="text-[11px] font-medium bg-gray-100 text-gray-700 px-2 py-0.5 rounded-md"
                      >
                        {sub}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="mt-4 pt-3 border-t border-gray-100 flex items-center text-xs font-semibold text-blue-600">
                {activa ? '✓ Caso de uso activo' : 'Ejecutar caso de uso →'}
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}