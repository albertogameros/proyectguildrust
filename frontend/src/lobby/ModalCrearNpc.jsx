import { useState } from "react";
import { createPortal } from "react-dom";
import RecortadorRetrato from "../componentes/RecortadorRetrato";
import { ALINEAMIENTOS, ATRIBUTOS, RAZAS_5E, calcularModificador } from "../../../src/CatalogosData/datosDnd5e";
import "./modalCrearNpc.scss";

const TIPOS_CRIATURA = [
  "Humanoide",
  "No muerto",
  "Infernal",
  "Bestia",
  "Celestial",
  "Constructo",
  "Dragon",
  "Elemental",
  "Fata",
  "Gigante",
  "Monstruosidad",
  "Aberracion",
  "Cieno",
  "Planta",
];

const TAMANOS = [
  "Diminuto",
  "Pequeno",
  "Mediano",
  "Grande",
  "Enorme",
  "Gigantesco",
];

const VALORES_DESAFIO = [
  ["0", 10],
  ["1/8", 25],
  ["1/4", 50],
  ["1/2", 100],
  ["1", 200],
  ["2", 450],
  ["3", 700],
  ["4", 1100],
  ["5", 1800],
  ["8", 3900],
  ["10", 5900],
  ["15", 13000],
  ["20", 25000],
];

export default function ModalCrearNpc({
  npcInicial = null,
  campanias = [],
  onGuardar,
  onCerrar,
}) {
  const [categoriaNpc, setCategoriaNpc] = useState(npcInicial?.categoriaNpc || "civil");
  const [esEnemigo, setEsEnemigo] = useState(npcInicial?.esEnemigo ?? false);
  const [nombre, setNombre] = useState(npcInicial?.nombre || "");
  const [imagenUrl, setImagenUrl] = useState(npcInicial?.imagenUrl || "");
  const [campania, setCampania] = useState(
    npcInicial?.campania || campanias[0]?.nombre || "Sin campaña"
  );
  const [tipoCriatura, setTipoCriatura] = useState(npcInicial?.tipoCriatura || "Humanoide");
  const [subtipo, setSubtipo] = useState(npcInicial?.subtipo || "");
  const [alineamiento, setAlineamiento] = useState(npcInicial?.alineamiento || "Neutral");
  const [tamano, setTamano] = useState(npcInicial?.tamano || "Mediano");
  const [raza, setRaza] = useState(npcInicial?.raza || "Humano");

  // Combate (por defecto plantilla Plebeyo para Civil)
  const [ca, setCa] = useState(Number(npcInicial?.ca) || 10);
  const [pgMax, setPgMax] = useState(Number(npcInicial?.pgMax) || 4);
  const [pgActual, setPgActual] = useState(Number(npcInicial?.pgActual) || 4);
  const [velocidad, setVelocidad] = useState(npcInicial?.velocidad || "30 pies");

  const [atributosBase, setAtributosBase] = useState({
    fuerza: Number(npcInicial?.fuerza) || 10,
    destreza: Number(npcInicial?.destreza) || 10,
    constitucion: Number(npcInicial?.constitucion) || 10,
    inteligencia: Number(npcInicial?.inteligencia) || 10,
    sabiduria: Number(npcInicial?.sabiduria) || 10,
    carisma: Number(npcInicial?.carisma) || 10,
  });

  // Rasgos mecanicos
  const [tiradasSalvacion, setTiradasSalvacion] = useState(npcInicial?.tiradasSalvacion || "");
  const [habilidadesCompetencias, setHabilidadesCompetencias] = useState(
    npcInicial?.habilidadesCompetencias || ""
  );
  const [vulnerabilidades, setVulnerabilidades] = useState(npcInicial?.vulnerabilidades || "");
  const [resistencias, setResistencias] = useState(npcInicial?.resistencias || "");
  const [inmunidades, setInmunidades] = useState(npcInicial?.inmunidades || "");
  const [sentidos, setSentidos] = useState(npcInicial?.sentidos || "Percepción pasiva 10");
  const [idiomas, setIdiomas] = useState(npcInicial?.idiomas || "Comun");
  const [valorDesafio, setValorDesafio] = useState(npcInicial?.valorDesafio || "0");
  const [puntosExperiencia, setPuntosExperiencia] = useState(
    Number(npcInicial?.puntosExperiencia) || 10
  );
  const [rasgosEspeciales, setRasgosEspeciales] = useState(npcInicial?.rasgosEspeciales || "");
  const [acciones, setAcciones] = useState(npcInicial?.acciones || "");
  const [accionesAdicionales, setAccionesAdicionales] = useState(
    npcInicial?.accionesAdicionales || ""
  );
  const [relacionesNpcs, setRelacionesNpcs] = useState(npcInicial?.relacionesNpcs || "");

  // Rasgos narrativos (prioritarios en Civil, tambien disponibles en Combate)
  const [ocupacion, setOcupacion] = useState(npcInicial?.ocupacion || "");
  const [personalidad, setPersonalidad] = useState(npcInicial?.personalidad || "");
  const [ideal, setIdeal] = useState(npcInicial?.ideal || "");
  const [vinculo, setVinculo] = useState(npcInicial?.vinculo || "");
  const [defecto, setDefecto] = useState(npcInicial?.defecto || "");
  const [voz, setVoz] = useState(npcInicial?.voz || "");
  const [queSabe, setQueSabe] = useState(npcInicial?.queSabe || "");
  const [equipoTacticasBotin, setEquipoTacticasBotin] = useState(
    npcInicial?.equipoTacticasBotin || ""
  );

  const infoRaza = RAZAS_5E[raza] || RAZAS_5E.Humano;

  function cambiarCategoria(nueva) {
    setCategoriaNpc(nueva);
    if (nueva === "civil") {
      setEsEnemigo(false);
      setCa(10);
      setPgMax(4);
      setPgActual(4);
      setValorDesafio("0");
      setPuntosExperiencia(10);
      setAtributosBase({
        fuerza: 10,
        destreza: 10,
        constitucion: 10,
        inteligencia: 10,
        sabiduria: 10,
        carisma: 10,
      });
    } else {
      setEsEnemigo(true);
    }
  }

  function manejarCambioVd(nuevoVd) {
    setValorDesafio(nuevoVd);
    const encontrado = VALORES_DESAFIO.find(([vd]) => vd === nuevoVd);
    if (encontrado) {
      setPuntosExperiencia(encontrado[1]);
    }
  }

  function manejarEnvio(evento) {
    evento.preventDefault();
    const atributosFinales = {};
    for (const atr of ATRIBUTOS) {
      const bono = categoriaNpc === "combate" ? infoRaza.bonos[atr.clave] || 0 : 0;
      atributosFinales[atr.clave] = (Number(atributosBase[atr.clave]) || 10) + bono;
    }

    onGuardar({
      nombre: nombre.trim(),
      imagenUrl,
      campania,
      categoriaNpc,
      esEnemigo,
      alineacion: categoriaNpc === "civil" ? "Civil" : esEnemigo ? "Enemigo" : "Aliado de combate",
      tipoCriatura,
      subtipo: subtipo.trim(),
      alineamiento,
      tamano,
      raza,
      ca,
      pgMax,
      pgActual,
      velocidad,
      ...atributosFinales,
      tiradasSalvacion,
      habilidadesCompetencias,
      vulnerabilidades,
      resistencias,
      inmunidades,
      sentidos,
      idiomas,
      valorDesafio,
      puntosExperiencia,
      rasgosEspeciales,
      acciones,
      accionesAdicionales,
      relacionesNpcs,
      ocupacion,
      personalidad,
      ideal,
      vinculo,
      defecto,
      voz,
      queSabe,
      equipoTacticasBotin,
    });
  }

  return createPortal(
    <div className="modal-fondo">
      <article
        className="modal-npc-panel"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Creación de NPC"
      >
        <header className="camp-cabecera">
          <div>
            <h3>{npcInicial ? "EDITAR NPC" : "CREACIÓN DE NPC"}</h3>
            <small>
              Elige entre plantilla rapida de <strong>NPC Civil</strong> (Plebeyo) o{" "}
              <strong>Stat Block completo</strong> de combate.
            </small>
          </div>
          <button type="button" className="dnd-cerrar" onClick={onCerrar} aria-label="Cerrar">
            &times;
          </button>
        </header>

        <form className="camp-formulario" onSubmit={manejarEnvio}>
          {/* Selector Civil vs Enemigo/Aliado de combate */}
          <div className="npc-modo-selector">
            <button
              type="button"
              className={`npc-modo-btn ${categoriaNpc === "civil" ? "activo" : ""}`}
              onClick={() => cambiarCategoria("civil")}
            >
              <strong>NPC Civil</strong>
              <small>Plantilla Plebeyo (10 en todo, 4 PG) · Enfoque narrativo</small>
            </button>
            <button
              type="button"
              className={`npc-modo-btn ${categoriaNpc === "combate" ? "activo" : ""}`}
              onClick={() => cambiarCategoria("combate")}
            >
              <strong>NPC Enemigo / Aliado de combate</strong>
              <small>Stat block completo: CA, PG, VD/CR, acciones y botin</small>
            </button>
          </div>

          <RecortadorRetrato
            imagenActual={imagenUrl}
            onRecorteListo={setImagenUrl}
            iniciarCerrado
          />

          <div className="camp-grid-3">
            <label className="camp-campo">
              Nombre del NPC
              <input
                type="text"
                placeholder="Ej. Posadero Brom / Capitan Malakor"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                required
              />
            </label>

            <label className="camp-campo">
              Campania
              <select value={campania} onChange={(e) => setCampania(e.target.value)}>
                {campanias.length > 0 ? (
                  campanias.map((c) => <option key={c.id} value={c.nombre}>{c.nombre}</option>)
                ) : (
                  <option value="Sin campaña">Sin campaña</option>
                )}
              </select>
            </label>

            <label className="camp-campo">
              Raza (calcula bonificadores)
              <select value={raza} onChange={(e) => setRaza(e.target.value)}>
                {Object.keys(RAZAS_5E).map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </label>
          </div>

          <div className="camp-grid-4">
            <label className="camp-campo">
              Tipo de criatura
              <select value={tipoCriatura} onChange={(e) => setTipoCriatura(e.target.value)}>
                {TIPOS_CRIATURA.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </label>

            <label className="camp-campo">
              Sub-tipo
              <input
                type="text"
                placeholder="Ej. Elfo, Cambiaformas, Goblin"
                value={subtipo}
                onChange={(e) => setSubtipo(e.target.value)}
              />
            </label>

            <label className="camp-campo">
              Tamano
              <select value={tamano} onChange={(e) => setTamano(e.target.value)}>
                {TAMANOS.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </label>

            <label className="camp-campo">
              Alineamiento
              <select value={alineamiento} onChange={(e) => setAlineamiento(e.target.value)}>
                {ALINEAMIENTOS.map((a) => <option key={a} value={a}>{a}</option>)}
              </select>
            </label>
          </div>

          {categoriaNpc === "civil" ? (
            <div className="npc-aviso-plebeyo">
              <strong>Plantilla base activa (Plebeyo):</strong> CA 10 · 4/4 PG · 30 pies · 10 en
              todos los atributos · VD 0 (10 PX).
            </div>
          ) : (
            <>
              <div className="camp-bloque-checks">
                <div className="npc-combate-cab">
                  <strong>Bloque de combate y atributos (calculados con raza {raza})</strong>
                  <label className="mapa-check-sonido">
                    <input
                      type="checkbox"
                      checked={esEnemigo}
                      onChange={(e) => setEsEnemigo(e.target.checked)}
                    />
                    Hostil / Enemigo
                  </label>
                </div>

                <div className="camp-grid-4">
                  <label className="camp-campo">
                    Clase de Armadura (CA)
                    <input type="number" min={1} value={ca} onChange={(e) => setCa(Number(e.target.value) || 10)} />
                  </label>
                  <label className="camp-campo">
                    PG Maximos
                    <input type="number" min={1} value={pgMax} onChange={(e) => setPgMax(Number(e.target.value) || 1)} />
                  </label>
                  <label className="camp-campo">
                    PG Actuales
                    <input type="number" min={0} value={pgActual} onChange={(e) => setPgActual(Number(e.target.value) || 0)} />
                  </label>
                  <label className="camp-campo">
                    Velocidad
                    <input type="text" value={velocidad} onChange={(e) => setVelocidad(e.target.value)} />
                  </label>
                </div>

                <div className="dnd-atributos-rejilla">
                  {ATRIBUTOS.map((atr) => {
                    const base = Number(atributosBase[atr.clave]) || 10;
                    const bono = infoRaza.bonos[atr.clave] || 0;
                    const total = base + bono;
                    return (
                      <div className="dnd-atributo-card" key={atr.clave}>
                        <span className="dnd-atr-sigla">{atr.sigla}</span>
                        <input
                          type="number"
                          min={1}
                          max={30}
                          className="dnd-atr-input"
                          value={base}
                          onChange={(e) =>
                            setAtributosBase((prev) => ({
                              ...prev,
                              [atr.clave]: Number(e.target.value) || 10,
                            }))
                          }
                        />
                        <span className="dnd-atr-total">
                          {bono > 0 ? `+${bono} · ` : ""}
                          <strong>{total}</strong> ({calcularModificador(total)})
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="camp-bloque-checks">
                <strong>Rasgos mecanicos del NPC</strong>
                <div className="camp-grid-4">
                  <label className="camp-campo">
                    Valor de desafio (VD/CR)
                    <select value={valorDesafio} onChange={(e) => manejarCambioVd(e.target.value)}>
                      {VALORES_DESAFIO.map(([vd, px]) => (
                        <option key={vd} value={vd}>VD {vd} ({px} PX)</option>
                      ))}
                    </select>
                  </label>
                  <label className="camp-campo">
                    Puntos de experiencia (PX)
                    <input
                      type="number"
                      min={0}
                      value={puntosExperiencia}
                      onChange={(e) => setPuntosExperiencia(Number(e.target.value) || 0)}
                    />
                  </label>
                  <label className="camp-campo">
                    Sentidos
                    <input type="text" value={sentidos} onChange={(e) => setSentidos(e.target.value)} />
                  </label>
                  <label className="camp-campo">
                    Idiomas
                    <input type="text" value={idiomas} onChange={(e) => setIdiomas(e.target.value)} />
                  </label>
                </div>

                <div className="camp-grid-2">
                  <label className="camp-campo">
                    Tiradas de salvacion
                    <input
                      type="text"
                      placeholder="Ej. FUE +5, CON +4"
                      value={tiradasSalvacion}
                      onChange={(e) => setTiradasSalvacion(e.target.value)}
                    />
                  </label>
                  <label className="camp-campo">
                    Habilidades y competencias
                    <input
                      type="text"
                      placeholder="Ej. Percepción +4, Sigilo +6"
                      value={habilidadesCompetencias}
                      onChange={(e) => setHabilidadesCompetencias(e.target.value)}
                    />
                  </label>
                </div>

                <div className="camp-grid-3">
                  <label className="camp-campo">
                    Vulnerabilidades
                    <input type="text" placeholder="Ej. Fuego" value={vulnerabilidades} onChange={(e) => setVulnerabilidades(e.target.value)} />
                  </label>
                  <label className="camp-campo">
                    Resistencias
                    <input type="text" placeholder="Ej. Frío, Veneno" value={resistencias} onChange={(e) => setResistencias(e.target.value)} />
                  </label>
                  <label className="camp-campo">
                    Inmunidades
                    <input type="text" placeholder="Ej. Necrótico, Encantado" value={inmunidades} onChange={(e) => setInmunidades(e.target.value)} />
                  </label>
                </div>

                <div className="camp-grid-3">
                  <label className="camp-campo">
                    Rasgos especiales
                    <textarea rows={2} placeholder="Ej. Tacticas de manada, Sensibilidad a la luz" value={rasgosEspeciales} onChange={(e) => setRasgosEspeciales(e.target.value)} />
                  </label>
                  <label className="camp-campo">
                    Acciones
                    <textarea rows={2} placeholder="Ej. Multiataque, Espada corta (+5, 1d6+3)" value={acciones} onChange={(e) => setAcciones(e.target.value)} />
                  </label>
                  <label className="camp-campo">
                    Acciones adicionales
                    <textarea rows={2} placeholder="Ej. Destrabarse, Paso brumoso" value={accionesAdicionales} onChange={(e) => setAccionesAdicionales(e.target.value)} />
                  </label>
                </div>

                <label className="camp-campo">
                  Equipo, tacticas y botin
                  <textarea rows={2} placeholder="Equipo que porta, estrategia en combate y recompensas..." value={equipoTacticasBotin} onChange={(e) => setEquipoTacticasBotin(e.target.value)} />
                </label>
              </div>
            </>
          )}

          {/* Rasgos narrativos (siempre visibles, prioritarios en Civil) */}
          <div className="camp-bloque-checks">
            <strong>Rasgos narrativos y relaciones</strong>
            <div className="camp-grid-3">
              <label className="camp-campo">
                Ocupacion
                <input type="text" placeholder="Ej. Tabernero, Herrero, Noble" value={ocupacion} onChange={(e) => setOcupacion(e.target.value)} />
              </label>
              <label className="camp-campo">
                Voz / Manierismos
                <input type="text" placeholder="Ej. Voz grave, habla despacio" value={voz} onChange={(e) => setVoz(e.target.value)} />
              </label>
              <label className="camp-campo">
                Relaciones con otros NPCs
                <input type="text" placeholder="Ej. Hermano del alcalde, rival de..." value={relacionesNpcs} onChange={(e) => setRelacionesNpcs(e.target.value)} />
              </label>
            </div>

            <div className="camp-grid-2">
              <label className="camp-campo">
                Personalidad
                <input type="text" placeholder="Amable, desconfiado, calculador..." value={personalidad} onChange={(e) => setPersonalidad(e.target.value)} />
              </label>
              <label className="camp-campo">
                Ideal
                <input type="text" placeholder="Honor, riqueza, proteger el pueblo..." value={ideal} onChange={(e) => setIdeal(e.target.value)} />
              </label>
              <label className="camp-campo">
                Vinculo
                <input type="text" placeholder="Su taberna familiar, un juramento..." value={vinculo} onChange={(e) => setVinculo(e.target.value)} />
              </label>
              <label className="camp-campo">
                Defecto
                <input type="text" placeholder="Avaricia, miedo a la magia..." value={defecto} onChange={(e) => setDefecto(e.target.value)} />
              </label>
            </div>

            <label className="camp-campo">
              Que sabe (rumores, pistas, secretos)
              <textarea rows={2} placeholder="Información clave que puede revelar a los jugadores..." value={queSabe} onChange={(e) => setQueSabe(e.target.value)} />
            </label>
          </div>

          <div className="camp-pie">
            <button type="button" className="boton-secundario" onClick={onCerrar}>
              Cancelar
            </button>
            <button type="submit" className="dnd-btn-forjar">
              {npcInicial ? "GUARDAR CAMBIOS DE NPC" : "CREAR NPC"}
            </button>
          </div>
        </form>
      </article>
    </div>,
    document.body
  );
}
