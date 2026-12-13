import MyImage from './Imagen';
import '../estilos/footer.css';


export default function MyFooter() {
  return (
    <footer className="bg-dark text-light py-1 mt-auto myFooter">
      <span className="small">
        © 2026 C@pital Humano. Todos los derechos reservados.
      </span>
      <a
        href="https://github.com/agustinBes/Capital-humano-Ds"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Completar enlace de GitHub"
        title="Completar enlace de GitHub"
      >
        <MyImage
          width={16}
          height={16}
          src="/github.png"
          alt="GitHub"
        />
      </a>
      <a
        href="https://www.linkedin.com/company/linkedin/"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="LinkedIn"
        title="LinkedIn"
      >
        <MyImage
          width={16}
          height={16}
          src="/linkedin.png"
          alt="LinkedIn"
        />
      </a>
    </footer>
  );
}