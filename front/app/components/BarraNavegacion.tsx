"use client";

import Link from "next/link";
import { Button, Container, Nav, Navbar } from "react-bootstrap";

interface BarraNavegacionProps {
  usuarioLogueado: string | null;
  seccionActiva: string;
  onCambiarSeccion: (seccion: any) => void;
  onLogout?: () => void;
}

export default function BarraNavegacion({
  usuarioLogueado,
  seccionActiva,
  onCambiarSeccion,
  onLogout,
}: BarraNavegacionProps) {
  return (
    <Navbar bg="dark" variant="dark" expand="lg">
      <Container>
        <Navbar.Brand as={Link} href="/">
          Consultora RRHH
        </Navbar.Brand>
        <Navbar.Toggle aria-controls="navbar-principal" />
        <Navbar.Collapse id="navbar-principal">
          <Nav className="me-auto">
            {!usuarioLogueado ? (
              <Nav.Link as={Link} href="/">
                Inicio
              </Nav.Link>
            ) : (
              <>
                <Nav.Link
                  active={seccionActiva === "evaluar"}
                  onClick={() => onCambiarSeccion("evaluar")}
                >
                  Evaluar
                </Nav.Link>
                <Nav.Link
                  active={seccionActiva === "puestos"}
                  onClick={() => onCambiarSeccion("puestos")}
                >
                  Gestionar Puestos
                </Nav.Link>
                <Nav.Link
                  active={seccionActiva === "importar"}
                  onClick={() => onCambiarSeccion("importar")}
                >
                  Importar Candidatos
                </Nav.Link>
                  <Nav.Link
                  active={seccionActiva === "GestionarCandidatos"}
                  onClick={() => onCambiarSeccion("GestionarCandidatos")}
                >
                  Gestionar Candidatos
                </Nav.Link>
              </>
            )}
          </Nav>

          {usuarioLogueado && (
            <div className="d-flex align-items-center gap-2 text-light">
              <small>{usuarioLogueado}</small>
              {onLogout && (
                <Button variant="outline-danger" size="sm" onClick={onLogout}>
                  Salir
                </Button>
              )}
            </div>
          )}
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}