"use client";

import Link from "next/link";
import { Button, Container, Nav, Navbar, NavDropdown } from "react-bootstrap";
import type { RolUsuario } from "../app/secciones/LoginCDU001";

interface BarraNavegacionProps {
  usuarioLogueado: string | null;
  rolUsuario: RolUsuario | null;
  seccionActiva: string;
  onCambiarSeccion: (seccion: string) => void;
  onLogout?: () => void;
}

export default function BarraNavegacion({
  usuarioLogueado,
  rolUsuario,
  seccionActiva,
  onCambiarSeccion,
  onLogout,
}: BarraNavegacionProps) {
  return (
    <Navbar bg="dark" variant="dark" expand="md">
      <Container>
        <Navbar.Brand
          href="/"
          onClick={(event) => {
            if (!usuarioLogueado) return;
            event.preventDefault();
            onCambiarSeccion(
              rolUsuario === "candidato" ? "cuestionario" : "inicio"
            );
          }}
        >
          C@pital-Humano
        </Navbar.Brand>
        <Navbar.Toggle aria-controls="navbar-principal" />
        <Navbar.Collapse id="navbar-principal">
          <Nav
            className="me-auto"
            activeKey={seccionActiva}
            onSelect={(selectedKey) => {
              if (selectedKey) onCambiarSeccion(selectedKey);
            }}
          >
            {!usuarioLogueado ? (
              <Nav.Link as={Link} href="/">
                Inicio
              </Nav.Link>
            ) : (
              rolUsuario === "candidato" ? (
                <Nav.Link eventKey="cuestionario">
                  Completar Cuestionario
                </Nav.Link>
              ) : (
                <>
                  <Nav.Link eventKey="inicio">Inicio</Nav.Link>
                  <Nav.Link eventKey="evaluar">Evaluar Candidatos</Nav.Link>
                  <Nav.Link eventKey="ordenMerito">
                    Emitir orden de mérito
                  </Nav.Link>
                  <Nav.Link eventKey="auditorias">Auditorías</Nav.Link>
                  <Nav.Link eventKey="importar">Importar Candidatos</Nav.Link>
                  <NavDropdown
                    title="Gestores"
                    id="basic-nav-dropdown"
                    active={[
                      "puestos",
                      "factores",
                      "preguntas",
                      "competencias",
                      "opcionesRespuesta",
                    ].includes(seccionActiva)}
                  >
                    <NavDropdown.Item eventKey="preguntas">
                      Gestionar Preguntas
                    </NavDropdown.Item>
                    <NavDropdown.Item eventKey="puestos">
                      Gestionar Puestos
                    </NavDropdown.Item>
                    <NavDropdown.Item eventKey="factores">
                      Gestionar Factores
                    </NavDropdown.Item>
                    <NavDropdown.Item eventKey="competencias">
                      Gestionar Competencias
                    </NavDropdown.Item>
                    <NavDropdown.Item eventKey="opcionesRespuesta">
                      Opciones de Respuesta
                    </NavDropdown.Item>
                  </NavDropdown>
                </>
              )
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