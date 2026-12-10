
import Button from 'react-bootstrap/Button';

// Propiedades de los botones de Bootstrap
//### Propiedades de `<Button>`
// `bsPrefix`, `active`, `variant`, `size`, `disabled`, `href`, `onClick`, `type`, `as`

function MyButton() {
  return (
    <>
      <Button variant="outline-primary">Primary</Button>
      <Button variant="outline-secondary">Secondary</Button>
      <Button variant="outline-success">Success</Button>
      <Button variant="outline-warning">Warning</Button>
      <Button variant="outline-danger">Danger</Button>
      <Button variant="outline-info">Info</Button>
      <Button variant="outline-light">Light</Button>
      <Button variant="outline-dark">Dark</Button>
    </>
  );
}

export default MyButton;

/* Descripcion de propiedades de los botones de Bootstrap
variant: Define el estilo visual o color del botón (por defecto 'primary').

size: Cambia el tamaño del botón. Puede ser 'sm' (pequeño) o 'lg' (grande).

active: Booleano (false por defecto) que fuerza visualmente el estado activo (:active) del botón.

disabled: Booleano (false por defecto) que deshabilita el botón e impide que se disparen eventos onClick (incluso si se renderiza como un enlace <a>).

href: Si se pasa una URL o ancla, el botón se renderiza automáticamente como un elemento <a> con apariencia de botón.

as: Permite cambiar la etiqueta HTML subyacente que renderiza el componente (por ejemplo, as="input"), manteniendo los roles ARIA correspondientes.

type: Define el atributo HTML type del botón ('button', 'reset', 'submit' o null; por defecto 'button').

onClick: Función de callback que se ejecuta al hacer clic en el botón.

bsPrefix: Cadena ('btn' por defecto) para modificar el prefijo de clase base CSS en configuraciones de Bootstrap altamente personalizadas.

Además, al ser un componente de React que extiende etiquetas HTML estándar, también acepta atributos nativos correspondientes (como value cuando se usa con as="input", o clases de utilidad como className).
 */



/*   //boton usado en diseño de la pagina, con propiedades de texto, color, padding, tipo y deshabilitado


type Props = {
  texto: string;
  onClick?: () => void;
  padding?: string;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
  color: string;
};


export default function Boton2({texto, onClick, padding, type = "button", color="#233622", disabled = false}: Props) {
  return (
    <button type={type} onClick={onClick} disabled={disabled}
    style={{
        padding: padding || "10px 20px",
        background: disabled ? "#7a8378" : color,
        color: "white",
        border: "none",
        borderRadius: "6px",
        cursor: disabled ? "not-allowed" : "pointer"
      }}>
      {texto}
    </button>
  );
}
*/