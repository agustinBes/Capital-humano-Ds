"use client";

import {
  Button,
  Card,
  Col,
  Container,
  Image,
  Nav,
  Navbar,
  Row,
} from "react-bootstrap";

const heroImage =
  "https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&w=1400&q=85";
const teamImage =
  "https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=1000&q=85";

const services = [
  {
    title: "Evaluación de perfiles",
    description:
      "Diseñamos instancias de evaluación alineadas con las responsabilidades y capacidades requeridas para cada puesto.",
  },
  {
    title: "Cuestionarios por competencias",
    description:
      "Organizamos preguntas y criterios de evaluación para obtener información clara y comparable.",
  },
  {
    title: "Acompañamiento a equipos",
    description:
      "Facilitamos herramientas para que cada etapa del proceso sea consistente, accesible y fácil de seguir.",
  },
];

export default function HomePage() {
  return (
    <div className="d-flex flex-column flex-grow-1">
      <Navbar bg="white" expand="md" className="border-bottom py-3">
        <Container>
          <Navbar.Brand href="/" className="fw-bold fs-4 text-primary">
            C@pital Humano
          </Navbar.Brand>
          <Navbar.Toggle
            aria-controls="consultora-navigation"
            aria-label="Abrir menú de navegación"
          />
          <Navbar.Collapse id="consultora-navigation">
            <Nav className="ms-auto align-items-md-center gap-md-2">
              <Nav.Link href="#nosotros">Nosotros</Nav.Link>
              <Nav.Link href="#servicios">Servicios</Nav.Link>
              <Nav.Link href="#metodologia">Metodología</Nav.Link>
              <Nav.Link href="#contacto">Contacto</Nav.Link>
            </Nav>
          </Navbar.Collapse>
        </Container>
      </Navbar>

      <Container className="d-flex justify-content-end pt-3">
        <Button href="/iniciar-sesion" variant="primary">
          Iniciar sesión
        </Button>
      </Container>

      <main className="flex-grow-1">
        <section className="py-5">
          <Container>
            <Row className="align-items-center g-5">
              <Col lg={6}>
                <p className="text-primary fw-semibold mb-2">
                  Consultoría en gestión del talento
                </p>
                <h1 className="display-4 fw-bold">
                  Personas y organizaciones, creciendo en la misma dirección.
                </h1>
                <p className="lead text-secondary mt-3">
                  Acompañamos a las organizaciones a reconocer el potencial de
                  las personas con procesos de evaluación claros, cuidadosos y
                  centrados en cada perfil.
                </p>
                <Button
                  as="a"
                  href="#servicios"
                  variant="outline-primary"
                  className="mt-2"
                >
                  Conocé nuestros servicios
                </Button>
              </Col>
              <Col lg={6}>
                <Image
                  src={heroImage}
                  alt="Equipo de trabajo colaborando alrededor de una mesa"
                  fluid
                  rounded
                  className="shadow"
                />
              </Col>
            </Row>
          </Container>
        </section>

        <section id="nosotros" className="py-5 bg-light">
          <Container>
            <Row className="align-items-center g-5">
              <Col md={6}>
                <Image
                  src={teamImage}
                  alt="Personas compartiendo ideas en una reunión de equipo"
                  fluid
                  rounded
                  className="shadow-sm"
                />
              </Col>
              <Col md={6}>
                <p className="text-primary fw-semibold mb-2">Quiénes somos</p>
                <h2 className="fw-bold">El talento se desarrolla en equipo</h2>
                <p className="text-secondary">
                  Somos una consultora enfocada en conectar las necesidades de
                  cada organización con las fortalezas de las personas. Creemos
                  en procesos transparentes, criterios definidos y experiencias
                  respetuosas para candidatos y equipos de selección.
                </p>
                <p className="text-secondary mb-0">
                  Combinamos una mirada humana con herramientas de evaluación
                  que ayudan a tomar decisiones fundamentadas.
                </p>
              </Col>
            </Row>
          </Container>
        </section>

        <section id="servicios" className="py-5">
          <Container>
            <div className="text-center mx-auto mb-4" style={{ maxWidth: 700 }}>
              <p className="text-primary fw-semibold mb-2">
                Cómo podemos ayudar
              </p>
              <h2 className="fw-bold">Soluciones para cada etapa</h2>
              <p className="text-secondary">
                Propuestas adaptables para acompañar la búsqueda, evaluación y
                desarrollo de perfiles.
              </p>
            </div>
            <Row className="g-4">
              {services.map((service, index) => (
                <Col md={4} key={service.title}>
                  <Card className="h-100 border-0 shadow-sm">
                    <Card.Body className="p-4">
                      <div
                        className="d-inline-flex rounded-circle bg-primary text-white fw-bold align-items-center justify-content-center mb-3"
                        style={{ width: 44, height: 44 }}
                      >
                        {index + 1}
                      </div>
                      <Card.Title className="fw-bold">
                        {service.title}
                      </Card.Title>
                      <Card.Text className="text-secondary mb-0">
                        {service.description}
                      </Card.Text>
                    </Card.Body>
                  </Card>
                </Col>
              ))}
            </Row>
          </Container>
        </section>

        <section id="metodologia" className="py-5 bg-light">
          <Container>
            <div className="text-center mx-auto mb-4" style={{ maxWidth: 700 }}>
              <p className="text-primary fw-semibold mb-2">Nuestra mirada</p>
              <h2 className="fw-bold">Un proceso claro, de principio a fin</h2>
              <p className="text-secondary">
                Cada instancia se construye con objetivos definidos y
                comunicación cercana.
              </p>
            </div>
            <Row className="g-4">
              <Col md={4}>
                <h3 className="h5 fw-bold">1. Comprender</h3>
                <p className="text-secondary">
                  Conversamos sobre el perfil, el contexto y las competencias
                  relevantes para el desafío.
                </p>
              </Col>
              <Col md={4}>
                <h3 className="h5 fw-bold">2. Evaluar</h3>
                <p className="text-secondary">
                  Proponemos actividades y cuestionarios acordes a los
                  objetivos definidos.
                </p>
              </Col>
              <Col md={4}>
                <h3 className="h5 fw-bold">3. Acompañar</h3>
                <p className="text-secondary">
                  Compartimos resultados organizados para apoyar decisiones
                  informadas.
                </p>
              </Col>
            </Row>
          </Container>
        </section>

        <section id="contacto" className="py-5 text-white bg-primary">
          <Container className="text-center">
            <h2 className="fw-bold">Construyamos mejores experiencias</h2>
            <p className="mb-4">
              Conocé la plataforma de gestión de evaluaciones de perfiles.
            </p>
            <Button
              href="/iniciar-sesion"
              variant="light"
              className="text-primary fw-semibold"
            >
              Iniciar sesión
            </Button>
          </Container>
        </section>
      </main>
    </div>
  );
}
