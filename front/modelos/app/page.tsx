"use client";

import { useState } from "react";
import BarraNavegacion from "./components/BarraNavegacion";
import LoginCDU001 from "./components/LoginCDU001";
import EvaluarCandidatosCDU025 from "./components/EvaluarCandidatosCDU025";
import GestionarPuestosCDU008, { Puesto } from "./components/GestionarPuestosCDU008";
import GestionarCandidatosCDU002, { Candidato } from "./components/GestionarCandidatosCDU002";
import ImportarCandidatosCDU006 from "./components/ImportarCandidatosCDU006";

type Seccion = "evaluar" | "puestos" | "candidatos" | "importar";

const CANDIDATOS_INICIALES: Candidato[] = [
  {
    id: 1,
    nombre: "Juan Pérez",
    dni: "30111222",
    email: "juan.perez@email.com",
    puesto: "Desarrollador/a Backend",
    estado: "Activo",
  },
  {
    id: 2,
    nombre: "Ana Gómez",
    dni: "32444555",
    email: "ana.gomez@email.com",
    puesto: "Analista Funcional",
    estado: "Activo",
  },
];

const PUESTOS_INICIALES: Puesto[] = [
  {
    id: 1,
    nombre: "Desarrollador Java",
    area: "Sistemas",
    descripcion: "Desarrollo backend con Java y Spring Boot",
    estado: "Activo",
  },
  {
    id: 2,
    nombre: "Analista RRHH",
    area: "Recursos Humanos",
    descripcion: "Selección de perfiles y evaluación de candidatos",
    estado: "Activo",
  },
];

export default function HomePage() {
  const [usuarioLogueado, setUsuarioLogueado] = useState<string | null>(null);
  const [seccion, setSeccion] = useState<Seccion>("evaluar");

  const [candidatos, setCandidatos] = useState<Candidato[]>(CANDIDATOS_INICIALES);
  const [puestos, setPuestos] = useState<Puesto[]>(PUESTOS_INICIALES);

  function manejarCambiarSeccion(nuevaSeccion: string) {
    const normalizada = nuevaSeccion.toLowerCase();
    if (normalizada === "gestionarcandidatos" || normalizada === "candidatos") {
      setSeccion("candidatos");
      return;
    }
    if (normalizada === "puestos") {
      setSeccion("puestos");
      return;
    }
    if (normalizada === "importar") {
      setSeccion("importar");
      return;
    }
    setSeccion("evaluar");
  }

  function manejarLogin(usuario: string) {
    setUsuarioLogueado(usuario);
    setSeccion("evaluar");
  }

  function manejarLogout() {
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
            {seccion === "evaluar" && (
              <EvaluarCandidatosCDU025
                candidatos={candidatos}
                onGuardarEvaluacion={manejarGuardarEvaluacion}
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
          </>
        )}
      </main>
    </>
  );
}