import { useState } from "react";
import iconoFuerza from "../../../assets/img/Icons/attributes/strength.svg";
import iconoDestreza from "../../../assets/img/Icons/attributes/dexterity.svg";
import iconoConstitucion from "../../../assets/img/Icons/attributes/constitution.svg";
import iconoInteligencia from "../../../assets/img/Icons/attributes/intelligence.svg";
import iconoSabiduria from "../../../assets/img/Icons/attributes/wisdom.svg";
import iconoCarisma from "../../../assets/img/Icons/attributes/charisma.svg";
import {
  ALINEAMIENTOS,
  ATRIBUTOS,
  CLASES_5E,
  RAZAS_5E,
  TRASFONDOS,
  calcularProficienciasSinAcumular,
} from "./datosDnd5e";
import PanelHechizosDnd5e from "./PanelHechizosDnd5e";
import "./hojaPersonajeDnd5e.scss";

const ICONOS_ATRIBUTO = {
  fuerza: iconoFuerza,
  destreza: iconoDestreza,
  constitucion: iconoConstitucion,
  inteligencia: iconoInteligencia,
  sabiduria: iconoSabiduria,
  carisma: iconoCarisma,
};

const DADO_GOLPE_CLASE = {
  Guerrero: 10,
  Mago: 6,
  Picaro: 8,
  Clerigo: 8,
  Bardo: 8,
  Explorador: 10,
  Paladin: 10,
  Barbaro: 12,
  Druida: 8,
  Hechicero: 6,
  Brujo: 8,
  Monje: 8,
};

const SALVACIONES_CLASE = {
  Guerrero: ["fuerza", "constitucion"],
  Mago: ["inteligencia", "sabiduria"],
  Picaro: ["destreza", "inteligencia"],
  Clerigo: ["sabiduria", "carisma"],
  Bardo: ["destreza", "carisma"],
  Explorador: ["fuerza", "destreza"],
  Paladin: ["sabiduria", "carisma"],
  Barbaro: ["fuerza", "constitucion"],
  Druida: ["inteligencia", "sabiduria"],
  Hechicero: ["constitucion", "carisma"],
  Brujo: ["sabiduria", "carisma"],
  Monje: ["fuerza", "destreza"],
};

const APTITUD_MAGICA_CLASE = {
  Mago: { clave: "inteligencia", etiqueta: "Inteligencia (INT)" },
  Clerigo: { clave: "sabiduria", etiqueta: "Sabiduria (SAB)" },
  Druida: { clave: "sabiduria", etiqueta: "Sabiduria (SAB)" },
  Explorador: { clave: "sabiduria", etiqueta: "Sabiduria (SAB)" },
  Bardo: { clave: "carisma", etiqueta: "Carisma (CAR)" },
  Hechicero: { clave: "carisma", etiqueta: "Carisma (CAR)" },
  Brujo: { clave: "carisma", etiqueta: "Carisma (CAR)" },
  Paladin: { clave: "carisma", etiqueta: "Carisma (CAR)" },
};

const HABILIDADES_5E = [
  { id: "acrobacias", nombre: "Acrobacias", atr: "destreza", sigla: "DES" },
  { id: "arcanos", nombre: "Arcanos", atr: "inteligencia", sigla: "INT" },
  { id: "atletismo", nombre: "Atletismo", atr: "fuerza", sigla: "FUE" },
  { id: "engano", nombre: "Engano", atr: "carisma", sigla: "CAR" },
  { id: "historia", nombre: "Historia", atr: "inteligencia", sigla: "INT" },
  { id: "interpretacion", nombre: "Interpretacion", atr: "carisma", sigla: "CAR" },
  { id: "intimidacion", nombre: "Intimidacion", atr: "carisma", sigla: "CAR" },
  { id: "investigacion", nombre: "Investigacion", atr: "inteligencia", sigla: "INT" },
  { id: "juego_manos", nombre: "Juego de Manos", atr: "destreza", sigla: "DES" },
  { id: "medicina", nombre: "Medicina", atr: "sabiduria", sigla: "SAB" },
  { id: "naturaleza", nombre: "Naturaleza", atr: "inteligencia", sigla: "INT" },
  { id: "percepcion", nombre: "Percepcion", atr: "sabiduria", sigla: "SAB" },
  { id: "perspicacia", nombre: "Perspicacia", atr: "sabiduria", sigla: "SAB" },
  { id: "persuasion", nombre: "Persuasion", atr: "carisma", sigla: "CAR" },
  { id: "religion", nombre: "Religion", atr: "inteligencia", sigla: "INT" },
  { id: "sigilo", nombre: "Sigilo", atr: "destreza", sigla: "DES" },
  { id: "supervivencia", nombre: "Supervivencia", atr: "sabiduria", sigla: "SAB" },
  { id: "trato_animales", nombre: "Trato con Animales", atr: "sabiduria", sigla: "SAB" },
];

function modNum(valor) {
  return Math.floor((Number(valor || 10) - 10) / 2);
}

function fmtMod(num) {
  return num >= 0 ? `+${num}` : `${num}`;
}

export default function HojaPersonajeDnd5e({
  personaje,
  onActualizar,
  onEditarPersonaje,
  onCerrar,
}) {
  const claseActual = personaje.clase || "Guerrero";
  const razaActual = personaje.raza || "Humano";
  const dadoGolpe = DADO_GOLPE_CLASE[claseActual] || 8;
  const infoRaza = RAZAS_5E[razaActual] || RAZAS_5E.Humano;
  const infoClase = CLASES_5E[claseActual] || CLASES_5E.Guerrero;

  const [nivel, setNivel] = useState(Number(personaje.nivel) || 1);
  const [alineamiento, setAlineamiento] = useState(personaje.alineamiento || "Neutral Bueno");
  const [trasfondoTipo, setTrasfondoTipo] = useState(personaje.trasfondoTipo || "Heroe del Pueblo");

  const bonifComp = Math.ceil(nivel / 4) + 1;
  const modDes = modNum(personaje.destreza);
  const modCon = modNum(personaje.constitucion);
  const modSab = modNum(personaje.sabiduria);

  const pgCalculado = Math.max(
    1,
    dadoGolpe + modCon + (nivel - 1) * (Math.floor(dadoGolpe / 2) + 1 + modCon)
  );

  const [ca, setCa] = useState(Number(personaje.ca) || 10 + modDes);
  const [pgMax, setPgMax] = useState(Number(personaje.pgMax) || pgCalculado);
  const [pgActual, setPgActual] = useState(Number(personaje.pgActual) || pgCalculado);
  const [pgTemp, setPgTemp] = useState(Number(personaje.pgTemp) || 0);
  const [armaduraTexto, setArmaduraTexto] = useState(personaje.armaduraTexto || "");
  const [armasTexto, setArmasTexto] = useState(personaje.armasTexto || "");
  const [conjurosTexto, setConjurosTexto] = useState(personaje.conjurosTexto || "");

  const [salvacionesComp, setSalvacionesComp] = useState(
    () => new Set(personaje.salvacionesComp || SALVACIONES_CLASE[claseActual] || [])
  );
  const [habilidadesComp, setHabilidadesComp] = useState(() => {
    if (personaje.habilidadesComp && personaje.habilidadesComp.length > 0) {
      return new Set(personaje.habilidadesComp);
    }
    const calculadas = calcularProficienciasSinAcumular(
      razaActual,
      claseActual,
      personaje.trasfondoTipo || "Heroe del Pueblo"
    );
    return new Set(Object.keys(calculadas).filter((hab) => calculadas[hab]));
  });

  const [pestana, setPestana] = useState("combate");
  const [modalBolsa, setModalBolsa] = useState(false);
  const [modalInventario, setModalInventario] = useState(false);

  // Bolsa de monedas
  const [monedas, setMonedas] = useState(
    personaje.monedas || { pc: 0, pp: 0, pe: 0, po: 15, ppt: 0 }
  );

  // Inventario
  const [objetos, setObjetos] = useState(
    personaje.inventario || [
      { id: "obj-1", nombre: "Pocion de Curacion", categoria: "Pocion / Consumible", cantidad: 2, peso: 0.5, equipado: false, notas: "Recupera 2d4+2 PG" },
    ]
  );
  const [nuevoObj, setNuevoObj] = useState({
    nombre: "",
    categoria: "Herramienta / Equipo",
    cantidad: 1,
    peso: 0,
    equipado: false,
    notas: "",
  });

  // Trucos y Hechizos
  const [trucos, setTrucos] = useState(personaje.trucos || []);
  const [nuevoTruco, setNuevoTruco] = useState({
    nombre: "",
    dano: "",
    alcance: "",
    duracion: "",
    tiempo: "1 accion",
    componentes: "V, S",
    salvacion: "",
    notas: "",
  });
  const [espaciosN1Total, setEspaciosN1Total] = useState(personaje.espaciosN1Total ?? 2);
  const [espaciosN1Gastados, setEspaciosN1Gastados] = useState(personaje.espaciosN1Gastados ?? 0);

  const percepcionPasiva = 10 + modSab + (habilidadesComp.has("percepcion") ? bonifComp : 0);
  const totalOroAprox = (
    (Number(monedas.pc) || 0) / 100 +
    (Number(monedas.pp) || 0) / 10 +
    (Number(monedas.pe) || 0) / 2 +
    (Number(monedas.po) || 0) +
    (Number(monedas.ppt) || 0) * 10
  ).toFixed(2);

  const pesoTotal = objetos
    .reduce((acc, item) => acc + (Number(item.peso) || 0) * (Number(item.cantidad) || 1), 0)
    .toFixed(2);

  const aptitud = APTITUD_MAGICA_CLASE[claseActual] || {
    clave: "carisma",
    etiqueta: "Carisma (CAR)",
  };
  const modAptitud = modNum(personaje[aptitud.clave]);
  const cdSalvacion = 8 + bonifComp + modAptitud;
  const bonifAtaqueConjuro = bonifComp + modAptitud;

  function alternarSalvacion(clave) {
    setSalvacionesComp((prev) => {
      const copia = new Set(prev);
      if (copia.has(clave)) copia.delete(clave);
      else copia.add(clave);
      return copia;
    });
  }

  function alternarHabilidad(id) {
    setHabilidadesComp((prev) => {
      const copia = new Set(prev);
      if (copia.has(id)) copia.delete(id);
      else copia.add(id);
      return copia;
    });
  }

  function guardarCambiosHoja() {
    if (typeof onActualizar === "function") {
      onActualizar({
        ...personaje,
        nivel: String(nivel),
        alineamiento,
        trasfondoTipo,
        ca,
        pgMax,
        pgActual,
        pgTemp,
        armaduraTexto,
        armasTexto,
        conjurosTexto,
        salvacionesComp: [...salvacionesComp],
        habilidadesComp: [...habilidadesComp],
        monedas,
        inventario: objetos,
        trucos,
        espaciosN1Total,
        espaciosN1Gastados,
      });
    }
  }

  function agregarObjeto(evento) {
    evento.preventDefault();
    if (!nuevoObj.nombre.trim()) return;
    setObjetos((prev) => [
      { ...nuevoObj, id: `inv-${Date.now()}`, nombre: nuevoObj.nombre.trim() },
      ...prev,
    ]);
    setNuevoObj({
      nombre: "",
      categoria: "Herramienta / Equipo",
      cantidad: 1,
      peso: 0,
      equipado: false,
      notas: "",
    });
  }

  function agregarTruco(evento) {
    evento.preventDefault();
    if (!nuevoTruco.nombre.trim()) return;
    setTrucos((prev) => [...prev, { ...nuevoTruco, id: `truco-${Date.now()}` }]);
    setNuevoTruco({
      nombre: "",
      dano: "",
      alcance: "",
      duracion: "",
      tiempo: "1 accion",
      componentes: "V, S",
      salvacion: "",
      notas: "",
    });
  }

  return (
    <div className="modal-fondo" onClick={onCerrar}>
      <article
        className="hoja5e-contenedor"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={`Hoja de personaje D&D 5e de ${personaje.nombre}`}
      >
        <header className="hoja5e-barra-titulo">
          <span>HOJA DE PERSONAJE — DUNGEONS &amp; DRAGONS 5E</span>
          <div className="hoja5e-acciones-top">
            <button type="button" className="hoja5e-btn-mini" onClick={onEditarPersonaje}>
              Editar base
            </button>
            <button type="button" className="hoja5e-cerrar" onClick={onCerrar} aria-label="Cerrar">
              &times;
            </button>
          </div>
        </header>

        {/* Bloque de identidad */}
        <section className="hoja5e-identidad">
          <div className="hoja5e-retrato">
            {personaje.imagenUrl ? (
              <img src={personaje.imagenUrl} alt={personaje.nombre} />
            ) : (
              <span>{(personaje.nombre || "PJ").slice(0, 2).toUpperCase()}</span>
            )}
          </div>

          <div className="hoja5e-info-principal">
            <div className="hoja5e-titulo-fila">
              <div>
                <h2>{personaje.nombre}</h2>
                <p className="hoja5e-sub">
                  {razaActual} · {claseActual} · Nivel {nivel}
                </p>
              </div>
              <div className="hoja5e-badges">
                <span className="badge-oscuro">Bonif. Competencia {fmtMod(bonifComp)}</span>
                <span className="badge-gris">Dado de Golpe d{dadoGolpe}</span>
              </div>
            </div>

            <div className="hoja5e-meta-fila">
              <span><strong>Alineamiento:</strong> {alineamiento}</span>
              <span><strong>Trasfondo:</strong> {trasfondoTipo}</span>
              <span><strong>Velocidad:</strong> 30 pies</span>
            </div>

            <div className="hoja5e-rasgos">
              <p><strong>Rasgos raciales ({razaActual}):</strong> {infoRaza.resumen}</p>
              <p><strong>Rasgos de clase ({claseActual}):</strong> {infoClase}</p>
            </div>
          </div>
        </section>

        {/* 6 Tarjetas de atributos con los assets SVG de assets/img/Icons/attributes */}
        <section className="hoja5e-atributos">
          {ATRIBUTOS.map((atr) => {
            const total = Number(personaje[atr.clave]) || 10;
            const bonoRaza = infoRaza.bonos[atr.clave] || 0;
            const base = total - bonoRaza;
            const mod = modNum(total);

            return (
              <div className="hoja5e-atr-card" key={atr.clave}>
                <div className="hoja5e-atr-icono">
                  <img src={ICONOS_ATRIBUTO[atr.clave]} alt={atr.nombre} />
                </div>
                <span className="hoja5e-atr-nombre">{atr.sigla} · {atr.nombre.toUpperCase()}</span>
                <strong className="hoja5e-atr-mod">{fmtMod(mod)}</strong>
                <span className="hoja5e-atr-total">{total}</span>
                <small className="hoja5e-atr-base">
                  Base {base}{bonoRaza > 0 ? ` +${bonoRaza} raza` : ""}
                </small>
              </div>
            );
          })}
        </section>

        {/* Cuerpo en 2 columnas: Salvaciones/Habilidades | Combate/Hechizos */}
        <div className="hoja5e-cuerpo">
          <div className="hoja5e-col-izq">
            <section className="hoja5e-panel">
              <h3>TIRADAS DE SALVACION</h3>
              <ul className="hoja5e-lista-checks">
                {ATRIBUTOS.map((atr) => {
                  const comp = salvacionesComp.has(atr.clave);
                  const val = modNum(personaje[atr.clave]) + (comp ? bonifComp : 0);
                  return (
                    <li key={atr.clave}>
                      <button
                        type="button"
                        className="hoja5e-fila-check"
                        onClick={() => alternarSalvacion(atr.clave)}
                      >
                        <span>
                          <i className={comp ? "punto activo" : "punto"} />
                          <strong>{atr.sigla}</strong> {atr.nombre}
                        </span>
                        <b>{fmtMod(val)}</b>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>

            <section className="hoja5e-panel">
              <h3>HABILIDADES (D&amp;D 5E)</h3>
              <ul className="hoja5e-lista-checks">
                {HABILIDADES_5E.map((hab) => {
                  const comp = habilidadesComp.has(hab.id);
                  const val = modNum(personaje[hab.atr]) + (comp ? bonifComp : 0);
                  return (
                    <li key={hab.id}>
                      <label className="hoja5e-fila-check">
                        <span>
                          <input
                            type="checkbox"
                            checked={comp}
                            onChange={() => alternarHabilidad(hab.id)}
                          />
                          {hab.nombre} <small>({hab.sigla})</small>
                        </span>
                        <b>{fmtMod(val)}</b>
                      </label>
                    </li>
                  );
                })}
              </ul>
            </section>
          </div>

          <div className="hoja5e-col-der">
            <div className="hoja5e-tabs">
              <button
                type="button"
                className={pestana === "combate" ? "activo" : ""}
                onClick={() => setPestana("combate")}
              >
                COMBATE Y DEFENSA
              </button>
              <button
                type="button"
                className={pestana === "hechizos" ? "activo" : ""}
                onClick={() => setPestana("hechizos")}
              >
                TRUCOS Y HECHIZOS
              </button>
            </div>

            {pestana === "combate" ? (
              <section className="hoja5e-panel hoja5e-tab-cuerpo">
                <div className="hoja5e-stats-combate">
                  <div><span>Clase Armadura (CA)</span><strong>{ca}</strong></div>
                  <div><span>Puntos de Golpe</span><strong>{pgActual}/{pgMax}</strong></div>
                  <div><span>Iniciativa</span><strong>{fmtMod(modDes)}</strong></div>
                  <div><span>Percepcion Pasiva</span><strong>{percepcionPasiva}</strong></div>
                </div>

                <div className="hoja5e-grid-4">
                  <label>CA (Defensa)<input type="number" value={ca} onChange={(e) => setCa(Number(e.target.value) || 0)} /></label>
                  <label>PG Maximos<input type="number" value={pgMax} onChange={(e) => setPgMax(Number(e.target.value) || 1)} /></label>
                  <label>PG Actuales<input type="number" value={pgActual} onChange={(e) => setPgActual(Number(e.target.value) || 0)} /></label>
                  <label>PG Temporales<input type="number" value={pgTemp} onChange={(e) => setPgTemp(Number(e.target.value) || 0)} /></label>
                </div>

                <div className="hoja5e-grid-3">
                  <label>
                    Nivel
                    <input
                      type="number"
                      min={1}
                      max={20}
                      value={nivel}
                      onChange={(e) => setNivel(Math.max(1, Math.min(20, Number(e.target.value) || 1)))}
                    />
                  </label>
                  <label>
                    Alineamiento
                    <select value={alineamiento} onChange={(e) => setAlineamiento(e.target.value)}>
                      {ALINEAMIENTOS.map((a) => <option key={a} value={a}>{a}</option>)}
                    </select>
                  </label>
                  <label>
                    Trasfondo
                    <select
                      value={trasfondoTipo}
                      onChange={(e) => {
                        const nuevoTrasfondo = e.target.value;
                        setTrasfondoTipo(nuevoTrasfondo);
                        const calculadas = calcularProficienciasSinAcumular(
                          razaActual,
                          claseActual,
                          nuevoTrasfondo
                        );
                        setHabilidadesComp(
                          new Set(Object.keys(calculadas).filter((hab) => calculadas[hab]))
                        );
                      }}
                    >
                      {TRASFONDOS.map((t) => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </label>
                </div>

                <label className="hoja5e-campo-ancho">
                  Armadura y escudo (Defensa)
                  <input
                    type="text"
                    placeholder="Ej. Cota de malla + Escudo (+2)"
                    value={armaduraTexto}
                    onChange={(e) => setArmaduraTexto(e.target.value)}
                  />
                </label>

                <label className="hoja5e-campo-ancho">
                  Armas y ataques (Combate)
                  <textarea
                    rows={3}
                    placeholder="Ej. Espada larga (1d8 cortante), Arco corto (1d6 perforante)"
                    value={armasTexto}
                    onChange={(e) => setArmasTexto(e.target.value)}
                  />
                </label>

                <label className="hoja5e-campo-ancho">
                  Conjuros, rasgos y habilidades especiales
                  <textarea
                    rows={2}
                    placeholder="Conjuros preparados, rasgos de clase o talentos..."
                    value={conjurosTexto}
                    onChange={(e) => setConjurosTexto(e.target.value)}
                  />
                </label>

                <div className="hoja5e-pie-guardar">
                  <button type="button" className="hoja5e-btn-cafe" onClick={guardarCambiosHoja}>
                    GUARDAR COMBATE Y DEFENSA
                  </button>
                </div>
              </section>
            ) : (
              <PanelHechizosDnd5e
                claseActual={claseActual}
                nivelPersonaje={nivel}
                aptitudEtiqueta={aptitud.etiqueta}
                modAptitudTexto={fmtMod(modAptitud)}
                bonifCompTexto={fmtMod(bonifComp)}
                cdSalvacion={cdSalvacion}
                bonifAtaqueTexto={fmtMod(bonifAtaqueConjuro)}
                datosIniciales={personaje.datosHechizos}
                onGuardar={(datosHechizos) => {
                  if (typeof onActualizar === "function") {
                    onActualizar({ ...personaje, nivel: String(nivel), datosHechizos });
                  }
                }}
              />
            )}

            <div className="hoja5e-botones-inferiores">
              <button type="button" onClick={() => setModalBolsa(true)}>BOLSA DE MONEDAS</button>
              <button type="button" onClick={() => setModalInventario(true)}>INVENTARIO ({objetos.length})</button>
            </div>
          </div>
        </div>

        {/* Submodal Bolsa de monedas */}
        {modalBolsa && (
          <div className="modal-fondo" onClick={() => setModalBolsa(false)}>
            <div className="hoja5e-submodal" onClick={(e) => e.stopPropagation()}>
              <header className="hoja5e-submodal-cab">
                <h3>BOLSA DE MONEDAS</h3>
                <div className="hoja5e-submodal-der">
                  <span className="badge-oscuro">TOTAL APROX: {totalOroAprox} PO</span>
                  <button type="button" className="hoja5e-cerrar" onClick={() => setModalBolsa(false)}>
                    &times;
                  </button>
                </div>
              </header>

              <div className="hoja5e-monedas-fila">
                {[
                  ["pc", "Cobre · PC", "cobre"],
                  ["pp", "Plata · PP", "plata"],
                  ["pe", "Electrum · PE", "electrum"],
                  ["po", "Oro · PO", "oro"],
                  ["ppt", "Platino · PPT", "platino"],
                ].map(([clave, etiqueta, claseColor]) => (
                  <div className="moneda-bloque" key={clave}>
                    <span>{etiqueta}</span>
                    <div className={`moneda-circulo ${claseColor}`}>
                      <input
                        type="number"
                        min={0}
                        value={monedas[clave]}
                        onChange={(e) =>
                          setMonedas((prev) => ({
                            ...prev,
                            [clave]: Math.max(0, Number(e.target.value) || 0),
                          }))
                        }
                      />
                    </div>
                  </div>
                ))}
              </div>

              <button
                type="button"
                className="hoja5e-btn-cafe"
                onClick={() => {
                  guardarCambiosHoja();
                  setModalBolsa(false);
                }}
              >
                GUARDAR MONEDAS
              </button>
            </div>
          </div>
        )}

        {/* Submodal Inventario */}
        {modalInventario && (
          <div className="modal-fondo" onClick={() => setModalInventario(false)}>
            <div className="hoja5e-submodal hoja5e-submodal-ancho" onClick={(e) => e.stopPropagation()}>
              <header className="hoja5e-submodal-cab">
                <h3>INVENTARIO · {objetos.length} OBJETOS</h3>
                <div className="hoja5e-submodal-der">
                  <span className="badge-gris">PESO TOTAL: {pesoTotal} LB</span>
                  <button
                    type="button"
                    className="hoja5e-cerrar"
                    onClick={() => setModalInventario(false)}
                  >
                    &times;
                  </button>
                </div>
              </header>

              <form className="hoja5e-inv-form" onSubmit={agregarObjeto}>
                <input
                  placeholder="Objeto (Ej. Pocion de curacion, Espada larga...)"
                  value={nuevoObj.nombre}
                  onChange={(e) => setNuevoObj((p) => ({ ...p, nombre: e.target.value }))}
                  required
                />
                <input
                  type="number"
                  min={1}
                  placeholder="Cant."
                  value={nuevoObj.cantidad}
                  onChange={(e) => setNuevoObj((p) => ({ ...p, cantidad: Number(e.target.value) || 1 }))}
                />
                <input
                  type="number"
                  step="0.1"
                  min={0}
                  placeholder="Peso (lb)"
                  value={nuevoObj.peso}
                  onChange={(e) => setNuevoObj((p) => ({ ...p, peso: Number(e.target.value) || 0 }))}
                />
                <button type="submit" className="hoja5e-btn-verde">+ ANADIR OBJETO</button>
              </form>

              <table className="hoja5e-inv-tabla">
                <thead>
                  <tr>
                    <th>OBJETO</th>
                    <th>CANT.</th>
                    <th>PESO</th>
                    <th>ESTADO</th>
                    <th>ACCIONES</th>
                  </tr>
                </thead>
                <tbody>
                  {objetos.map((obj) => (
                    <tr key={obj.id}>
                      <td><strong>{obj.nombre}</strong></td>
                      <td>{obj.cantidad}</td>
                      <td>{obj.peso} lb</td>
                      <td>{obj.equipado ? "Equipado" : "Mochila"}</td>
                      <td className="hoja5e-inv-acciones">
                        <button
                          type="button"
                          className="hoja5e-btn-cafe"
                          onClick={() =>
                            setObjetos((prev) =>
                              prev.map((i) =>
                                i.id === obj.id ? { ...i, equipado: !i.equipado } : i
                              )
                            )
                          }
                        >
                          {obj.equipado ? "GUARDAR" : "EQUIPAR"}
                        </button>
                        <button
                          type="button"
                          className="hoja5e-btn-rojo"
                          onClick={() =>
                            setObjetos((prev) => prev.filter((i) => i.id !== obj.id))
                          }
                        >
                          QUITAR
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </article>
    </div>
  );
}
