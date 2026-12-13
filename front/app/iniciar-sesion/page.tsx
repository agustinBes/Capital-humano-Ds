"use client";

import { useState } from "react";
import BarraNavegacion from "../../componentes/BarraNavegacion";
import {
  backendBlob,
  backendJson,
  backendText,
  BackendApiError,
  type CandidatoDto,
  type CompetenciaDto,
  type CuestionarioDto,
  type EvaluacionOrdenMeritoDto,
  type EvaluadosDto,
  type FactorDto,
  type LoginCandidatoResponse,
  type LoginConsultorResponse,
  type OpcionRespuestaDto,
  type PreguntaDto,
  type PuestoDto,
  type PuestoOrdenMeritoDto,
} from "../../modelos/backend-api";
import LoginCDU001, {
  type RolUsuario,
  type TipoDocumentoCandidato,
} from "../secciones/LoginCDU001";
import CompletarCuestionarioCDU026 from "../secciones/CompletarCuestionarioCDU026";
import EvaluarCandidatosCDU025 from "../secciones/EvaluarCandidatosCDU025";
import EmitirOrdenMeritoCDU028 from "../secciones/EmitirOrdenMeritoCDU028";
import ConsultarAuditorias from "../secciones/ConsultarAuditorias";
import GestionarOpcionesRespuestaCDU024 from "../secciones/GestionarOpcionesRespuestaCDU024";
import type { OpcionRespuestaGestion } from "../secciones/GestionarOpcionesRespuestaCDU024";
import GestionarPuestosCDU008, {
  type Puesto,
} from "../secciones/GestionarPuestosCDU008";
import GestionarCandidatosCDU002, {
  type Candidato,
} from "../secciones/GestionarCandidatosCDU002";
import ImportarCandidatosCDU006 from "../secciones/ImportarCandidatosCDU006";
import DarDeAltaFactorCDU017, {
  type Factor,
} from "../secciones/DarDeAltaFactorCDU017";
import DarDeAltaCompetenciaCDU013, {
  type Competencia,
} from "../secciones/DarDeAltaCompetenciaCDU013";
import GestionarPreguntasCDU020, {
  type GrupoOpcionesRespuesta,
  type Pregunta,
} from "../secciones/GestionarPreguntasCDU020";

type Seccion =
  | "inicio"
  | "evaluar"
  | "puestos"
  | "candidatos"
  | "importar"
  | "factores"
  | "preguntas"
  | "competencias"
  | "ordenMerito"
  | "auditorias"
  | "opcionesRespuesta"
  | "cuestionario";

function mapearCandidato(candidato: CandidatoDto): Candidato {
  return {
    id: candidato.id,
    nombre: candidato.nombre,
    apellido: candidato.apellido,
    dni: candidato.documento,
    email: candidato.mail,
    fecha: candidato.fecha,
    tipoDocumento: candidato.tipo,
    nacionalidad: candidato.nacionalidad,
    genero: candidato.genero,
    escolaridad: candidato.escolaridad,
    estado: "Activo",
  };
}

function mapearCompetencia(competencia: CompetenciaDto): Competencia {
  return {
    id: competencia.id,
    codigo: competencia.codigo,
    nombre: competencia.nombre,
    descripcion: competencia.descripcion,
    tipo: competencia.tipo,
    estado: "Activa",
  };
}

function mapearFactor(factor: FactorDto): Factor {
  return {
    id: factor.id,
    codigo: factor.codigo,
    nombre: factor.nombre,
    descripcion: factor.descripcion,
    competenciaId: factor.competencia.id,
    nroOrden: factor.orden,
    estado: "Activo",
  };
}

function mapearPuesto(puesto: PuestoDto): Puesto {
  return {
    id: puesto.idPuesto,
    codigo: puesto.codigo,
    nombre: puesto.nombre,
    descripcion: puesto.descripcion,
    empresa: puesto.empresa,
    estado: "Activo",
    caracteristicas: puesto.caracteristicas.map((caracteristica) => ({
      competencia: caracteristica.nombreCompetencia,
      competenciaId: caracteristica.idCompetencia,
      ponderacion: caracteristica.ponderacion,
    })),
  };
}

function mapearGrupoOpciones(
  grupo: OpcionRespuestaDto
): OpcionRespuestaGestion {
  return {
    id: String(grupo.id),
    nombre: grupo.nombre,
    descripcion: grupo.descripcion,
    estado: "Activa",
    opciones: grupo.opciones.map((opcion) => ({
      fila: opcion.fila,
      orden: opcion.orden,
      descripcion: opcion.descripcion,
    })),
  };
}

function mapearPregunta(
  pregunta: PreguntaDto,
  grupos: OpcionRespuestaGestion[]
): Pregunta {
  const grupo = grupos.find(
    (opcion) => opcion.id === String(pregunta.respuesta.id)
  );
  return {
    id: pregunta.id,
    nombre: pregunta.nombre,
    pregunta: pregunta.pregunta,
    descripcion: pregunta.descripcion,
    competenciaId: pregunta.factor.competencia.id,
    factorId: pregunta.factor.id,
    opcionRespuestaId: String(pregunta.respuesta.id),
    opcionesPonderadas:
      grupo?.opciones.map((opcion) => ({
        orden: opcion.orden,
        descripcion: opcion.descripcion,
        ponderacion:
          pregunta.ponderaciones.find(
            (ponderacion) => ponderacion.opcion === opcion.fila
          )?.puntaje ?? 0,
      })) ?? [],
    estado: "Activa",
  };
}

function nombreArchivoCsv(nombrePuesto: string): string {
  const fecha = new Date();
  const pad = (valor: number) => String(valor).padStart(2, "0");
  const nombre = nombrePuesto
    .trim()
    .replace(/[^A-Za-z0-9._-]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return `${fecha.getFullYear()}-${fecha.getMonth() + 1}-${fecha.getDate()}-${fecha.getHours()}-${fecha.getMinutes()}-${nombre}.csv`;
}

function nombreArchivoPdf(): string {
  const fecha = new Date();
  const pad = (valor: number) => String(valor).padStart(2, "0");
  return `orden-merito-${fecha.getFullYear()}${pad(
    fecha.getMonth() + 1
  )}${pad(fecha.getDate())}_${pad(fecha.getHours())}${pad(
    fecha.getMinutes()
  )}.pdf`;
}

export default function HomePage() {
  const [usuarioLogueado, setUsuarioLogueado] = useState<string | null>(null);
  const [rolLogueado, setRolLogueado] = useState<RolUsuario | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [consultorId, setConsultorId] = useState<number | null>(null);
  const [cuestionarioCandidato, setCuestionarioCandidato] =
    useState<CuestionarioDto | null>(null);
  const [seccion, setSeccion] = useState<Seccion>("inicio");
  const [candidatos, setCandidatos] = useState<Candidato[]>([]);
  const [candidatosConCuestionarioActivo, setCandidatosConCuestionarioActivo] =
    useState<number[]>([]);
  const [puestos, setPuestos] = useState<Puesto[]>([]);
  const [factores, setFactores] = useState<Factor[]>([]);
  const [competencias, setCompetencias] = useState<Competencia[]>([]);
  const [preguntas, setPreguntas] = useState<Pregunta[]>([]);
  const [opcionesRespuesta, setOpcionesRespuesta] = useState<
    OpcionRespuestaGestion[]
  >([]);

  const exigirToken = () => {
    if (!token) throw new Error("La sesión expiró. Iniciá sesión nuevamente.");
    return token;
  };

  const cargarListasConsultor = async (tokenSesion: string) => {
    const [
      puestosDto,
      competenciasDto,
      factoresDto,
      opcionesDto,
      cuestionariosDto,
    ] = await Promise.all([
      backendJson<PuestoDto[]>("/gestionar-puestos/lista", tokenSesion),
      backendJson<CompetenciaDto[]>(
        "/gestionar-competencias/lista",
        tokenSesion
      ),
      backendJson<FactorDto[]>("/gestionar-factores/lista", tokenSesion),
      backendJson<OpcionRespuestaDto[]>(
        "/opciones-de-respuesta/lista",
        tokenSesion
      ),
      backendJson<CuestionarioDto[]>(
        "/gestion-cuestionarios/cuestionarios/list",
        tokenSesion
      ),
    ]);

    const grupos = opcionesDto.map(mapearGrupoOpciones);
    const preguntasDto = await backendJson<PreguntaDto[]>(
      "/gestionar-preguntas/lista",
      tokenSesion
    );

    setPuestos(puestosDto.map(mapearPuesto));
    setCompetencias(competenciasDto.map(mapearCompetencia));
    setFactores(factoresDto.map(mapearFactor));
    setOpcionesRespuesta(grupos);
    setPreguntas(preguntasDto.map((pregunta) => mapearPregunta(pregunta, grupos)));
    setCandidatosConCuestionarioActivo(
      Array.from(
        new Set(
          cuestionariosDto
            .filter((cuestionario) =>
              cuestionario.bloques.some((bloque) => !bloque.completado)
            )
            .map((cuestionario) => cuestionario.idCandidato)
        )
      )
    );
  };

  async function manejarLogin(
    usuario: string,
    password: string,
    rol: RolUsuario,
    tipoDocumento: TipoDocumentoCandidato
  ) {
    if (rol === "consultor") {
      const sesion = await backendJson<LoginConsultorResponse>(
        `/login/${rol}/auth`,
        null,
        {
          method: "POST",
          body: JSON.stringify({
            nombreUsuario: usuario,
            contraseña: password,
          }),
        }
      );
      await cargarListasConsultor(sesion.token);
      setToken(sesion.token);
      setConsultorId(sesion.consultor.identificador);
      setUsuarioLogueado(sesion.consultor.nombre);
      setRolLogueado(rol);
      setCuestionarioCandidato(null);
      setSeccion("inicio");
      return;
    }

    const sesion = await backendJson<LoginCandidatoResponse>(
      `/login/${rol}/auth`,
      null,
      {
        method: "POST",
        body: JSON.stringify({
          tipoDocumento,
          documento: usuario,
          clave: password,
        }),
      }
    );
    setToken(sesion.token);
    setConsultorId(null);
    setUsuarioLogueado(usuario);
    setRolLogueado(rol);
    setCuestionarioCandidato(sesion.cuestionario);
    setSeccion("cuestionario");
  }

  function manejarLogout() {
    setToken(null);
    setConsultorId(null);
    setUsuarioLogueado(null);
    setRolLogueado(null);
    setCuestionarioCandidato(null);
    setCandidatos([]);
    setCandidatosConCuestionarioActivo([]);
    setPuestos([]);
    setFactores([]);
    setCompetencias([]);
    setPreguntas([]);
    setOpcionesRespuesta([]);
    setSeccion("inicio");
  }

  function manejarCambiarSeccion(nuevaSeccion: string) {
    const normalizada = nuevaSeccion.toLowerCase();
    if (rolLogueado === "candidato") {
      if (normalizada === "cuestionario") setSeccion("cuestionario");
      return;
    }
    const secciones: Record<string, Seccion> = {
      inicio: "inicio",
      gestionarcandidatos: "candidatos",
      candidatos: "candidatos",
      puestos: "puestos",
      factores: "factores",
      preguntas: "preguntas",
      competencias: "competencias",
      importar: "importar",
      ordenmerito: "ordenMerito",
      auditorias: "auditorias",
      opcionesrespuesta: "opcionesRespuesta",
      cuestionario: "cuestionario",
    };
    setSeccion(secciones[normalizada] ?? "evaluar");
  }

  const buscarCandidatos = async (criterio: string) => {
    const sesion = exigirToken();
    if (!criterio) {
      const todos = await backendJson<CandidatoDto[]>(
        "/gestionar-candidatos/lista",
        sesion
      );
      setCandidatos(todos.map(mapearCandidato));
      return;
    }

    const base = "/gestionar-candidatos/buscar";
    const consultar = async (filtros: Record<string, string>) => {
      const query = new URLSearchParams(filtros);
      try {
        return await backendJson<CandidatoDto[]>(
          `${base}?${query.toString()}`,
          sesion
        );
      } catch (error) {
        if (error instanceof BackendApiError && error.status === 404) return [];
        throw error;
      }
    };

    let resultados: CandidatoDto[];
    if (/^\d+$/.test(criterio)) {
      resultados = await consultar({ id: criterio });
    } else {
      const palabras = criterio.split(/\s+/).filter(Boolean);
      if (palabras.length > 1) {
        resultados = await consultar({
          nombre: palabras.slice(0, -1).join(" "),
          apellido: palabras[palabras.length - 1],
        });
      } else {
        const [porNombre, porApellido] = await Promise.all([
          consultar({ nombre: criterio }),
          consultar({ apellido: criterio }),
        ]);
        resultados = [...porNombre, ...porApellido].filter(
          (candidato, index, lista) =>
            lista.findIndex((otro) => otro.id === candidato.id) === index
        );
      }
    }
    setCandidatos(resultados.map(mapearCandidato));
  };

  const buscarCandidatosEvaluacion = async (filtros: {
    apellido: string;
    nombre: string;
    numero: string;
  }): Promise<Candidato[]> => {
    const query = new URLSearchParams();
    if (filtros.apellido) query.set("apellido", filtros.apellido);
    if (filtros.nombre) query.set("nombre", filtros.nombre);
    if (filtros.numero) query.set("id", filtros.numero);

    const ruta = query.toString()
      ? `/gestionar-candidatos/buscar?${query.toString()}`
      : "/gestionar-candidatos/lista";

    try {
      const datos = await backendJson<CandidatoDto[]>(ruta, exigirToken());
      return datos.map(mapearCandidato);
    } catch (error) {
      if (error instanceof BackendApiError && error.status === 404) return [];
      throw error;
    }
  };

  const buscarPreguntasGestion = async (filtros: {
    competencia: string;
    factor: string;
    pregunta: string;
  }): Promise<Pregunta[]> => {
    const query = new URLSearchParams(filtros);
    try {
      const datos = await backendJson<PreguntaDto[]>(
        `/gestionar-preguntas/buscar/?${query.toString()}`,
        exigirToken()
      );
      return datos.map((pregunta) => mapearPregunta(pregunta, opcionesRespuesta));
    } catch (error) {
      if (error instanceof BackendApiError && error.status === 404) return [];
      throw error;
    }
  };

  const importarCandidatos = async (archivo: File | null) => {
    if (!archivo) throw new Error("Seleccioná un archivo CSV antes de importar.");
    const formulario = new FormData();
    formulario.append("file", archivo);
    const respuesta = await backendText(
      `/gestionar-candidatos/import/${exigirIdConsultor()}`,
      exigirToken(),
      { method: "POST", body: formulario }
    );
    const datos = await backendJson<CandidatoDto[]>(
      "/gestionar-candidatos/lista",
      exigirToken()
    );
    setCandidatos(datos.map(mapearCandidato));
    return respuesta;
  };

  const exigirIdConsultor = () => {
    if (consultorId === null) {
      throw new Error("No se pudo recuperar el identificador del consultor.");
    }
    return String(consultorId);
  };

  const actualizarCompetencias = async (lista: Competencia[]) => {
    const sesion = exigirToken();
    const nueva = lista.find(
      (item) => item.id === 0 || !competencias.some((actual) => actual.id === item.id)
    );
    const modificada = lista.find((item) => {
      const anterior = competencias.find((actual) => actual.id === item.id);
      return anterior && JSON.stringify(anterior) !== JSON.stringify(item);
    });
    const item = nueva ?? modificada;
    if (!item) return;

    if (item.estado !== "Activa") {
      await backendText(
        `/gestionar-competencias/delete/${item.id}/responsable/${exigirIdConsultor()}`,
        sesion,
        { method: "DELETE" }
      );
    } else {
      const cuerpo = {
        codigo: item.codigo,
        nombre: item.nombre,
        descripcion: item.descripcion,
        tipo: item.tipo,
      };
      await backendJson<CompetenciaDto>(
        nueva
          ? "/gestionar-competencias/new"
          : `/gestionar-competencias/update/${item.id}`,
        sesion,
        { method: nueva ? "POST" : "PATCH", body: JSON.stringify(cuerpo) }
      );
    }
    const actualizadas = await backendJson<CompetenciaDto[]>(
      "/gestionar-competencias/lista",
      sesion
    );
    setCompetencias(actualizadas.map(mapearCompetencia));
  };

  const actualizarFactores = async (lista: Factor[]) => {
    const sesion = exigirToken();
    const nuevo = lista.find(
      (item) => item.id === 0 || !factores.some((actual) => actual.id === item.id)
    );
    const modificado = lista.find((item) => {
      const anterior = factores.find((actual) => actual.id === item.id);
      return anterior && JSON.stringify(anterior) !== JSON.stringify(item);
    });
    const item = nuevo ?? modificado;
    if (!item) return;

    if (item.estado !== "Activo") {
      await backendText(
        `/gestionar-factores/delete/${item.id}/responsable/${exigirIdConsultor()}`,
        sesion,
        { method: "DELETE" }
      );
    } else {
      const cuerpo = {
        id_competencia: item.competenciaId,
        codigo: item.codigo,
        nombre: item.nombre,
        descripcion: item.descripcion,
        nroOrden: item.nroOrden,
      };
      await backendJson<FactorDto>(
        nuevo
          ? "/gestionar-factores/new"
          : `/gestionar-factores/update/${item.id}`,
        sesion,
        { method: nuevo ? "POST" : "PATCH", body: JSON.stringify(cuerpo) }
      );
    }
    const actualizados = await backendJson<FactorDto[]>(
      "/gestionar-factores/lista",
      sesion
    );
    setFactores(actualizados.map(mapearFactor));
  };

  const buscarCompetenciasGestor = async (
    criterio: string
  ): Promise<Competencia[]> => {
    const sesion = exigirToken();
    const ruta = criterio
      ? `/gestionar-competencias/buscar/${encodeURIComponent(criterio)}`
      : "/gestionar-competencias/lista";

    try {
      const datos = await backendJson<CompetenciaDto[]>(ruta, sesion);
      return datos.map(mapearCompetencia);
    } catch (error) {
      if (error instanceof BackendApiError && error.status === 404) return [];
      throw error;
    }
  };

  const buscarFactoresGestor = async (
    factor: string,
    competencia: string
  ): Promise<Factor[]> => {
    const sesion = exigirToken();
    const filtros = new URLSearchParams();
    if (factor) filtros.set("factor", factor);
    if (competencia) filtros.set("competencia", competencia);
    const consulta = filtros.toString();
    const ruta = consulta
      ? `/gestionar-factores/buscar?${consulta}`
      : "/gestionar-factores/lista";

    try {
      const datos = await backendJson<FactorDto[]>(ruta, sesion);
      return datos.map(mapearFactor);
    } catch (error) {
      if (error instanceof BackendApiError && error.status === 404) return [];
      throw error;
    }
  };

  const actualizarPuestos = async (lista: Puesto[]) => {
    const sesion = exigirToken();
    const nuevo = lista.find(
      (item) => item.id === 0 || !puestos.some((actual) => actual.id === item.id)
    );
    const modificado = lista.find((item) => {
      const anterior = puestos.find((actual) => actual.id === item.id);
      return anterior && JSON.stringify(anterior) !== JSON.stringify(item);
    });
    const item = nuevo ?? modificado;
    if (!item) return;

    if (item.estado !== "Activo") {
      await backendText(
        `/gestionar-puestos/delete/${item.id}/responsable/${exigirIdConsultor()}`,
        sesion,
        { method: "DELETE" }
      );
    } else {
      const caracteristicas: Record<number, number> = {};
      for (const caracteristica of item.caracteristicas ?? []) {
        caracteristicas[caracteristica.competenciaId] =
          caracteristica.ponderacion;
      }
      const cuerpo = {
        codigo: item.codigo,
        nombre: item.nombre,
        descripcion: item.descripcion,
        empresa: item.empresa,
        caracteristicas,
      };
      await backendJson<PuestoDto>(
        nuevo
          ? "/gestionar-puestos/new"
          : `/gestionar-puestos/update/${item.id}`,
        sesion,
        { method: nuevo ? "POST" : "PATCH", body: JSON.stringify(cuerpo) }
      );
    }
    const actualizados = await backendJson<PuestoDto[]>(
      "/gestionar-puestos/lista",
      sesion
    );
    setPuestos(actualizados.map(mapearPuesto));
  };

  const actualizarOpcionesRespuesta = async (
    lista: OpcionRespuestaGestion[]
  ) => {
    const sesion = exigirToken();
    const nueva = lista.find(
      (item) =>
        item.id === "" ||
        !opcionesRespuesta.some((actual) => actual.id === item.id)
    );
    const modificada = lista.find((item) => {
      const anterior = opcionesRespuesta.find(
        (actual) => actual.id === item.id
      );
      return anterior && JSON.stringify(anterior) !== JSON.stringify(item);
    });
    const item = nueva ?? modificada;
    if (!item) return;

    let mensajeBackend: string | undefined;
    if (item.estado !== "Activa") {
      mensajeBackend = await backendText(
        `/opciones-de-respuesta/delete/${item.id}/responsable/${exigirIdConsultor()}`,
        sesion,
        { method: "DELETE" }
      );
    } else {
      const cuerpo = {
        nombre: item.nombre,
        descripcion: item.descripcion,
        opciones: item.opciones.map((opcion) => ({
          fila: opcion.fila ?? opcion.orden,
          orden: opcion.orden,
          descripcion: opcion.descripcion,
        })),
      };
      await backendJson<OpcionRespuestaDto>(
        nueva
          ? "/opciones-de-respuesta/new"
          : `/opciones-de-respuesta/update/${item.id}`,
        sesion,
        { method: nueva ? "POST" : "PATCH", body: JSON.stringify(cuerpo) }
      );
    }
    const actualizadas = await backendJson<OpcionRespuestaDto[]>(
      "/opciones-de-respuesta/lista",
      sesion
    );
    const grupos = actualizadas.map(mapearGrupoOpciones);
    setOpcionesRespuesta(grupos);
    const preguntasActualizadas = await backendJson<PreguntaDto[]>(
      "/gestionar-preguntas/lista",
      sesion
    );
    setPreguntas(
      preguntasActualizadas.map((pregunta) => mapearPregunta(pregunta, grupos))
    );
    return mensajeBackend;
  };

  const actualizarPreguntas = async (lista: Pregunta[]) => {
    const sesion = exigirToken();
    const nueva = lista.find(
      (item) => item.id === 0 || !preguntas.some((actual) => actual.id === item.id)
    );
    const modificada = lista.find((item) => {
      const anterior = preguntas.find((actual) => actual.id === item.id);
      return anterior && JSON.stringify(anterior) !== JSON.stringify(item);
    });
    const item = nueva ?? modificada;
    if (!item) return;

    if (item.estado !== "Activa") {
      await backendText(
        `/gestionar-preguntas/delete/${item.id}/responsable/${exigirIdConsultor()}`,
        sesion,
        { method: "DELETE" }
      );
    } else {
      const cuerpo = {
        idFactor: item.factorId,
        titulo: item.nombre,
        pregunta: item.pregunta ?? item.nombre,
        descripcion: item.descripcion ?? "",
        id_opcionRespuesta: Number(item.opcionRespuestaId),
        ponderaciones: (item.opcionesPonderadas ?? [])
          .slice()
          .sort((a, b) => a.orden - b.orden)
          .map((opcion) => opcion.ponderacion),
      };
      await backendJson<PreguntaDto>(
        nueva
          ? "/gestionar-preguntas/new"
          : `/gestionar-preguntas/update/${item.id}`,
        sesion,
        { method: nueva ? "POST" : "PATCH", body: JSON.stringify(cuerpo) }
      );
    }
    const datos = await backendJson<PreguntaDto[]>(
      "/gestionar-preguntas/lista",
      sesion
    );
    setPreguntas(datos.map((pregunta) => mapearPregunta(pregunta, opcionesRespuesta)));
  };

  const crearCuestionarios = async (
    puestoId: number,
    candidatosIds: number[]
  ): Promise<EvaluadosDto[]> => {
    const generados = await backendJson<EvaluadosDto[]>(
      `/gestion-cuestionarios/nuevo-cuestionario/${puestoId}`,
      exigirToken(),
      { method: "POST", body: JSON.stringify(candidatosIds) }
    );
    setCandidatosConCuestionarioActivo((actuales) =>
      Array.from(new Set([...actuales, ...candidatosIds]))
    );
    return generados;
  };

  const exportarCandidatosEvaluados = async (
    items: EvaluadosDto[],
    nombrePuesto: string
  ) => {
    const query = new URLSearchParams({ nombrePuesto });
    const blob = await backendBlob(
      `/gestion-cuestionarios/candidatos/export?${query.toString()}`,
      exigirToken(),
      { method: "POST", body: JSON.stringify(items) }
    );
    return { blob, filename: nombreArchivoCsv(nombrePuesto) };
  };

  const buscarPuestosMerito = async (filtros: {
    codigo: string;
    puesto: string;
    empresa: string;
  }): Promise<PuestoOrdenMeritoDto[]> => {
    const query = new URLSearchParams();
    if (filtros.codigo) query.set("codigo", filtros.codigo);
    if (filtros.puesto) query.set("puesto", filtros.puesto);
    if (filtros.empresa) query.set("empresa", filtros.empresa);
    try {
      return await backendJson<PuestoOrdenMeritoDto[]>(
        `/emitir-orden-merito/buscar?${query.toString()}`,
        exigirToken()
      );
    } catch (error) {
      if (error instanceof BackendApiError && error.status === 404) return [];
      throw error;
    }
  };

  const obtenerEvaluacionesMerito = async (
    puestoId: number
  ): Promise<EvaluacionOrdenMeritoDto[]> =>
    backendJson<EvaluacionOrdenMeritoDto[]>(
      `/emitir-orden-merito/emitir-orden-merito/${puestoId}`,
      exigirToken()
    );

  const exportarOrdenMerito = async (
    puestoId: number,
    cuestionarioIds: number[]
  ) => {
    const query = new URLSearchParams({ id: String(puestoId) });
    cuestionarioIds.forEach((id) => query.append("cuestionarios", String(id)));
    return backendBlob(
      `/emitir-orden-merito/generar-reporte/puesto/${puestoId}/export?${query.toString()}`,
      exigirToken()
    );
  };

  const opcionesActivas = opcionesRespuesta.filter(
    (opcion) => opcion.estado === "Activa"
  );
  const gruposOpciones: GrupoOpcionesRespuesta[] = opcionesActivas;

  return (
    <>
      <BarraNavegacion
        usuarioLogueado={usuarioLogueado}
        rolUsuario={rolLogueado}
        seccionActiva={seccion}
        onCambiarSeccion={manejarCambiarSeccion}
        onLogout={manejarLogout}
      />

      <main className="container py-5">
        {!usuarioLogueado ? (
          <LoginCDU001 onLogin={manejarLogin} />
        ) : (
          <>
            {seccion === "inicio" && rolLogueado !== "candidato" && (
              <section className="mx-auto max-w-5xl rounded-2xl border border-slate-200 bg-white p-8 shadow-sm md:p-12">
                <span className="inline-flex rounded-full bg-blue-50 px-3 py-1 text-sm font-semibold text-blue-700">
                  Panel de gestión
                </span>
                <h1 className="mt-5 text-3xl font-bold tracking-tight text-slate-900 md:text-4xl">
                  ¡Bienvenido/a, {usuarioLogueado}!
                </h1>
                <p className="mt-4 max-w-3xl text-lg leading-8 text-slate-600">
                  Seleccioná una sección del menú para gestionar los datos de
                  selección o consultar las evaluaciones disponibles.
                </p>
              </section>
            )}

            {seccion === "evaluar" && (
              <EvaluarCandidatosCDU025
                puestos={puestos}
                competencias={competencias}
                factores={factores}
                preguntas={preguntas}
                onBuscarCandidatos={buscarCandidatosEvaluacion}
                candidatosConCuestionarioActivo={
                  candidatosConCuestionarioActivo
                }
                onCrearCuestionarios={crearCuestionarios}
                onExportarCandidatos={exportarCandidatosEvaluados}
                onSalir={() => setSeccion("inicio")}
              />
            )}

            {seccion === "cuestionario" &&
              cuestionarioCandidato &&
              token && (
                <CompletarCuestionarioCDU026
                  cuestionario={cuestionarioCandidato}
                  token={token}
                  onSalir={manejarLogout}
                />
              )}

            {seccion === "ordenMerito" && (
              <EmitirOrdenMeritoCDU028
                onBuscarPuestos={buscarPuestosMerito}
                onObtenerEvaluaciones={obtenerEvaluacionesMerito}
                onExportarReporte={exportarOrdenMerito}
                onSalir={() => setSeccion("inicio")}
              />
            )}

            {seccion === "auditorias" && token && (
              <ConsultarAuditorias token={token} />
            )}

            {seccion === "puestos" && (
              <GestionarPuestosCDU008
                puestos={puestos}
                competencias={competencias}
                onActualizarPuestos={actualizarPuestos}
                onSalir={() => setSeccion("inicio")}
              />
            )}

            {seccion === "candidatos" && (
              <GestionarCandidatosCDU002
                candidatos={candidatos}
                onBuscar={buscarCandidatos}
                onSalir={() => setSeccion("inicio")}
              />
            )}

            {seccion === "importar" && (
              <ImportarCandidatosCDU006
                onImportar={importarCandidatos}
                onSalir={() => setSeccion("inicio")}
              />
            )}

            {seccion === "factores" && (
              <DarDeAltaFactorCDU017
                factores={factores}
                competencias={competencias}
                onActualizarFactores={actualizarFactores}
                onBuscarFactores={buscarFactoresGestor}
                onCerrar={() => setSeccion("inicio")}
              />
            )}

            {seccion === "preguntas" && (
              <GestionarPreguntasCDU020
                preguntas={preguntas}
                competencias={competencias}
                factores={factores}
                opcionesCargadas={opcionesActivas.length > 0}
                gruposOpciones={gruposOpciones}
                onBuscarPreguntas={buscarPreguntasGestion}
                onActualizarPreguntas={actualizarPreguntas}
                onSalir={() => setSeccion("inicio")}
              />
            )}

            {seccion === "opcionesRespuesta" && (
              <GestionarOpcionesRespuestaCDU024
                opcionesRespuesta={opcionesRespuesta}
                onActualizarOpcionesRespuesta={actualizarOpcionesRespuesta}
                onSalir={() => setSeccion("inicio")}
              />
            )}

            {seccion === "competencias" && (
              <DarDeAltaCompetenciaCDU013
                competencias={competencias}
                onActualizarCompetencias={actualizarCompetencias}
                onBuscarCompetencias={buscarCompetenciasGestor}
                onCerrar={() => setSeccion("inicio")}
              />
            )}
          </>
        )}
      </main>
    </>
  );
}
