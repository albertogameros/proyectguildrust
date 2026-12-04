import { useState } from "react";
import { createPortal } from "react-dom";
import RecortadorRetrato from "../componentes/RecortadorRetrato";
import "./modalCrearObjeto.scss";

const TIPOS_OBJETO = [
  "Armadura",
  "Arma",
  "Pocion",
  "Pergamino",
  "Anillo",
  "Vara (Rod)",
  "Baston (Staff)",
  "Varita (Wand)",
  "Objeto Maravilloso",
  "Historia / Trama",
];

const RAREZAS = [
  "Comun",
  "Poco comun",
  "Raro",
  "Muy raro",
  "Legendario",
  "Artefacto",
];

// Equivalencia de cada divisa respecto a 1 moneda de oro (PO) en D&D 5e
const FACTOR_A_ORO = {
  PC: 0.01,
  PP: 0.1,
  PE: 0.5,
  PO: 1,
  PPT: 10,
};

const MODOS_ACTIVACION = [
  { id: "Pasivo", desc: "Funciona con solo llevarlo puesto o empunado" },
  { id: "Activo", desc: "Requiere Accion, Accion Adicional o palabra de mando" },
  { id: "Cargas", desc: "Numero limitado de cargas recuperables al amanecer" },
  { id: "Consumible", desc: "Se destruye o pierde su magia tras un solo uso" },
];

const ESPACIOS_EQUIPAMIENTO = [
  "No equipable (Mochila)",
  "Armadura (Cuerpo - max. 1)",
  "Mano principal",
  "Mano secundaria / Escudo",
  "Dos manos",
  "Cabeza",
  "Cuello / Amuleto",
  "Capa / Espalda",
  "Manos / Guantes (Par completo)",
  "Pies / Botas (Par completo)",
  "Anillo (Dedo)",
];

const BONIFICADORES_OPCIONES = [
  "Fuerza +1",
  "Destreza +1",
  "Constitucion +1",
  "Inteligencia +1",
  "Sabiduria +1",
  "Carisma +1",
  "CA +1",
  "Ataque +1",
  "Sigilo +2",
  "Percepcion +2",
  "Atletismo +2",
  "Salvaciones +1",
];

export default function ModalCrearObjeto({
  objetoInicial = null,
  campanias = [],
  onGuardar,
  onCerrar,
}) {
  const [nombre, setNombre] = useState(objetoInicial?.nombre || "");
  const [imagenUrl, setImagenUrl] = useState(objetoInicial?.imagenUrl || "");
  const [campania, setCampania] = useState(objetoInicial?.campania || "General (todas)");
  const [tipoObjeto, setTipoObjeto] = useState(objetoInicial?.tipoObjeto || "Arma");
  const [rareza, setRareza] = useState(objetoInicial?.rareza || "Comun");
  const [pesoLb, setPesoLb] = useState(objetoInicial?.pesoLb ?? 1);
  const [valorCantidad, setValorCantidad] = useState(
    objetoInicial?.valorCantidad ?? objetoInicial?.valorOro ?? 10
  );
  const [divisa, setDivisa] = useState(objetoInicial?.divisa || "PO");
  const [acumulable, setAcumulable] = useState(objetoInicial?.acumulable ?? false);
  const [bonificadores, setBonificadores] = useState(objetoInicial?.bonificadores || []);
  const [estatus, setEstatus] = useState(objetoInicial?.estatus || "Identificado");
  const [modoActivacion, setModoActivacion] = useState(
    objetoInicial?.modoActivacion || "Pasivo"
  );
  const [cargasMaximas, setCargasMaximas] = useState(objetoInicial?.cargasMaximas ?? 7);
  const [recuperacionCargas, setRecuperacionCargas] = useState(
    objetoInicial?.recuperacionCargas || "1d6+1 al amanecer"
  );
  const [espacioEquipamiento, setEspacioEquipamiento] = useState(
    objetoInicial?.espacioEquipamiento || "Mano principal"
  );
  const [maldiciones, setMaldiciones] = useState(
    Array.isArray(objetoInicial?.maldiciones) ? objetoInicial.maldiciones : []
  );
  const [nuevaMaldicion, setNuevaMaldicion] = useState("");
  const [descripcion, setDescripcion] = useState(objetoInicial?.descripcion || "");

  // Atributos dinamicos por tipo
  const [danoArma, setDanoArma] = useState(objetoInicial?.atributosTipo?.danoArma || "1d8");
  const [tipoDano, setTipoDano] = useState(objetoInicial?.atributosTipo?.tipoDano || "Cortante");
  const [caArmadura, setCaArmadura] = useState(objetoInicial?.atributosTipo?.caArmadura || "14 + DES (max 2)");
  const [curacionEfecto, setCuracionEfecto] = useState(
    objetoInicial?.atributosTipo?.curacionEfecto || "2d4 + 2 PG"
  );
  const [conjuroPergamino, setConjuroPergamino] = useState(
    objetoInicial?.atributosTipo?.conjuroPergamino || ""
  );

  const estaMaldito = maldiciones.length > 0;
  const valorEnOro = (Number(valorCantidad) || 0) * (FACTOR_A_ORO[divisa] ?? 1);
  const equivalencias = {
    PC: Number((valorEnOro / FACTOR_A_ORO.PC).toFixed(2)),
    PP: Number((valorEnOro / FACTOR_A_ORO.PP).toFixed(2)),
    PE: Number((valorEnOro / FACTOR_A_ORO.PE).toFixed(2)),
    PO: Number(valorEnOro.toFixed(2)),
    PPT: Number((valorEnOro / FACTOR_A_ORO.PPT).toFixed(2)),
  };

  function agregarMaldicion() {
    const texto = nuevaMaldicion.trim();
    if (!texto) return;
    if (!maldiciones.includes(texto)) {
      setMaldiciones((prev) => [...prev, texto]);
    }
    setNuevaMaldicion("");
  }

  function quitarMaldicion(texto) {
    setMaldiciones((prev) => prev.filter((m) => m !== texto));
  }

  function alternarBonificador(bono) {
    setBonificadores((prev) =>
      prev.includes(bono) ? prev.filter((b) => b !== bono) : [...prev, bono]
    );
  }

  function manejarEnvio(evento) {
    evento.preventDefault();
    const atributosTipo = {};
    if (tipoObjeto === "Arma") {
      atributosTipo.danoArma = danoArma;
      atributosTipo.tipoDano = tipoDano;
    } else if (tipoObjeto === "Armadura") {
      atributosTipo.caArmadura = caArmadura;
    } else if (tipoObjeto === "Pocion") {
      atributosTipo.curacionEfecto = curacionEfecto;
    } else if (tipoObjeto === "Pergamino") {
      atributosTipo.conjuroPergamino = conjuroPergamino;
    }

    onGuardar({
      nombre: nombre.trim(),
      imagenUrl,
      campania,
      tipoObjeto,
      atributosTipo,
      rareza,
      pesoLb: Number(pesoLb) || 0,
      valorCantidad: Number(valorCantidad) || 0,
      divisa,
      valorOro: equivalencias.PO,
      acumulable,
      bonificadores,
      estatus,
      modoActivacion,
      cargasMaximas: modoActivacion === "Cargas" ? Number(cargasMaximas) || 1 : null,
      recuperacionCargas: modoActivacion === "Cargas" ? recuperacionCargas : "",
      espacioEquipamiento,
      esta_maldito: estaMaldito,
      maldiciones,
      descripcion: descripcion.trim(),
    });
  }

  return createPortal(
    <div className="modal-fondo" onClick={onCerrar}>
      <article
        className="modal-objeto-panel"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Creacion de objeto"
      >
        <header className="camp-cabecera">
          <div>
            <h3>{objetoInicial ? "EDITAR OBJETO DEL COFRE" : "CREACION DE OBJETO"}</h3>
            <small>
              Configura rareza, atributos por tipo, cargas, espacio de equipamiento y maldiciones.
            </small>
          </div>
          <button type="button" className="dnd-cerrar" onClick={onCerrar} aria-label="Cerrar">
            &times;
          </button>
        </header>

        <form className="camp-formulario" onSubmit={manejarEnvio}>
          <RecortadorRetrato imagenActual={imagenUrl} onRecorteListo={setImagenUrl} />

          <div className="camp-grid-3">
            <label className="camp-campo">
              Nombre del objeto
              <input
                type="text"
                placeholder="Ej. Espada del Alba / Pocion Mayor"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                required
              />
            </label>

            <label className="camp-campo">
              Campania
              <select value={campania} onChange={(e) => setCampania(e.target.value)}>
                <option value="General (todas)">General (todas las campanias del DM)</option>
                {campanias.map((c) => (
                  <option key={c.id} value={c.nombre}>{c.nombre}</option>
                ))}
              </select>
            </label>

            <label className="camp-campo">
              Tipo de objeto
              <select value={tipoObjeto} onChange={(e) => setTipoObjeto(e.target.value)}>
                {TIPOS_OBJETO.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </label>
          </div>

          {/* Atributos especificos por tipo (Historia no muestra nada extra) */}
          {tipoObjeto === "Arma" && (
            <div className="camp-bloque-checks">
              <strong>Atributos de Arma</strong>
              <div className="camp-grid-2">
                <label className="camp-campo">
                  Dano que inflige
                  <input type="text" value={danoArma} onChange={(e) => setDanoArma(e.target.value)} />
                </label>
                <label className="camp-campo">
                  Tipo de dano
                  <input type="text" value={tipoDano} onChange={(e) => setTipoDano(e.target.value)} />
                </label>
              </div>
            </div>
          )}

          {tipoObjeto === "Armadura" && (
            <div className="camp-bloque-checks">
              <strong>Atributos de Armadura</strong>
              <label className="camp-campo">
                Clase de Armadura (CA)
                <input type="text" value={caArmadura} onChange={(e) => setCaArmadura(e.target.value)} />
              </label>
            </div>
          )}

          {tipoObjeto === "Pocion" && (
            <div className="camp-bloque-checks">
              <strong>Atributos de Pocion</strong>
              <label className="camp-campo">
                Curacion o efecto
                <input
                  type="text"
                  placeholder="Ej. Cura 2d4+2 PG"
                  value={curacionEfecto}
                  onChange={(e) => setCuracionEfecto(e.target.value)}
                />
              </label>
            </div>
          )}

          {tipoObjeto === "Pergamino" && (
            <div className="camp-bloque-checks">
              <strong>Atributos de Pergamino</strong>
              <label className="camp-campo">
                Conjuro contenido y nivel
                <input
                  type="text"
                  placeholder="Ej. Bola de fuego (Nivel 3)"
                  value={conjuroPergamino}
                  onChange={(e) => setConjuroPergamino(e.target.value)}
                />
              </label>
            </div>
          )}

          <div className="camp-grid-4">
            <label className="camp-campo">
              Rareza
              <select value={rareza} onChange={(e) => setRareza(e.target.value)}>
                {RAREZAS.map((r) => <option key={r} value={r}>{r}</option>)}
              </select>
            </label>

            <label className="camp-campo">
              Peso (lb)
              <input
                type="number"
                step="0.1"
                min={0}
                value={pesoLb}
                onChange={(e) => setPesoLb(e.target.value)}
              />
            </label>

            <div className="camp-campo">
              <span>Valor monetario</span>
              <div className="obj-valor-divisa">
                <input
                  type="number"
                  step="0.5"
                  min={0}
                  value={valorCantidad}
                  onChange={(e) => setValorCantidad(e.target.value)}
                />
                <select value={divisa} onChange={(e) => setDivisa(e.target.value)}>
                  <option value="PC">PC (Cobre)</option>
                  <option value="PP">PP (Plata)</option>
                  <option value="PE">PE (Electro)</option>
                  <option value="PO">PO (Oro)</option>
                  <option value="PPT">PPT (Platino)</option>
                </select>
              </div>
            </div>

            <label className="camp-campo">
              Estatus
              <select value={estatus} onChange={(e) => setEstatus(e.target.value)}>
                <option value="Identificado">Identificado</option>
                <option value="Desconocido">Desconocido</option>
              </select>
            </label>
          </div>

          <div className="obj-equivalencias">
            <span>Equivalencia en divisas:</span>
            <strong>{equivalencias.PC} PC</strong>
            <strong>{equivalencias.PP} PP</strong>
            <strong>{equivalencias.PE} PE</strong>
            <strong>{equivalencias.PO} PO</strong>
            <strong>{equivalencias.PPT} PPT</strong>
          </div>

          <div className="camp-grid-2">
            <label className="camp-campo">
              Espacio de equipamiento
              <select
                value={espacioEquipamiento}
                onChange={(e) => setEspacioEquipamiento(e.target.value)}
              >
                {ESPACIOS_EQUIPAMIENTO.map((esp) => (
                  <option key={esp} value={esp}>{esp}</option>
                ))}
              </select>
            </label>

            <div className="camp-campo">
              <span>Propiedad de inventario</span>
              <label className="mapa-check-sonido obj-check-box">
                <input
                  type="checkbox"
                  checked={acumulable}
                  onChange={(e) => setAcumulable(e.target.checked)}
                />
                Acumulable (pociones, flechas, consumibles)
              </label>
            </div>
          </div>

          {/* Activacion y cargas */}
          <div className="camp-bloque-checks">
            <strong>Activacion y cargas</strong>
            <div className="camp-chips">
              {MODOS_ACTIVACION.map((m) => (
                <button
                  type="button"
                  key={m.id}
                  className={`camp-chip ${modoActivacion === m.id ? "activo" : ""}`}
                  title={m.desc}
                  onClick={() => setModoActivacion(m.id)}
                >
                  {m.id}
                </button>
              ))}
            </div>
            {modoActivacion === "Cargas" && (
              <div className="camp-grid-2">
                <label className="camp-campo">
                  Cargas maximas
                  <input
                    type="number"
                    min={1}
                    value={cargasMaximas}
                    onChange={(e) => setCargasMaximas(e.target.value)}
                  />
                </label>
                <label className="camp-campo">
                  Recuperacion de cargas
                  <input
                    type="text"
                    value={recuperacionCargas}
                    onChange={(e) => setRecuperacionCargas(e.target.value)}
                  />
                </label>
              </div>
            )}
          </div>

          {/* Bonificadores */}
          <div className="camp-bloque-checks">
            <strong>Bonificadores de habilidades / atributos</strong>
            <div className="camp-chips">
              {BONIFICADORES_OPCIONES.map((bono) => (
                <button
                  type="button"
                  key={bono}
                  className={`camp-chip ${bonificadores.includes(bono) ? "activo" : ""}`}
                  onClick={() => alternarBonificador(bono)}
                >
                  {bono}
                </button>
              ))}
            </div>
          </div>

          {/* Maldiciones como lista de etiquetas agregadas manualmente */}
          <div className="camp-bloque-checks">
            <div className="npc-combate-cab">
              <strong>Maldiciones (ocultas al jugador hasta usar Inspeccionar)</strong>
              {estaMaldito && <span className="etiqueta-estado iniciada">ESTA_MALDITO</span>}
            </div>
            <div className="obj-maldicion-entrada">
              <input
                type="text"
                placeholder="Ej. No puede soltar el arma, Desventaja en salvaciones de Sabiduria..."
                value={nuevaMaldicion}
                onChange={(e) => setNuevaMaldicion(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    agregarMaldicion();
                  }
                }}
              />
              <button type="button" className="hoja5e-btn-rojo" onClick={agregarMaldicion}>
                + Agregar
              </button>
            </div>
            {maldiciones.length > 0 && (
              <div className="camp-chips">
                {maldiciones.map((maldicion) => (
                  <span className="camp-chip advertencia activo obj-tag-maldicion" key={maldicion}>
                    {maldicion}
                    <button
                      type="button"
                      onClick={() => quitarMaldicion(maldicion)}
                      aria-label={`Quitar maldicion ${maldicion}`}
                    >
                      &times;
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          <label className="camp-campo">
            Descripcion general
            <textarea
              rows={2}
              placeholder="Apariencia, historia y notas del objeto..."
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
            />
          </label>

          <div className="camp-pie">
            <button type="button" className="boton-secundario" onClick={onCerrar}>
              Cancelar
            </button>
            <button type="submit" className="dnd-btn-forjar">
              {objetoInicial ? "GUARDAR CAMBIOS" : "GUARDAR EN EL COFRE"}
            </button>
          </div>
        </form>
      </article>
    </div>,
    document.body
  );
}
