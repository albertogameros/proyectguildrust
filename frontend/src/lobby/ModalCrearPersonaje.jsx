import { useState } from "react";
import { createPortal } from "react-dom";
import CapaDados3D from "../componentes/CapaDados3D";
import ImagenProyecto, { guardarImagenProyecto } from "../componentes/ImagenProyecto";
import RecortadorRetrato from "../componentes/RecortadorRetrato";
import {
  ALINEAMIENTOS,
  ATRIBUTOS,
  CLASES_5E,
  RAZAS_5E,
  RETRATOS_SISTEMA,
  SUBCLASES_5E,
  TRASFONDOS,
  calcularModificador,
} from "./datosDnd5e";
import "./modalCrearPersonaje.scss";

const SERIE_ESTANDAR = [15, 14, 13, 12, 10, 8];
const COSTO_PUNTOS = { 8: 0, 9: 1, 10: 2, 11: 3, 12: 4, 13: 5, 14: 7, 15: 9 };

function generarSvgRetrato(retrato) {
  let figura = `<polygon points="32,14 48,22 44,44 32,52 20,44 16,22" fill="none" stroke="${retrato.acento}" stroke-width="2.5"/><circle cx="32" cy="31" r="6" fill="${retrato.acento}"/>`;
  if (retrato.simbolo === "espada") {
    figura = `<line x1="32" y1="14" x2="32" y2="48" stroke="${retrato.acento}" stroke-width="3"/><line x1="22" y1="38" x2="42" y2="38" stroke="${retrato.acento}" stroke-width="3"/><circle cx="32" cy="50" r="3" fill="${retrato.acento}"/>`;
  } else if (retrato.simbolo === "arcano") {
    figura = `<polygon points="32,14 48,44 16,44" fill="none" stroke="${retrato.acento}" stroke-width="2.4"/><circle cx="32" cy="33" r="6" fill="none" stroke="${retrato.acento}" stroke-width="2"/>`;
  } else if (retrato.simbolo === "daga") {
    figura = `<path d="M22 46 L42 18 L44 26 L26 48 Z" fill="none" stroke="${retrato.acento}" stroke-width="2.2"/><circle cx="32" cy="32" r="14" fill="none" stroke="${retrato.acento}" stroke-width="1.6"/>`;
  } else if (retrato.simbolo === "sol") {
    figura = `<circle cx="32" cy="32" r="11" fill="none" stroke="${retrato.acento}" stroke-width="2.4"/><line x1="32" y1="12" x2="32" y2="52" stroke="${retrato.acento}" stroke-width="2"/><line x1="12" y1="32" x2="52" y2="32" stroke="${retrato.acento}" stroke-width="2"/>`;
  } else if (retrato.simbolo === "hacha") {
    figura = `<line x1="32" y1="14" x2="32" y2="50" stroke="${retrato.acento}" stroke-width="3"/><path d="M20 20 Q32 28 44 20 Q40 34 32 32 Q24 34 20 20 Z" fill="${retrato.acento}"/>`;
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="10" fill="${retrato.fondo}"/><circle cx="32" cy="32" r="24" fill="none" stroke="${retrato.acento}" stroke-opacity="0.45" stroke-width="2"/>${figura}</svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

function tirar4d6() {
  const dados = Array.from({ length: 4 }, () => Math.floor(Math.random() * 6) + 1);
  let indiceMenor = 0;
  for (let i = 1; i < dados.length; i += 1) {
    if (dados[i] < dados[indiceMenor]) indiceMenor = i;
  }
  const total = dados.reduce((acc, val, idx) => (idx === indiceMenor ? acc : acc + val), 0);
  return { id: `tirada-${Date.now()}-${Math.random()}`, dados, indiceMenor, total };
}

export default function ModalCrearPersonaje({
  personajeInicial = null,
  campanias = [],
  onGuardar,
  onCerrar,
}) {
  const retratoDefecto = generarSvgRetrato(RETRATOS_SISTEMA[0]);

  const [mostrarRetratos, setMostrarRetratos] = useState(false);
  const [retratoId, setRetratoId] = useState(personajeInicial?.retratoId || "aventurero");
  const [imagenUrl, setImagenUrl] = useState(personajeInicial?.imagenUrl || retratoDefecto);
  const [nombreArchivo, setNombreArchivo] = useState("Ningun archivo seleccionado");

  const [nombre, setNombre] = useState(personajeInicial?.nombre || "");
  const [nivel, setNivel] = useState(Number(personajeInicial?.nivel) || 1);
  const [alineamiento, setAlineamiento] = useState(
    personajeInicial?.alineamiento || "Neutral Bueno"
  );
  const [raza, setRaza] = useState(personajeInicial?.raza || "Humano");
  const [clase, setClase] = useState(personajeInicial?.clase || "Guerrero");
  const [subclase, setSubclase] = useState(
    personajeInicial?.subclase || (SUBCLASES_5E[personajeInicial?.clase || "Guerrero"]?.[0] ?? "")
  );
  const [trasfondoTipo, setTrasfondoTipo] = useState(
    personajeInicial?.trasfondoTipo || personajeInicial?.trasfondo || "Heroe del Pueblo"
  );
  const [historia, setHistoria] = useState(
    personajeInicial?.historiaCompleta || personajeInicial?.historia || ""
  );
  const [personajeHistoria, setPersonajeHistoria] = useState(
    Boolean(personajeInicial?.personajeHistoria)
  );
  const [campaniasDedicadas, setCampaniasDedicadas] = useState(
    Array.isArray(personajeInicial?.campaniasDedicadas)
      ? personajeInicial.campaniasDedicadas
      : []
  );

  function alternarCampaniaDedicada(nombreCampania) {
    setCampaniasDedicadas((prev) =>
      prev.includes(nombreCampania)
        ? prev.filter((c) => c !== nombreCampania)
        : [...prev, nombreCampania]
    );
  }

  const [modoAtributos, setModoAtributos] = useState("manual");
  const [atributosManual, setAtributosManual] = useState({
    fuerza: Number(personajeInicial?.fuerza) || 15,
    destreza: Number(personajeInicial?.destreza) || 14,
    constitucion: Number(personajeInicial?.constitucion) || 13,
    inteligencia: Number(personajeInicial?.inteligencia) || 12,
    sabiduria: Number(personajeInicial?.sabiduria) || 10,
    carisma: Number(personajeInicial?.carisma) || 8,
  });

  // Serie estandar
  const [asignadosEstandar, setAsignadosEstandar] = useState({});
  // Compra de puntos (8-15)
  const [atributosCompra, setAtributosCompra] = useState({
    fuerza: 8,
    destreza: 8,
    constitucion: 8,
    inteligencia: 8,
    sabiduria: 8,
    carisma: 8,
  });
  // Juego de dados (4d6)
  const [tiradas4d6, setTiradas4d6] = useState([]);
  const [asignadosDados, setAsignadosDados] = useState({});
  const [animacionTirada, setAnimacionTirada] = useState(null);

  const infoRaza = RAZAS_5E[raza] || RAZAS_5E.Humano;
  const infoClase = CLASES_5E[clase] || CLASES_5E.Guerrero;

  const puntosUsados = Object.values(atributosCompra).reduce(
    (acc, val) => acc + (COSTO_PUNTOS[val] ?? 0),
    0
  );
  const puntosRestantes = 27 - puntosUsados;

  function obtenerBase(clave) {
    if (modoAtributos === "manual") return Number(atributosManual[clave]) || 10;
    if (modoAtributos === "compra") return atributosCompra[clave];
    if (modoAtributos === "estandar") {
      const idx = asignadosEstandar[clave];
      return idx !== undefined ? SERIE_ESTANDAR[idx] : 10;
    }
    const idxDado = asignadosDados[clave];
    return idxDado !== undefined && tiradas4d6[idxDado] ? tiradas4d6[idxDado].total : 10;
  }

  function manejarSubidaArchivo(evento) {
    const archivo = evento.target.files?.[0];
    if (!archivo) return;
    if (archivo.size > 3 * 1024 * 1024) {
      return;
    }
    setNombreArchivo(archivo.name);
    setRetratoId("personalizado");
    const lector = new FileReader();
    lector.onload = async () => {
      if (typeof lector.result === "string") {
        try {
          setImagenUrl(await guardarImagenProyecto(lector.result));
        } catch (error) {
          window.alert(`No se pudo guardar la imagen: ${error.message}`);
        }
      }
    };
    lector.readAsDataURL(archivo);
  }

  function ajustarCompra(clave, delta) {
    setAtributosCompra((anterior) => {
      const actual = anterior[clave];
      const siguiente = actual + delta;
      if (siguiente < 8 || siguiente > 15) return anterior;
      const costoDelta = COSTO_PUNTOS[siguiente] - COSTO_PUNTOS[actual];
      if (puntosRestantes - costoDelta < 0) return anterior;
      return { ...anterior, [clave]: siguiente };
    });
  }

  function costoSiguientePunto(valor) {
    if (valor >= 15) return "Max";
    return `${COSTO_PUNTOS[valor + 1] - COSTO_PUNTOS[valor]} pt`;
  }

  function soltarFicha(evento, claveAtributo, tipo) {
    evento.preventDefault();
    const indice = Number(evento.dataTransfer.getData("text/plain"));
    if (Number.isNaN(indice)) return;

    if (tipo === "estandar") {
      setAsignadosEstandar((anterior) => {
        const copia = { ...anterior };
        for (const k of Object.keys(copia)) {
          if (copia[k] === indice) delete copia[k];
        }
        copia[claveAtributo] = indice;
        return copia;
      });
    } else {
      setAsignadosDados((anterior) => {
        const copia = { ...anterior };
        for (const k of Object.keys(copia)) {
          if (copia[k] === indice) delete copia[k];
        }
        copia[claveAtributo] = indice;
        return copia;
      });
    }
  }

  function manejarEnvio(evento) {
    evento.preventDefault();
    const atributosFinales = {};
    for (const atr of ATRIBUTOS) {
      const base = obtenerBase(atr.clave);
      const bono = infoRaza.bonos[atr.clave] || 0;
      atributosFinales[atr.clave] = base + bono;
    }

    onGuardar({
      nombre: nombre.trim() || "Aventurero sin nombre",
      nivel: String(nivel),
      alineamiento,
      raza,
      clase,
      subclase,
      trasfondoTipo,
      trasfondo: trasfondoTipo,
      historia: historia.trim(),
      historiaCompleta: historia.trim(),
      personajeHistoria,
      campaniasDedicadas: personajeHistoria ? campaniasDedicadas : [],
      retratoId,
      imagenUrl,
      ...atributosFinales,
    });
  }

  const indicesUsadosEstandar = new Set(Object.values(asignadosEstandar));
  const indicesUsadosDados = new Set(Object.values(asignadosDados));

  return createPortal(
    <div className="modal-fondo">
      <article
        className="modal-personaje-dnd"
        onClick={(evento) => evento.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Creacion de personaje jugable D&D 5e"
      >
        <header className="dnd-cabecera">
          <h3>CREACION DE PERSONAJE JUGABLE (D&amp;D 5E)</h3>
          <button type="button" className="dnd-cerrar" onClick={onCerrar} aria-label="Cerrar">
            &times;
          </button>
        </header>

        <form className="dnd-formulario" onSubmit={manejarEnvio}>
          {/* Selector de retrato */}
          <div className="dnd-retrato-zona">
            <button
              type="button"
              className="dnd-retrato-actual"
              onClick={() => setMostrarRetratos((v) => !v)}
            >
              <ImagenProyecto src={imagenUrl} alt="Retrato seleccionado" />
              <span>Elegir retrato {mostrarRetratos ? "▴" : "▾"}</span>
            </button>

            {mostrarRetratos && (
              <div className="dnd-panel-retratos">
                <p className="dnd-subetiqueta">Retratos del sistema</p>
                <div className="dnd-retratos-lista">
                  {RETRATOS_SISTEMA.map((r) => {
                    const svgUrl = generarSvgRetrato(r);
                    return (
                      <button
                        type="button"
                        key={r.id}
                        className={`dnd-retrato-opcion ${retratoId === r.id ? "seleccionado" : ""}`}
                        onClick={() => {
                          setRetratoId(r.id);
                          setImagenUrl(svgUrl);
                        }}
                      >
                        <img src={svgUrl} alt={r.etiqueta} />
                        <span>{r.etiqueta}</span>
                      </button>
                    );
                  })}
                </div>

                <p className="dnd-subetiqueta">
                  O sube y recorta una imagen personalizada (JPG, PNG, WEBP)
                </p>
                <RecortadorRetrato
                  imagenActual={imagenUrl}
                  onRecorteListo={(urlRecortada) => {
                    setRetratoId("personalizado");
                    setImagenUrl(urlRecortada);
                  }}
                />
              </div>
            )}
          </div>

          {/* Datos basicos */}
          <div className="dnd-fila-3">
            <div className="dnd-campo dnd-campo-ancho">
              <label htmlFor="pj-nombre">Nombre del personaje</label>
              <input
                id="pj-nombre"
                type="text"
                placeholder="Ej. Thorin Escudo de Roble"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                required
              />
            </div>

            <div className="dnd-campo">
              <label htmlFor="pj-nivel">Nivel (1-20)</label>
              <input
                id="pj-nivel"
                type="number"
                min={1}
                max={20}
                value={nivel}
                onChange={(e) => setNivel(Math.max(1, Math.min(20, Number(e.target.value) || 1)))}
                required
              />
            </div>

            <div className="dnd-campo">
              <label htmlFor="pj-alineamiento">Alineamiento</label>
              <select
                id="pj-alineamiento"
                value={alineamiento}
                onChange={(e) => setAlineamiento(e.target.value)}
              >
                {ALINEAMIENTOS.map((a) => (
                  <option key={a} value={a}>{a}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="dnd-fila-3-iguales">
            <div className="dnd-campo">
              <label htmlFor="pj-raza">Raza</label>
              <select id="pj-raza" value={raza} onChange={(e) => setRaza(e.target.value)}>
                {Object.keys(RAZAS_5E).map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </div>

            <div className="dnd-campo">
              <label htmlFor="pj-clase">Clase</label>
              <select
                id="pj-clase"
                value={clase}
                onChange={(e) => {
                  const nuevaClase = e.target.value;
                  setClase(nuevaClase);
                  setSubclase(SUBCLASES_5E[nuevaClase]?.[0] || "");
                }}
              >
                {Object.keys(CLASES_5E).map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div className="dnd-campo">
              <label htmlFor="pj-subclase">Subclase</label>
              <select
                id="pj-subclase"
                value={subclase}
                onChange={(e) => setSubclase(e.target.value)}
              >
                {(SUBCLASES_5E[clase] || ["Sin subclase"]).map((sub) => (
                  <option key={sub} value={sub}>{sub}</option>
                ))}
              </select>
            </div>

            <div className="dnd-campo">
              <label htmlFor="pj-trasfondo-tipo">Trasfondo</label>
              <select
                id="pj-trasfondo-tipo"
                value={trasfondoTipo}
                onChange={(e) => setTrasfondoTipo(e.target.value)}
              >
                {TRASFONDOS.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Rasgos raciales y reglas de clase */}
          <div className="dnd-reglas-resumen">
            <p>
              <strong>Rasgos raciales:</strong> {infoRaza.resumen}
            </p>
            <p>
              <strong>Reglas de clase:</strong> {infoClase}
            </p>
          </div>

          {/* Personaje de historia y campanias dedicadas */}
          <div className={`dnd-bloque-historia ${personajeHistoria ? "activo" : ""}`}>
            <label className="dnd-check-historia">
              <input
                type="checkbox"
                checked={personajeHistoria}
                onChange={(e) => setPersonajeHistoria(e.target.checked)}
              />
              <span>
                <strong>Personaje de historia</strong>
                <small>
                  Marca este personaje como personaje de historia (se mostrara con marco azul
                  celeste en la seccion de campanias dedicadas).
                </small>
              </span>
            </label>

            {personajeHistoria && (
              <div className="dnd-campanias-dedicadas">
                <span className="dnd-campanias-etiqueta">Campanias dedicadas</span>
                {campanias.length === 0 ? (
                  <p className="dnd-campanias-vacio">
                    No hay campanias creadas todavia. Puedes asignarlas mas adelante editando este
                    personaje.
                  </p>
                ) : (
                  <div className="dnd-campanias-chips">
                    {campanias.map((camp) => {
                      const seleccionada = campaniasDedicadas.includes(camp.nombre);
                      return (
                        <button
                          type="button"
                          key={camp.id || camp.nombre}
                          className={`dnd-campania-chip ${seleccionada ? "activa" : ""}`}
                          onClick={() => alternarCampaniaDedicada(camp.nombre)}
                        >
                          {camp.nombre}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Atributos base (3-20) y bonificadores raciales */}
          <div className="dnd-atributos-cabecera">
            <strong>Atributos base (3–20) y bonificadores raciales</strong>
            <div className="dnd-tabs-modo">
              {[
                ["manual", "Manual"],
                ["estandar", "Serie estandar"],
                ["compra", "Compra de puntos"],
                ["dados", "Juego de dados (4d6)"],
              ].map(([id, etiqueta]) => (
                <button
                  type="button"
                  key={id}
                  className={modoAtributos === id ? "activo" : ""}
                  onClick={() => setModoAtributos(id)}
                >
                  {etiqueta}
                </button>
              ))}
            </div>
          </div>

          {/* Panel de instrucciones / controles del modo activo */}
          <div className="dnd-panel-modo">
            {modoAtributos === "manual" && (
              <p className="dnd-modo-texto">
                Ingresa libremente tus valores base (3–20) en cada atributo.
              </p>
            )}

            {modoAtributos === "estandar" && (
              <div className="dnd-modo-fila">
                <div className="dnd-fichas-grupo">
                  <span>
                    <strong>Serie estandar:</strong> arrastra cada valor hacia un atributo:
                  </span>
                  {SERIE_ESTANDAR.map((val, idx) => (
                    <span
                      key={idx}
                      draggable={!indicesUsadosEstandar.has(idx)}
                      onDragStart={(e) => e.dataTransfer.setData("text/plain", String(idx))}
                      className={`dnd-ficha-valor ${
                        indicesUsadosEstandar.has(idx) ? "usada" : ""
                      }`}
                    >
                      {val}
                    </span>
                  ))}
                </div>
                <button
                  type="button"
                  className="dnd-btn-secundario"
                  onClick={() => setAsignadosEstandar({})}
                >
                  RESTABLECER
                </button>
              </div>
            )}

            {modoAtributos === "compra" && (
              <div className="dnd-modo-fila">
                <div className="dnd-fichas-grupo">
                  <span>
                    <strong>Compra de puntos (8–15):</strong> Puntos restantes:
                  </span>
                  <span className="dnd-badge-puntos">{puntosRestantes}</span>
                  <span>/ 27</span>
                </div>
                <button
                  type="button"
                  className="dnd-btn-secundario"
                  onClick={() =>
                    setAtributosCompra({
                      fuerza: 8,
                      destreza: 8,
                      constitucion: 8,
                      inteligencia: 8,
                      sabiduria: 8,
                      carisma: 8,
                    })
                  }
                >
                  REINICIAR A 8
                </button>
              </div>
            )}

            {modoAtributos === "dados" && (
              <div className="dnd-modo-dados">
                <p className="dnd-modo-texto">
                  <strong>4d6 (descarta el menor):</strong> Tiradas: {tiradas4d6.length} / 6{" "}
                  {tiradas4d6.length === 6 &&
                    "Tiradas listas! Arrastra cada resultado hacia un atributo."}
                </p>
                <div className="dnd-dados-botones">
                  <button
                    type="button"
                    className="dnd-btn-secundario"
                    disabled={tiradas4d6.length >= 6 || Boolean(animacionTirada)}
                    onClick={() => {
                      const tirada = tirar4d6();
                      setAnimacionTirada(tirada);
                    }}
                  >
                    {animacionTirada ? "LANZANDO..." : "LANZAR 4D6"}
                  </button>
                  <button
                    type="button"
                    className="dnd-btn-borde"
                    disabled={tiradas4d6.length >= 6}
                    onClick={() =>
                      setTiradas4d6((prev) => [
                        ...prev,
                        ...Array.from({ length: 6 - prev.length }, () => tirar4d6()),
                      ])
                    }
                  >
                    LANZAR TODOS
                  </button>
                  <button
                    type="button"
                    className="dnd-btn-rojo"
                    onClick={() => {
                      setTiradas4d6([]);
                      setAsignadosDados({});
                    }}
                  >
                    Reiniciar
                  </button>
                </div>

                {tiradas4d6.length > 0 && (
                  <div className="dnd-tiradas-rejilla">
                    {tiradas4d6.map((t) => (
                      <div className="dnd-tirada-item" key={t.id}>
                        <div className="dnd-dados-grupo">
                          {t.dados.map((d, i) => (
                            <span
                              key={i}
                              className={i === t.indiceMenor ? "dado descartado" : "dado"}
                            >
                              {d}
                            </span>
                          ))}
                        </div>
                        <strong>{t.total}</strong>
                      </div>
                    ))}
                  </div>
                )}

                {tiradas4d6.length > 0 && (
                  <div className="dnd-fichas-grupo">
                    <span>Valores disponibles (arrastra a un atributo):</span>
                    {tiradas4d6.map((t, idx) => (
                      <span
                        key={t.id}
                        draggable={!indicesUsadosDados.has(idx)}
                        onDragStart={(e) => e.dataTransfer.setData("text/plain", String(idx))}
                        className={`dnd-ficha-valor ${
                          indicesUsadosDados.has(idx) ? "usada" : ""
                        }`}
                      >
                        {t.total}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* 6 tarjetas de atributos */}
          <div className="dnd-atributos-rejilla">
            {ATRIBUTOS.map((atr) => {
              const base = obtenerBase(atr.clave);
              const bono = infoRaza.bonos[atr.clave] || 0;
              const total = base + bono;
              const mod = calcularModificador(total);

              return (
                <div
                  className="dnd-atributo-card"
                  key={atr.clave}
                  onDragOver={(e) => {
                    if (modoAtributos === "estandar" || modoAtributos === "dados") {
                      e.preventDefault();
                    }
                  }}
                  onDrop={(e) => {
                    if (modoAtributos === "estandar" || modoAtributos === "dados") {
                      soltarFicha(e, atr.clave, modoAtributos);
                    }
                  }}
                >
                  <span className="dnd-atr-sigla">{atr.sigla}</span>

                  {modoAtributos === "manual" && (
                    <input
                      type="number"
                      min={3}
                      max={20}
                      className="dnd-atr-input"
                      value={atributosManual[atr.clave]}
                      onChange={(e) =>
                        setAtributosManual((prev) => ({
                          ...prev,
                          [atr.clave]: Math.max(3, Math.min(20, Number(e.target.value) || 3)),
                        }))
                      }
                    />
                  )}

                  {modoAtributos === "compra" && (
                    <>
                      <div className="dnd-compra-controles">
                        <button type="button" onClick={() => ajustarCompra(atr.clave, -1)}>
                          -
                        </button>
                        <strong>{atributosCompra[atr.clave]}</strong>
                        <button type="button" onClick={() => ajustarCompra(atr.clave, 1)}>
                          +
                        </button>
                      </div>
                      <small className="dnd-sig-pt">
                        Sig: {costoSiguientePunto(atributosCompra[atr.clave])}
                      </small>
                    </>
                  )}

                  {(modoAtributos === "estandar" || modoAtributos === "dados") && (
                    <div className="dnd-zona-arrastre">
                      {(modoAtributos === "estandar"
                        ? asignadosEstandar[atr.clave] !== undefined
                        : asignadosDados[atr.clave] !== undefined)
                        ? base
                        : "Arrastra"}
                    </div>
                  )}

                  <span className="dnd-atr-total">
                    {bono > 0 ? `+${bono} · ` : ""}
                    <strong>{total}</strong> ({mod})
                  </span>
                </div>
              );
            })}
          </div>

          {/* Historia */}
          <div className="dnd-campo">
            <label htmlFor="pj-historia">Historia</label>
            <textarea
              id="pj-historia"
              rows={3}
              placeholder="Origen, motivaciones o hazanas del personaje..."
              value={historia}
              onChange={(e) => setHistoria(e.target.value)}
            />
          </div>

          <button type="submit" className="dnd-btn-forjar">
            FORJAR PERSONAJE Y ABRIR HOJA DE PERSONAJE
          </button>
        </form>
      </article>

      {animacionTirada && (
        <CapaDados3D
          tipoDado="D6"
          resultados={animacionTirada.dados}
          indiceDescartado={animacionTirada.indiceMenor}
          onTerminar={() => {
            setTiradas4d6((prev) => [...prev, animacionTirada]);
            setAnimacionTirada(null);
          }}
        />
      )}
    </div>,
    document.body
  );
}
