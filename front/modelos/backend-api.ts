export type CandidatoDto = {
  id: number;
  nombre: string;
  apellido: string;
  fecha: string;
  mail: string;
  tipo: string;
  documento: string;
  nacionalidad: string;
  genero: string;
  escolaridad: string;
};

export type PuestoCompetenciaDto = {
  nombreCompetencia: string;
  idCompetencia: number;
  ponderacion: number;
};

export type PuestoDtoCreate = {
  codigo: string;
  nombre: string;
  descripcion: string;
  empresa: string;
  caracteristicas: Record<number, number>;
};

export type PuestoDto = {
  idPuesto: number;
  codigo: string;
  nombre: string;
  descripcion: string;
  empresa: string;
  caracteristicas: PuestoCompetenciaDto[];
};

export type TipoCompetencia = "TECNICA" | "ACTITUDINAL" | "GENERICA";

export type FactorDtoSinCompetencia = {
  id: number;
  codigo: string;
  nombre: string;
  descripcion: string;
  orden: number;
};

export type CompetenciaDtoSinFactores = {
  id: number;
  codigo: string;
  nombre: string;
  descripcion: string;
  tipo: TipoCompetencia;
};

export type CompetenciaDto = CompetenciaDtoSinFactores & {
  factores: FactorDtoSinCompetencia[];
};

export type CompetenciaDtoCreate = {
  codigo: string;
  nombre: string;
  descripcion: string;
  tipo: TipoCompetencia;
};

export type PuestoOrdenMeritoDto = {
  id: number;
  codigo: string;
  nombre: string;
  empresa: string;
  candidatos: number;
  evaluacionesCompletadas: number;
};

export type EvaluacionOrdenMeritoDto = {
  idCuestionario: number;
  idCandidato: number;
  nombreCandidato: string;
  fecha: string;
  estado: string;
};

export type FactorDto = {
  id: number;
  codigo: string;
  nombre: string;
  descripcion: string;
  orden: number;
  competencia: CompetenciaDtoSinFactores;
};

export type FactorDtoCreate = {
  id_competencia: number;
  codigo: string;
  nombre: string;
  descripcion: string;
  nroOrden: number;
};

export type OpcionDto = {
  fila: number;
  orden: number;
  descripcion: string;
};

export type OpcionRespuestaDto = {
  id: number;
  nombre: string;
  descripcion: string;
  opciones: OpcionDto[];
};

export type OpcionDtoCreate = {
  fila: number;
  orden: number;
  descripcion: string;
};

export type OpcionRespuestaDtoCreate = {
  nombre: string;
  descripcion: string;
  opciones: OpcionDtoCreate[];
};

export type PreguntaDto = {
  id: number;
  nombre: string;
  pregunta: string;
  descripcion: string;
  respuesta: OpcionRespuestaDto;
  factor: FactorDto;
  ponderaciones: {
    idOpcionRespuesta: number;
    opcion: number;
    puntaje: number;
  }[];
};

export type PreguntaDtoCreate = {
  idFactor: number;
  titulo: string;
  pregunta: string;
  descripcion: string;
  id_opcionRespuesta: number;
  ponderaciones: number[];
};

export type ItemPuestoCompetencia = {
  idCompetencia: number;
  ponderacion: number;
};

export type ItemCuestionarioDto = {
  idPregunta: number;
  titulo: string;
  pregunta: string;
  descripcion: string;
  opcionSeleccionada: number | null;
  opciones: OpcionDto[];
};

export type BloqueDto = {
  numero: number;
  completado: boolean;
  items: ItemCuestionarioDto[];
};

export type CuestionarioDto = {
  idCuestionario: number;
  idCandidato: number;
  idPuesto: number;
  bloques: BloqueDto[];
};

export type EvaluadosDto = {
  apellido: string;
  nombre: string;
  "tipoDocumento de Documento": string;
  "Numero de Documento": string;
  "clave de ingreso": string;
};

export class BackendApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly statusText: string
  ) {
    super(message);
    this.name = "BackendApiError";
  }
}

