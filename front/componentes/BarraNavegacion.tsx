"use client";

import Link from "next/link";
import { Button, Container, Nav, Navbar,NavDropdown} from "react-bootstrap";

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
    <Navbar bg="dark" variant="dark" expand="md">
      <Container>
        <Navbar.Brand as={Link} href="/">C@pital-Humano </Navbar.Brand>
        <Navbar.Toggle aria-controls="navbar-principal" />
        <Navbar.Collapse id="navbar-principal">
          <Nav className="me-auto"
          activeKey={seccionActiva}
            onSelect={(selectedKey) => onCambiarSeccion(selectedKey)}>
            {!usuarioLogueado ? (
              <Nav.Link as={Link} href="/"> Inicio</Nav.Link>  ) : (
              <>
                <Nav.Link eventKey="inicio">Inicio</Nav.Link>
                <Nav.Link eventKey="evaluar">Evaluar Candidatos</Nav.Link>
                <Nav.Link eventKey="inicio">Emitir orden de Merito</Nav.Link>

                <Nav.Link eventKey="importar">Importar Candidatos</Nav.Link>
 <NavDropdown title="Gestores" id="basic-nav-dropdown" >
              <NavDropdown.Item href="#action/3.1">Preguntas</NavDropdown.Item>
              <NavDropdown.Item eventKey="puestos">Puestos</NavDropdown.Item>
              <NavDropdown.Item href="#action/3.3">Factores</NavDropdown.Item>
              <NavDropdown.Item href="#action/3.4">Competencias</NavDropdown.Item>
              <NavDropdown.Item href="#action/3.5">Opciones de Respuesta</NavDropdown.Item>
            </NavDropdown>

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