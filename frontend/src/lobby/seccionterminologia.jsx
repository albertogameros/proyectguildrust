import { useMemo, useState } from "react";
import { CATEGORIAS_TERMINOLOGIA, TERMINOS_DND } from "../../../src/CatalogosData/terminologiadnd";
import { DETALLES_CLASES_5E, RAZAS_LISTA } from "../../../src/CatalogosData/datosDnd5e";
import { EDICIONES_BASE, TRASFONDOS_CATALOGO } from "../../../src/CatalogosData/CatalogoTrasfondos";
import "./seccionTerminologia.scss";

function normalizarTexto(texto) {
  return String(texto || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

const ETIQUETAS_CATEGORIA = Object.fromEntries(
  CATEGORIAS_TERMINOLOGIA.map((cat) => [cat.id, cat.etiqueta]),
);

const PESTANAS_PRINCIPALES = [
  { id: "terminologia", etiqueta: "Terminologia" },
  { id: "razas", etiqueta: "Razas" },
  { id: "clases", etiqueta: "Clases" },
  { id: "subrazas", etiqueta: "Sub-razas" },
  { id: "subclases", etiqueta: "Sub-Clases" },
  { id: "trasfondos", etiqueta: "Trasfondos" },
];

function EmblemaClase({ nombre }) {
  const inicial = String(nombre || "?").slice(0, 2).toUpperCase();
  return (
    <div className="bestiario-emblema-clase" aria-hidden="true">
      <span>{inicial}</span>
    </div>
  );
}

/**
 * Seccion principal de Terminologia y Guia de Referencia D&D.
 * Organizada en pestanas: Terminologia, Razas, Clases, Sub-razas, Sub-Clases y Trasfondos.
 */
export default function SeccionTerminologia({ onVolverLobby }) {
  const [pestanaActiva, setPestanaActiva] = useState("terminologia");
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

  const listaClases = useMemo(() => {
    return Object.values(DETALLES_CLASES_5E || {}).map((c) => ({
      id: normalizarTexto(c.nombre).replace(/\s+/g, "_"),
      nombre: c.nombre,
      descripcion:
        c.descripcion ||
        `Clase aventurera de D&D especializada en ${(c.atributo_principal || []).join(" / ") || "combate y exploracion"}.`,
      atributosModificados: [
        c.atributo_principal?.length ? `Principal: ${c.atributo_principal.join(", ")}` : "",
        c.salvaciones?.length ? `Salvaciones: ${c.salvaciones.join(", ")}` : "",
        c.dado_golpe ? `Dado de golpe: ${c.dado_golpe}` : "",
      ]
        .filter(Boolean)
        .join(" · "),
      rasgos: c.rasgos_clave || [],
      ediciones: c.ediciones || EDICIONES_BASE,
      subclases: c.subclases || [],
    }));
  }, []);

  const listaSubrazas = useMemo(() => {
    const resultado = [];
    for (const raza of RAZAS_LISTA) {
      for (const sr of raza.subrazas || []) {
        const match = String(sr).match(/^([^(]+?)(?:\s*\((.+)\))?$/);
        const nombreSub = match ? match[1].trim() : sr;
        const detalleSub = match && match[2] ? match[2].trim() : "";
        resultado.push({
          id: `${raza.id}-${normalizarTexto(nombreSub).replace(/\s+/g, "_")}`,
          nombre: nombreSub,
          razaPadre: raza.nombre,
          icono: raza.icono,
          descripcion:
            detalleSub ||
            `Variante cultural o linaje directo de la raza ${raza.nombre}, conservando sus rasgos base.`,
          atributosModificados: detalleSub
            ? `${raza.resumenAtributos} · ${detalleSub}`
            : raza.resumenAtributos,
          ediciones: raza.ediciones || EDICIONES_BASE,
        });
      }
    }
    return resultado;
  }, []);

  const listaSubclases = useMemo(() => {
    const resultado = [];
    for (const clase of listaClases) {
      for (const sc of clase.subclases || []) {
        const nombreSc = typeof sc === "string" ? sc : sc.nombre;
        const descSc =
          typeof sc === "object" && sc.descripcion
            ? sc.descripcion
            : `Especializacion de ${clase.nombre} que potencia el estilo de juego y habilidades de la clase.`;
        resultado.push({
          id: `${clase.id}-${normalizarTexto(nombreSc).replace(/\s+/g, "_")}`,
          nombre: nombreSc,
          clasePadre: clase.nombre,
          descripcion: descSc,
          atributosModificados: clase.atributosModificados,
          ediciones: (typeof sc === "object" && sc.ediciones) || clase.ediciones || EDICIONES_BASE,
        });
      }
    }
    return resultado;
  }, [listaClases]);

  const consultaNormalizada = normalizarTexto(busqueda.trim());

  const terminosFiltrados = useMemo(() => {
    return TERMINOS_DND.filter((item) => {
      if (categoriaActiva === "esenciales" && !item.esencial) return false;
      if (
        categoriaActiva !== "todas" &&
        categoriaActiva !== "esenciales" &&
        item.categoria !== categoriaActiva
      ) {
        return false;
      }
      if (!consultaNormalizada) return true;
      const bloque = normalizarTexto(
        `${item.termino} ${item.siglas} ${item.resumen} ${item.descripcionDetallada} ${item.ejemplo} ${
          ETIQUETAS_CATEGORIA[item.categoria] || ""
        }`,
      );
      return bloque.includes(consultaNormalizada);
    });
  }, [consultaNormalizada, categoriaActiva]);

  const razasFiltradas = useMemo(() => {
    if (!consultaNormalizada) return RAZAS_LISTA;
    return RAZAS_LISTA.filter((r) =>
      normalizarTexto(
        `${r.nombre} ${r.descripcion} ${r.resumenAtributos} ${(r.ediciones || []).join(" ")} ${(r.rasgosClave || []).join(" ")}`,
      ).includes(consultaNormalizada),
    );
  }, [consultaNormalizada]);

  const clasesFiltradas = useMemo(() => {
    if (!consultaNormalizada) return listaClases;
    return listaClases.filter((c) =>
      normalizarTexto(`${c.nombre} ${c.descripcion} ${c.atributosModificados} ${c.rasgos.join(" ")}`).includes(
        consultaNormalizada,
      ),
    );
  }, [consultaNormalizada, listaClases]);

  const subrazasFiltradas = useMemo(() => {
    if (!consultaNormalizada) return listaSubrazas;
    return listaSubrazas.filter((sr) =>
      normalizarTexto(`${sr.nombre} ${sr.razaPadre} ${sr.descripcion} ${sr.atributosModificados}`).includes(
        consultaNormalizada,
      ),
    );
  }, [consultaNormalizada, listaSubrazas]);

  const subclasesFiltradas = useMemo(() => {
    if (!consultaNormalizada) return listaSubclases;
    return listaSubclases.filter((sc) =>
      normalizarTexto(`${sc.nombre} ${sc.clasePadre} ${sc.descripcion} ${sc.atributosModificados}`).includes(
        consultaNormalizada,
      ),
    );
  }, [consultaNormalizada, listaSubclases]);

  const trasfondosFiltrados = useMemo(() => {
    if (!consultaNormalizada) return TRASFONDOS_CATALOGO;
    return TRASFONDOS_CATALOGO.filter((t) =>
      normalizarTexto(
        `${t.nombre} ${t.descripcion} ${t.atributosModificados} ${t.habilidades.join(" ")} ${t.rasgo}`,
      ).includes(consultaNormalizada),
    );
  }, [consultaNormalizada]);

  const conteoActual = {
    terminologia: `${terminosFiltrados.length} de ${TERMINOS_DND.length} terminos`,
    razas: `${razasFiltradas.length} de ${RAZAS_LISTA.length} razas`,
    clases: `${clasesFiltradas.length} de ${listaClases.length} clases`,
    subrazas: `${subrazasFiltradas.length} de ${listaSubrazas.length} sub-razas`,
    subclases: `${subclasesFiltradas.length} de ${listaSubclases.length} sub-clases`,
    trasfondos: `${trasfondosFiltrados.length} de ${TRASFONDOS_CATALOGO.length} trasfondos`,
  }[pestanaActiva];

  return (
    <section className="tablon-campanias terminologia-panel" aria-label="Terminología y Compendio D&D">
      <span className="esquina-tablero esquina-si" aria-hidden="true" />
      <span className="esquina-tablero esquina-sd" aria-hidden="true" />
      <span className="esquina-tablero esquina-ii" aria-hidden="true" />
      <span className="esquina-tablero esquina-id" aria-hidden="true" />

      <header className="tablon-encabezado terminologia-encabezado">
        <div>
          <h2>TERMINOLOGÍA Y COMPENDIO DEL GREMIO</h2>
          <p>
            Guia de consulta rapida para jugadores y DMs: glosario de reglas, razas, clases,
            sub-razas, sub-clases y trasfondos oficiales.
          </p>
        </div>

        <div className="terminologia-encabezado-acciones">
          <span className="contador-misiones">{conteoActual}</span>
          {typeof onVolverLobby === "function" && (
            <button type="button" className="boton-secundario" onClick={onVolverLobby}>
              Volver al tablon
            </button>
          )}
        </div>
      </header>

      {/* Barra de pestanas principales */}
      <nav className="terminologia-tabs-principales" role="tablist" aria-label="Secciones del compendio">
        {PESTANAS_PRINCIPALES.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={pestanaActiva === tab.id}
            className={`terminologia-tab-principal ${pestanaActiva === tab.id ? "activo" : ""}`}
            onClick={() => setPestanaActiva(tab.id)}
          >
            {tab.etiqueta}
          </button>
        ))}
      </nav>

      {/* Buscador compartido */}
      <div className="terminologia-controles">
        <div className="terminologia-buscador">
          <label className="sr-only" htmlFor="buscador-terminologia">
            Buscar en el compendio
          </label>
          <input
            id="buscador-terminologia"
            type="search"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder={`Buscar en ${
              PESTANAS_PRINCIPALES.find((t) => t.id === pestanaActiva)?.etiqueta || "el compendio"
            }...`}
          />
          {busqueda && (
            <button type="button" className="boton-secundario" onClick={() => setBusqueda("")}>
              Limpiar
            </button>
          )}
        </div>

        {pestanaActiva === "terminologia" && (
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
        )}
      </div>

      {/* PANEL 1: TERMINOLOGIA */}
      {pestanaActiva === "terminologia" && (
        <div className="terminologia-rejilla">
          {terminosFiltrados.length === 0 ? (
            <article className="pergamino-card terminologia-vacio">
              <h3>No se encontraron términos</h3>
              <p>No hay coincidencias para "{busqueda}" en la categoria seleccionada.</p>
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
                  <p className="terminologia-ejemplo">
                    <strong>Ejemplo:</strong> {item.ejemplo}
                  </p>
                )}
              </article>
            ))
          )}
        </div>
      )}

      {/* PANEL 2: RAZAS */}
      {pestanaActiva === "razas" && (
        <div className="terminologia-rejilla">
          {razasFiltradas.map((raza) => (
            <article className="pergamino-card terminologia-card bestiario-card" key={raza.id}>
              <span className="tachuela" aria-hidden="true" />
              <header className="bestiario-card-cabecera">
                <img src={raza.icono} alt={raza.nombre} className="bestiario-icono-raza" />
                <div>
                  <h3>{raza.nombre}</h3>
                  <small className="bestiario-submeta">
                    Tamano: {raza.tamano} · Vel: {raza.velocidadPies} pies
                  </small>
                </div>
              </header>
              <p className="terminologia-detalle">{raza.descripcion}</p>
              <p className="bestiario-dato">
                <strong>Modificadores:</strong> {raza.resumenAtributos}
              </p>
              <p className="bestiario-dato">
                <strong>Ediciones / Campañas:</strong> {(raza.ediciones || EDICIONES_BASE).join(" · ")}
              </p>
            </article>
          ))}
        </div>
      )}

      {/* PANEL 3: CLASES */}
      {pestanaActiva === "clases" && (
        <div className="terminologia-rejilla">
          {clasesFiltradas.map((clase) => (
            <article className="pergamino-card terminologia-card bestiario-card" key={clase.id}>
              <span className="tachuela" aria-hidden="true" />
              <header className="bestiario-card-cabecera">
                <EmblemaClase nombre={clase.nombre} />
                <div>
                  <h3>{clase.nombre}</h3>
                  <small className="bestiario-submeta">{clase.subclases.length} subclases</small>
                </div>
              </header>
              <p className="terminologia-detalle">{clase.descripcion}</p>
              <p className="bestiario-dato">
                <strong>Atributos que modifica / clave:</strong> {clase.atributosModificados}
              </p>
              <p className="bestiario-dato">
                <strong>Ediciones permitidas:</strong> {clase.ediciones.join(" · ")}
              </p>
            </article>
          ))}
        </div>
      )}

      {/* PANEL 4: SUB-RAZAS */}
      {pestanaActiva === "subrazas" && (
        <div className="terminologia-rejilla">
          {subrazasFiltradas.map((sr) => (
            <article className="pergamino-card terminologia-card bestiario-card" key={sr.id}>
              <span className="tachuela" aria-hidden="true" />
              <header className="bestiario-card-cabecera">
                <img src={sr.icono} alt={sr.nombre} className="bestiario-icono-raza" />
                <div>
                  <h3>{sr.nombre}</h3>
                  <small className="bestiario-submeta">Raza base: {sr.razaPadre}</small>
                </div>
              </header>
              <p className="terminologia-detalle">{sr.descripcion}</p>
              <p className="bestiario-dato">
                <strong>Atributos que modifica:</strong> {sr.atributosModificados}
              </p>
              <p className="bestiario-dato">
                <strong>Ediciones permitidas:</strong> {sr.ediciones.join(" · ")}
              </p>
            </article>
          ))}
        </div>
      )}

      {/* PANEL 5: SUB-CLASES */}
      {pestanaActiva === "subclases" && (
        <div className="terminologia-rejilla">
          {subclasesFiltradas.map((sc) => (
            <article className="pergamino-card terminologia-card bestiario-card" key={sc.id}>
              <span className="tachuela" aria-hidden="true" />
              <header className="bestiario-card-cabecera">
                <EmblemaClase nombre={sc.clasePadre} />
                <div>
                  <h3>{sc.nombre}</h3>
                  <small className="bestiario-submeta">Clase base: {sc.clasePadre}</small>
                </div>
              </header>
              <p className="terminologia-detalle">{sc.descripcion}</p>
              <p className="bestiario-dato">
                <strong>Atributos que modifica / clave:</strong> {sc.atributosModificados}
              </p>
              <p className="bestiario-dato">
                <strong>Ediciones permitidas:</strong> {sc.ediciones.join(" · ")}
              </p>
            </article>
          ))}
        </div>
      )}

      {/* PANEL 6: TRASFONDOS */}
      {pestanaActiva === "trasfondos" && (
        <div className="terminologia-rejilla">
          {trasfondosFiltrados.map((tr) => (
            <article className="pergamino-card terminologia-card bestiario-card" key={tr.id}>
              <span className="tachuela" aria-hidden="true" />
              <header className="terminologia-card-cabecera">
                <h3>{tr.nombre}</h3>
                <span className="etiqueta-categoria">Trasfondo</span>
              </header>
              <p className="terminologia-detalle">{tr.descripcion}</p>
              <p className="bestiario-dato">
                <strong>Atributos que modifica:</strong> {tr.atributosModificados}
              </p>
              <p className="bestiario-dato">
                <strong>Habilidades:</strong> {tr.habilidades.join(", ")}
              </p>
              <p className="bestiario-dato">
                <strong>Rasgo:</strong> {tr.rasgo}
              </p>
              <p className="bestiario-dato">
                <strong>Ediciones permitidas:</strong> {tr.ediciones.join(" · ")}
              </p>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
