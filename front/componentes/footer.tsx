import Container from 'react-bootstrap/Container';
import Row from 'react-bootstrap/Row';
import Col from 'react-bootstrap/Col';
import Nav from 'react-bootstrap/Nav';
import MyImage from './Imagen';
import '../estilos/footer.css';


export default function MyFooter() {
  return (
    <footer className="bg-dark text-light py-1 mt-auto myFooter">
     
            <span className="small">
              © 2026 Mi Sitio. Todos los derechos reservados.{' '}</span>
              <a
                href="https://github.com/agustinBes/Capital-humano-Ds"
                target="_blank"
                rel="noopener noreferrer"
              >
                <MyImage
                  width={12}
                  height={12}
                  src="/github.png"
                  alt="Repositorio en GitHub"
                  styles={{ marginRight: '5px' }}
                />
              </a>
              <a
                href="https://www.frsf.utn.edu.ar/"
                target="_blank"
                rel="noopener noreferrer"
                            >
                <MyImage
                  width={12}
                  height={12}
                  src="/linkedin.png"
                  alt="logo de linkedin"
                  styles={{ marginRight: '5px' }}
                />
              </a>
          
        
    </footer>
  );
}