"use client";

import { useState } from "react";
import BarraNavegacion from "../componentes/BarraNavegacion";
import LoginCDU001, { RolUsuario } from "./secciones/LoginCDU001";
import EvaluarCandidatosCDU025 from "./secciones/EvaluarCandidatosCDU025";
import EmitirOrdenMeritoCDU028 from "./secciones/EmitirOrdenMeritoCDU028";
import GestionarOpcionesRespuestaCDU024 from "./secciones/GestionarOpcionesRespuestaCDU024";
import type { OpcionRespuestaGestion } from "./secciones/GestionarOpcionesRespuestaCDU024";
import GestionarPuestosCDU008, { Puesto } from "./secciones/GestionarPuestosCDU008";
import GestionarCandidatosCDU002, { Candidato } from "./secciones/GestionarCandidatosCDU002";
import ImportarCandidatosCDU006 from "./secciones/ImportarCandidatosCDU006";
import DarDeAltaFactorCDU017, { Factor } from "./secciones/DarDeAltaFactorCDU017";
import DarDeAltaCompetenciaCDU013, { Competencia } from "./secciones/DarDeAltaCompetenciaCDU013";
import GestionarPreguntasCDU020, {
  GRUPOS_OPCIONES_DEFECTO,
  Pregunta,
} from "./secciones/GestionarPreguntasCDU020";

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
  | "opcionesRespuesta";

const OPCIONES_RESPUESTA_INICIALES: OpcionRespuestaGestion[] =
  GRUPOS_OPCIONES_DEFECTO.map((grupo) => ({
    ...grupo,
    descripcion:
      grupo.id === "ESCALA_FRECUENCIA"
        ? "MIDE LA FRECUENCIA DE UNA CONDUCTA"
        : "MIDE EL GRADO DE ACUERDO",
    estado: "Activa",
  }));

export default function HomePage() {
  const [usuarioLogueado, setUsuarioLogueado] = useState<string | null>(null);
  const [seccion, setSeccion] = useState<Seccion>("inicio");

  const [candidatos, setCandidatos] = useState<Candidato[]>([]);
  const [puestos, setPuestos] = useState<Puesto[]>([]);
  const [factores, setFactores] = useState<Factor[]>([]);
  const [competencias, setCompetencias] = useState<Competencia[]>([]);
  const [preguntas, setPreguntas] = useState<Pregunta[]>([]);
  const [opcionesRespuesta, setOpcionesRespuesta] = useState<
    OpcionRespuestaGestion[]
  >(OPCIONES_RESPUESTA_INICIALES);

  function manejarCambiarSeccion(nuevaSeccion: string) {
    const normalizada = nuevaSeccion.toLowerCase();
    if (normalizada === "inicio") {
      setSeccion("inicio");
      return;
    }
    if (normalizada === "gestionarcandidatos" || normalizada === "candidatos") {
      setSeccion("candidatos");
      return;
    }
    if (normalizada === "puestos") {
      setSeccion("puestos");
      return;
    }
    if (normalizada === "factores") {
      setSeccion("factores");
      return;
    }
    if (normalizada === "preguntas") {
      setSeccion("preguntas");
      return;
    }
    if (normalizada === "competencias") {
      setSeccion("competencias");
      return;
    }
    if (normalizada === "importar") {
      setSeccion("importar");
      return;
    }
    if (normalizada === "ordenmerito") {
      setSeccion("ordenMerito");
      return;
    }
    if (normalizada === "opcionesrespuesta") {
      setSeccion("opcionesRespuesta");
      return;
    }
    setSeccion("evaluar");
  }

  async function manejarLogin(
    usuario: string,
    password: string,
    rol: RolUsuario
  ) {
    if (rol !== "consultor") {
      throw new Error("La autenticación de candidatos todavía no está conectada.");
    }

    let response: Response;
    try {
      response = await fetch("http://localhost:8080/login/consultor/auth", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          nombreUsuario: usuario,
          contraseña: password,
        }),
      });
    } catch (error) {
      if (error instanceof TypeError) {
        throw new Error("No se pudo conectar con el backend en http://localhost:8080.");
      }
      throw error;
    }

    if (!response.ok) {
      throw new Error(`No se pudo iniciar sesión (HTTP ${response.status}).`);
    }

    const data: unknown = await response.json();
    if (
      typeof data !== "object" ||
      data === null ||
      !("token" in data) ||
      typeof data.token !== "string" ||
      !data.token
    ) {
      throw new Error("El backend devolvió una respuesta de autenticación inválida.");
    }

    localStorage.setItem("token", data.token);
    setUsuarioLogueado(usuario);
    setSeccion("inicio");
  }

  function manejarLogout() {
    localStorage.removeItem("token");
    setUsuarioLogueado(null);
  }

  function manejarGuardarEvaluacion(
    candidatoId: number,
    puntaje: number,
    observaciones: string
  ) {
    setCandidatos((prev) =>
      prev.map((c) =>
        c.id === candidatoId
          ? { ...c, puntajeEvaluacion: puntaje, observaciones }
          : c
      )
    );
  }

  return (
    <>
      <BarraNavegacion
        usuarioLogueado={usuarioLogueado}
        seccionActiva={seccion}
        onCambiarSeccion={manejarCambiarSeccion}
        onLogout={manejarLogout}
      />

      <main className="container py-5">
        {!usuarioLogueado ? (
          <LoginCDU001 onLogin={manejarLogin} />
        ) : (
          <>
            {seccion === "inicio" && (
              <section className="mx-auto max-w-5xl rounded-2xl border border-slate-200 bg-white p-8 shadow-sm md:p-12">
                <span className="inline-flex rounded-full bg-blue-50 px-3 py-1 text-sm font-semibold text-blue-700">
                  Panel de gestión
                </span>
                <h1 className="mt-5 text-3xl font-bold tracking-tight text-slate-900 md:text-4xl">
                  ¡Bienvenido/a, {usuarioLogueado}!
                </h1>
                <p className="mt-4 max-w-3xl text-lg leading-8 text-slate-600">
                  Nos alegra tenerte aquí. Desde este espacio podrás organizar
                  información, acompañar procesos de selección y consultar las
                  herramientas disponibles para tu equipo.
                </p>

                <div className="mt-8 grid gap-5 md:grid-cols-2">
                  <article className="rounded-xl bg-slate-50 p-5">
                    <h2 className="font-semibold text-slate-900">
                      Tu espacio de trabajo
                    </h2>
                    <p className="mt-2 leading-7 text-slate-600">
                      Lorem ipsum dolor sit amet, consectetur adipiscing elit.
                      Integer vitae justo nec urna facilisis tincidunt. Sed
                      ullamcorper, lectus at interdum blandit, erat lacus
                      pellentesque lorem, vitae posuere nisl arcu at mi.
                    </p>
                  </article>
                  <article className="rounded-xl bg-slate-50 p-5">
                    <h2 className="font-semibold text-slate-900">
                      Gestión y seguimiento
                    </h2>
                    <p className="mt-2 leading-7 text-slate-600">
                      Lorem ipsum dolor sit amet, consectetur adipiscing elit.
                      Praesent commodo, sapien non cursus dictum, justo sem
                      feugiat nibh, sed tempor augue neque sit amet erat.
                    </p>
                  </article>
                </div>

                <p className="mt-8 border-t border-slate-200 pt-5 text-sm text-slate-500">
                  Seleccioná una sección del menú superior para comenzar.
                </p>
              </section>
            )}

            {seccion === "evaluar" && (
              <EvaluarCandidatosCDU025
                candidatos={candidatos}
                onGuardarEvaluacion={manejarGuardarEvaluacion}
              />
            )}

            {seccion === "ordenMerito" && (
              <EmitirOrdenMeritoCDU028
                puestos={puestos}
                candidatos={candidatos}
                onSalir={() => setSeccion("inicio")}
              />
            )}

            {seccion === "puestos" && (
              <GestionarPuestosCDU008
                puestos={puestos}
                onActualizarPuestos={setPuestos}
              />
            )}

            {seccion === "candidatos" && (
              <GestionarCandidatosCDU002
                candidatos={candidatos}
                onActualizarCandidatos={setCandidatos}
              />
            )}

            {seccion === "importar" && <ImportarCandidatosCDU006 />}

            {seccion === "factores" && (
              <DarDeAltaFactorCDU017
                factores={factores}
                competencias={competencias}
                onActualizarFactores={setFactores}
              />
            )}

            {seccion === "preguntas" && (
              <GestionarPreguntasCDU020
                preguntas={preguntas}
                competencias={competencias}
                factores={factores}
                opcionesCargadas={opcionesRespuesta.some(
                  (opcion) => opcion.estado === "Activa"
                )}
                gruposOpciones={opcionesRespuesta.filter(
                  (opcion) => opcion.estado === "Activa"
                )}
                onActualizarPreguntas={setPreguntas}
                onSalir={() => setSeccion("inicio")}
              />
            )}

            {seccion === "opcionesRespuesta" && (
              <GestionarOpcionesRespuestaCDU024
                opcionesRespuesta={opcionesRespuesta}
                onActualizarOpcionesRespuesta={setOpcionesRespuesta}
                onSalir={() => setSeccion("inicio")}
              />
            )}

            {seccion === "competencias" && (
              <DarDeAltaCompetenciaCDU013
                competencias={competencias}
                onActualizarCompetencias={setCompetencias}
              />
            )}
          </>
        )}
      </main>
    </>
  );
}