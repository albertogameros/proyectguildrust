import { useEffect, useRef, useState } from "react";
import "./transiciones.scss";

const DURACION_SALIDA_MS = 380;
const DURACION_ENTRADA_MS = 460;

/**
 * Contenedor que gestiona las transiciones visuales entre pantallas
 * simulando el desplazamiento del usuario entre habitaciones.
 */
export default function SistemaTransiciones({
  pantallaActiva,
  direccion = "avanzar",
  renderizarPantalla,
}) {
  const [pantallaVisible, setPantallaVisible] = useState(pantallaActiva);
  const [fase, setFase] = useState("estable");
  const [direccionActiva, setDireccionActiva] = useState(direccion);
  const pantallaVisibleRef = useRef(pantallaActiva);
  const temporizadorSalida = useRef(null);
  const temporizadorEntrada = useRef(null);

  useEffect(() => {
    if (pantallaActiva === pantallaVisibleRef.current) return;

    setDireccionActiva(direccion);
    setFase("saliendo");

    window.clearTimeout(temporizadorSalida.current);
    window.clearTimeout(temporizadorEntrada.current);

    temporizadorSalida.current = window.setTimeout(() => {
      pantallaVisibleRef.current = pantallaActiva;
      setPantallaVisible(pantallaActiva);
      setFase("entrando");

      temporizadorEntrada.current = window.setTimeout(() => {
        setFase("estable");
      }, DURACION_ENTRADA_MS);
    }, DURACION_SALIDA_MS);

    return () => {
      window.clearTimeout(temporizadorSalida.current);
      window.clearTimeout(temporizadorEntrada.current);
    };
  }, [pantallaActiva, direccion]);

  return (
    <div className={`contenedor-habitaciones fase-${fase} dir-${direccionActiva}`}>
      <div className="velo-umbral" aria-hidden="true" />
      <div className="capa-habitacion" key={pantallaVisible}>
        {renderizarPantalla(pantallaVisible)}
      </div>
    </div>
  );
}
