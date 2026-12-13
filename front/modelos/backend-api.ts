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

export type ConsultorDto = {
  nombre: string;
  identificador: number;
};

export type LoginConsultorResponse = {
  token: string;
  consultor: ConsultorDto;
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

export type AuditoriaDto = {
  id: number;
  registro: string;
  tipo: string;
  fecha: string;
  consultor: string;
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
  puntajes: number[];
};

export type RespuestaCuestionarioDto = {
  id_candidato: number;
  id_puesto: number;
  items: {
    idpregunta: number;
    NroBloque: number;
    opcion: number;
  }[];
};

export type LoginCandidatoResponse = {
  token: string;
  cuestionario: CuestionarioDto;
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

const API_BASE_URL = "http://localhost:8080";

async function backendFetch(
  path: string,
  token: string | null,
  init: RequestInit = {}
): Promise<Response> {
  const headers = new Headers(init.headers);
  if (token) headers.set("Authorization", `Bearer ${token}`);
  if (
    typeof init.body === "string" &&
    !headers.has("Content-Type")
  ) {
    headers.set("Content-Type", "application/json");
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      headers,
    });
  } catch (error) {
    if (error instanceof TypeError) {
      throw new BackendApiError(
        `No se pudo conectar con el backend en ${API_BASE_URL}.`,
        0,
        "Connection error"
      );
    }
    throw error;
  }

  if (!response.ok) {
    const body = await response.text();
    let message = body || response.statusText;
    try {
      const errorBody: unknown = JSON.parse(body);
      if (typeof errorBody === "object" && errorBody !== null) {
        if ("mensaje" in errorBody && typeof errorBody.mensaje === "string") {
          message = errorBody.mensaje;
        } else if ("message" in errorBody && typeof errorBody.message === "string") {
          message = errorBody.message;
        } else if ("detail" in errorBody && typeof errorBody.detail === "string") {
          message = errorBody.detail;
        } else if ("error" in errorBody && typeof errorBody.error === "string") {
          message = errorBody.error;
        }
      }
    } catch {
      // The response body is plain text rather than a JSON error.
    }
    throw new BackendApiError(message, response.status, response.statusText);
  }

  return response;
}

export async function backendJson<T>(
  path: string,
  token: string | null,
  init: RequestInit = {}
): Promise<T> {
  const response = await backendFetch(path, token, init);
  const body = await response.text();
  if (!body) {
    throw new BackendApiError(
      "El backend devolvió una respuesta vacía.",
      response.status,
      response.statusText
    );
  }
  try {
    const data: unknown = JSON.parse(body);
    return data as T;
  } catch {
    throw new BackendApiError(
      "El backend devolvió una respuesta JSON inválida.",
      response.status,
      response.statusText
    );
  }
}

export async function backendText(
  path: string,
  token: string,
  init: RequestInit = {}
): Promise<string> {
  const response = await backendFetch(path, token, init);
  return response.text();
}

export async function backendBlob(
  path: string,
  token: string,
  init: RequestInit = {}
): Promise<Blob> {
  const response = await backendFetch(path, token, init);
  return response.blob();
}

