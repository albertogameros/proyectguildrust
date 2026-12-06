import { useMemo, useState } from "react";
import { CATEGORIAS_TERMINOLOGIA, TERMINOS_DND } from "./terminologiadnd";
import "./seccionTerminologia.scss";

function normalizarTexto(texto) {
  return String(texto || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

const ETIQUETAS_CATEGORIA = Object.fromEntries(
  CATEGORIAS_TERMINOLOGIA.map((cat) => [cat.id, cat.etiqueta])
);

/**
 * Seccion principal de Terminologia accesible para todos los jugadores y DMs.
 * Permite buscar y filtrar por categoria todos los conceptos clave de D&D.
 */
export default function SeccionTerminologia({ onVolverLobby }) {
  const [busqueda, setBusqueda] = useState("");
  const [categoriaActiva, setCategoriaActiva] = useState("todas");

  const conteosPorCategoria = useMemo(() => {
    const mapa = {
      todas: TERMINOS_DND.length,
      esenciales: TERMINOS_DND.filter((item) => item.esencial).length,
    };
    for (const cat of CATEGORIAS_TERMINOLOGIA) {
      if (cat.id !== "todas" && cat.id !== "esenciales") {
        mapa[cat.id] = TERMINOS_DND.filter((item) => item.categoria === cat.id).length;
      }
    }
    return mapa;
  }, []);

  const terminosFiltrados = useMemo(() => {
    const consulta = normalizarTexto(busqueda.trim());

    return TERMINOS_DND.filter((item) => {
      if (categoriaActiva === "esenciales" && !item.esencial) return false;
      if (
        categoriaActiva !== "todas" &&
        categoriaActiva !== "esenciales" &&
        item.categoria !== categoriaActiva
      ) {
        return false;
      }
      if (!consulta) return true;

      const bloque = normalizarTexto(
        `${item.termino} ${item.siglas} ${item.resumen} ${item.descripcionDetallada} ${item.ejemplo} ${
          ETIQUETAS_CATEGORIA[item.categoria] || ""
        }`
      );
      return bloque.includes(consulta);
    });
  }, [busqueda, categoriaActiva]);

  return (
    <section className="tablon-campanias terminologia-panel" aria-label="Glosario de Terminologia D&D">
      <span className="esquina-tablero esquina-si" aria-hidden="true" />
      <span className="esquina-tablero esquina-sd" aria-hidden="true" />
      <span className="esquina-tablero esquina-ii" aria-hidden="true" />
      <span className="esquina-tablero esquina-id" aria-hidden="true" />

      <header className="tablon-encabezado terminologia-encabezado">
        <div>
          <h2>TERMINOLOGIA DEL GREMIO</h2>
          <p>
            Guia de consulta rapida para cualquier jugador o Director de Juego: conceptos de mesa,
            dados, combate, magia, hoja de personaje, aventura, jerga y abreviaturas.
          </p>
        </div>

        <div className="terminologia-encabezado-acciones">
          <span className="contador-misiones">
            {terminosFiltrados.length} de {TERMINOS_DND.length} terminos
          </span>
          {typeof onVolverLobby === "function" && (
            <button type="button" className="boton-secundario" onClick={onVolverLobby}>
              Volver al tablon
            </button>
          )}
        </div>
      </header>

      <div className="terminologia-controles">
        <div className="terminologia-buscador">
          <label className="sr-only" htmlFor="buscador-terminologia">
            Buscar termino en el glosario
          </label>
          <input
            id="buscador-terminologia"
            type="search"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar por termino, sigla o palabra clave (ej. CD, salvacion, critico, AoE)..."
          />
          {busqueda && (
            <button
              type="button"
              className="boton-secundario"
              onClick={() => setBusqueda("")}
            >
              Limpiar
            </button>
          )}
        </div>

        <div className="terminologia-categorias" role="tablist" aria-label="Categorias del glosario">
          {CATEGORIAS_TERMINOLOGIA.map((cat) => (
            <button
              key={cat.id}
              type="button"
              role="tab"
              aria-selected={categoriaActiva === cat.id}
              className={`terminologia-tab ${categoriaActiva === cat.id ? "activo" : ""}`}
              onClick={() => setCategoriaActiva(cat.id)}
            >
              <span>{cat.etiqueta}</span>
              <small>{conteosPorCategoria[cat.id] ?? 0}</small>
            </button>
          ))}
        </div>
      </div>

      <div className="terminologia-rejilla">
        {terminosFiltrados.length === 0 ? (
          <article className="pergamino-card terminologia-vacio">
            <h3>No se encontraron terminos</h3>
            <p>
              No hay coincidencias para "{busqueda}" en la categoria seleccionada. Prueba con otra
              palabra clave o restablece los filtros.
            </p>
            <button
              type="button"
              className="boton-dorado"
              onClick={() => {
                setBusqueda("");
                setCategoriaActiva("todas");
              }}
            >
              Mostrar todos los terminos
            </button>
          </article>
        ) : (
          terminosFiltrados.map((item) => (
            <article className="pergamino-card terminologia-card" key={item.id}>
              <span className="tachuela" aria-hidden="true" />

              <header className="terminologia-card-cabecera">
                <div>
                  <h3>{item.termino}</h3>
                  {item.siglas && <p className="terminologia-siglas">{item.siglas}</p>}
                </div>
                <div className="terminologia-etiquetas">
                  {item.esencial && <span className="etiqueta-esencial">Esencial</span>}
                  <span className="etiqueta-categoria">
                    {ETIQUETAS_CATEGORIA[item.categoria] || item.categoria}
                  </span>
                </div>
              </header>

              <p className="terminologia-resumen">{item.resumen}</p>
              <p className="terminologia-detalle">{item.descripcionDetallada}</p>

              {item.ejemplo && (
                <div className="terminologia-ejemplo">
                  <strong>Ejemplo en mesa:</strong> {item.ejemplo}
                </div>
              )}
            </article>
          ))
        )}
      </div>
    </section>
  );
}
