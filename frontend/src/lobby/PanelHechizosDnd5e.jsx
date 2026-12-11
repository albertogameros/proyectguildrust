import { useState } from "react";
import { obtenerGruposCantripsPasivos } from "../../../src/CatalogosData/cantripsPasivos5e";

// Tabla oficial de espacios de conjuro D&D 5e para lanzadores completos (Mago, Bardo, Clerigo, Druida, Hechicero)
const ESPACIOS_LANZADOR_COMPLETO = {
  1:  [2, 0, 0, 0, 0, 0, 0, 0, 0],
  2:  [3, 0, 0, 0, 0, 0, 0, 0, 0],
  3:  [4, 2, 0, 0, 0, 0, 0, 0, 0],
  4:  [4, 3, 0, 0, 0, 0, 0, 0, 0],
  5:  [4, 3, 2, 0, 0, 0, 0, 0, 0],
  6:  [4, 3, 3, 0, 0, 0, 0, 0, 0],
  7:  [4, 3, 3, 1, 0, 0, 0, 0, 0],
  8:  [4, 3, 3, 2, 0, 0, 0, 0, 0],
  9:  [4, 3, 3, 3, 1, 0, 0, 0, 0],
  10: [4, 3, 3, 3, 2, 0, 0, 0, 0],
  11: [4, 3, 3, 3, 2, 1, 0, 0, 0],
  12: [4, 3, 3, 3, 2, 1, 0, 0, 0],
  13: [4, 3, 3, 3, 2, 1, 1, 0, 0],
  14: [4, 3, 3, 3, 2, 1, 1, 0, 0],
  15: [4, 3, 3, 3, 2, 1, 1, 1, 0],
  16: [4, 3, 3, 3, 2, 1, 1, 1, 0],
  17: [4, 3, 3, 3, 2, 1, 1, 1, 1],
  18: [4, 3, 3, 3, 3, 1, 1, 1, 1],
  19: [4, 3, 3, 3, 3, 2, 1, 1, 1],
  20: [4, 3, 3, 3, 3, 2, 2, 1, 1],
};

const COLUMNAS_NIVELES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8, 9],
];

export function calcularEspaciosPorNivel(nivelPersonaje, clase) {
  const nv = Math.max(1, Math.min(20, Number(nivelPersonaje) || 1));
  const esMedio = clase === "Paladin" || clase === "Explorador";
  const nivelEfectivo = esMedio ? (nv < 2 ? 0 : Math.ceil(nv / 2)) : nv;
  const fila = nivelEfectivo > 0 ? ESPACIOS_LANZADOR_COMPLETO[nivelEfectivo] : [0, 0, 0, 0, 0, 0, 0, 0, 0];

  const mapa = {};
  for (let n = 1; n <= 9; n += 1) {
    mapa[n] = { totales: fila[n - 1], gastados: 0 };
  }
  return mapa;
}

function nivelPersonajeParaDesbloquear(nivelConjuro, clase) {
  if (nivelConjuro === 0) return 1;
  if (clase === "Paladin" || clase === "Explorador") {
    return nivelConjuro <= 5 ? nivelConjuro * 4 - 2 : null;
  }
  return nivelConjuro * 2 - 1;
}

/**
 * Hoja tradicional de Trucos y Hechizos D&D 5e (Niveles 0 a 9 en 3 columnas).
 */
export default function PanelHechizosDnd5e({
  razaActual = "",
  claseActual,
  subclaseActual = "",
  nivelPersonaje,
  aptitudEtiqueta,
  modAptitudTexto,
  bonifCompTexto,
  cdSalvacion,
  bonifAtaqueTexto,
  datosIniciales,
  onGuardar,
}) {
  const [espacios, setEspacios] = useState(
    () => datosIniciales?.espacios || calcularEspaciosPorNivel(nivelPersonaje, claseActual)
  );
  const [conjurosPorNivel, setConjurosPorNivel] = useState(
    () =>
      datosIniciales?.conjurosPorNivel || {
        0: [],
        1: [],
        2: [],
        3: [],
        4: [],
        5: [],
        6: [],
        7: [],
        8: [],
        9: [],
      }
  );
  const [borradores, setBorradores] = useState({});
  const [mostrarCantripsPasivos, setMostrarCantripsPasivos] = useState(true);

  const gruposCantrips = obtenerGruposCantripsPasivos({
    raza: razaActual,
    clase: claseActual,
    subclase: subclaseActual,
  });

  const trucosActuales = conjurosPorNivel[0] || [];
  const nombresTrucosActuales = new Set(
    trucosActuales.map((t) => String(t.nombre || "").trim().toLowerCase())
  );

  function alternarTrucoPasivo(nombreTruco, grupo) {
    const clave = nombreTruco.trim().toLowerCase();
    if (nombresTrucosActuales.has(clave)) {
      setConjurosPorNivel((prev) => ({
        ...prev,
        0: (prev[0] || []).filter(
          (item) => String(item.nombre || "").trim().toLowerCase() !== clave
        ),
      }));
      return;
    }

    // Si el grupo tiene limite de seleccion de opciones, verificar cuantos ya estan elegidos
    if (grupo && grupo.cantidad > 0 && grupo.opciones.includes(nombreTruco)) {
      const elegidosDelGrupo = grupo.opciones.filter((op) =>
        nombresTrucosActuales.has(op.trim().toLowerCase())
      );
      if (elegidosDelGrupo.length >= grupo.cantidad) {
        return;
      }
    }

    setConjurosPorNivel((prev) => ({
      ...prev,
      0: [
        ...(prev[0] || []),
        {
          id: `truco-pasivo-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          nombre: nombreTruco,
          preparado: true,
        },
      ],
    }));
  }

  function deshacerGrupoCantrips(grupo) {
    const todosDelGrupo = new Set(
      [...(grupo.fijos || []), ...(grupo.opciones || [])].map((n) => n.trim().toLowerCase())
    );
    setConjurosPorNivel((prev) => ({
      ...prev,
      0: (prev[0] || []).filter(
        (item) => !todosDelGrupo.has(String(item.nombre || "").trim().toLowerCase())
      ),
    }));
  }

  function restablecerEspaciosOficiales() {
    setEspacios(calcularEspaciosPorNivel(nivelPersonaje, claseActual));
  }

  function actualizarEspacio(nivel, campo, valor) {
    setEspacios((prev) => {
      const actual = prev[nivel] || { totales: 0, gastados: 0 };
      const limpio = Math.max(0, Math.min(9, Number(valor) || 0));
      const nuevo = { ...actual, [campo]: limpio };
      if (nuevo.gastados > nuevo.totales) {
        nuevo.gastados = nuevo.totales;
      }
      return { ...prev, [nivel]: nuevo };
    });
  }

  function agregarConjuro(evento, nivel) {
    evento.preventDefault();
    const texto = (borradores[nivel] || "").trim();
    if (!texto) return;

    setConjurosPorNivel((prev) => ({
      ...prev,
      [nivel]: [
        ...(prev[nivel] || []),
        { id: `conj-${nivel}-${Date.now()}`, nombre: texto, preparado: nivel === 0 },
      ],
    }));
    setBorradores((prev) => ({ ...prev, [nivel]: "" }));
  }

  function alternarPreparado(nivel, id) {
    setConjurosPorNivel((prev) => ({
      ...prev,
      [nivel]: (prev[nivel] || []).map((c) =>
        c.id === id ? { ...c, preparado: !c.preparado } : c
      ),
    }));
  }

  function eliminarConjuro(nivel, id) {
    setConjurosPorNivel((prev) => ({
      ...prev,
      [nivel]: (prev[nivel] || []).filter((c) => c.id !== id),
    }));
  }

  return (
    <section className="hoja5e-panel hoja5e-tab-cuerpo">
      <div className="hechizos-cabecera-top">
        <span className="badge-oscuro">Clase lanzadora: {claseActual} (Nv. {nivelPersonaje})</span>
        <button
          type="button"
          className="hoja5e-btn-cafe"
          onClick={restablecerEspaciosOficiales}
        >
          RESTABLECER ESPACIOS D&amp;D 5E
        </button>
      </div>

      <div className="hoja5e-magia-resumen">
        <div>
          <span>Aptitud Mágica</span>
          <strong>{aptitudEtiqueta}</strong>
          <small>Modificador {modAptitudTexto}</small>
        </div>
        <div>
          <span>CD Tirada de Salvación</span>
          <strong>{cdSalvacion}</strong>
          <small>8 + Comp. ({bonifCompTexto}) {modAptitudTexto}</small>
        </div>
        <div>
          <span>Bonif. Ataque de Conjuros</span>
          <strong>{bonifAtaqueTexto}</strong>
          <small>Comp. ({bonifCompTexto}) {modAptitudTexto}</small>
        </div>
      </div>

      {/* Rejilla oficial de 3 columnas: (0,1,2) | (3,4,5) | (6,7,8,9) */}
      {gruposCantrips.length > 0 && (
        <section className="cantrips-pasivos-panel" aria-label="Cantrips pasivos recomendados">
          <header className="cantrips-pasivos-cab">
            <strong>CANTRIPS / TRUCOS PASIVOS (RAZA, CLASE Y SUBCLASE)</strong>
            <button
              type="button"
              className="hoja5e-btn-mini"
              onClick={() => setMostrarCantripsPasivos((prev) => !prev)}
            >
              {mostrarCantripsPasivos ? "Ocultar" : "Mostrar"}
            </button>
          </header>

          {mostrarCantripsPasivos && (
            <div className="cantrips-pasivos-grupos">
              {gruposCantrips.map((grupo) => {
                const elegidosOpciones = (grupo.opciones || []).filter((op) =>
                  nombresTrucosActuales.has(op.trim().toLowerCase())
                );
                const algunoDelGrupoActivo =
                  elegidosOpciones.length > 0 ||
                  (grupo.fijos || []).some((f) =>
                    nombresTrucosActuales.has(f.trim().toLowerCase())
                  );

                return (
                  <div className="cantrips-pasivos-grupo" key={grupo.id}>
                    <div className="cantrips-grupo-cab">
                      <div>
                        <span className="cantrips-origen-badge">{grupo.origen}</span>
                        <strong>{grupo.titulo}</strong>
                        {grupo.cantidad > 0 && (
                          <span>
                            {" "}
                            · Elige {elegidosOpciones.length}/{grupo.cantidad}
                          </span>
                        )}
                      </div>
                      {algunoDelGrupoActivo && (
                        <button
                          type="button"
                          className="hoja5e-btn-mini"
                          onClick={() => deshacerGrupoCantrips(grupo)}
                        >
                          Deshacer
                        </button>
                      )}
                    </div>

                    <div className="cantrips-opciones-lista">
                      {(grupo.fijos || []).map((fijo) => {
                        const activo = nombresTrucosActuales.has(fijo.trim().toLowerCase());
                        return (
                          <button
                            type="button"
                            key={`fijo-${fijo}`}
                            className={`cantrip-opcion-btn ${activo ? "activo" : ""}`}
                            onClick={() => alternarTrucoPasivo(fijo, grupo)}
                          >
                            {activo ? "Asignado: " : "+ Asignar: "}
                            {fijo}
                          </button>
                        );
                      })}

                      {(grupo.opciones || []).map((opcion) => {
                        const activo = nombresTrucosActuales.has(opcion.trim().toLowerCase());
                        const limiteAlcanzado =
                          !activo &&
                          grupo.cantidad > 0 &&
                          elegidosOpciones.length >= grupo.cantidad;
                        return (
                          <button
                            type="button"
                            key={`op-${opcion}`}
                            className={`cantrip-opcion-btn ${activo ? "activo" : ""}`}
                            disabled={limiteAlcanzado}
                            onClick={() => alternarTrucoPasivo(opcion, grupo)}
                          >
                            {opcion}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      <div className="hechizos-columnas">
        {COLUMNAS_NIVELES.map((columna, idxCol) => (
          <div className="hechizos-columna" key={idxCol}>
            {columna.map((nivelConjuro) => {
              const esTruco = nivelConjuro === 0;
              const nivelDesbloqueo = nivelPersonajeParaDesbloquear(nivelConjuro, claseActual);
              const desbloqueado =
                esTruco || (nivelDesbloqueo !== null && nivelPersonaje >= nivelDesbloqueo);
              const lista = conjurosPorNivel[nivelConjuro] || [];
              const slot = espacios[nivelConjuro] || { totales: 0, gastados: 0 };

              return (
                <div
                  className={`hechizo-nivel-card ${desbloqueado ? "desbloqueado" : "bloqueado"}`}
                  key={nivelConjuro}
                >
                  <header className="hechizo-nivel-cab">
                    <span className="hechizo-nivel-num">{nivelConjuro}</span>
                    {esTruco ? (
                      <div className="hechizo-nivel-titulo">
                        <strong>TRUCOS</strong>
                        <small>A voluntad</small>
                      </div>
                    ) : (
                      <div className="hechizo-espacios-barra">
                        <label>
                          Tot.
                          <input
                            type="number"
                            min={0}
                            max={9}
                            value={slot.totales}
                            onChange={(e) =>
                              actualizarEspacio(nivelConjuro, "totales", e.target.value)
                            }
                          />
                        </label>
                        <label>
                          Gast.
                          <input
                            type="number"
                            min={0}
                            max={slot.totales}
                            value={slot.gastados}
                            onChange={(e) =>
                              actualizarEspacio(nivelConjuro, "gastados", e.target.value)
                            }
                          />
                        </label>
                      </div>
                    )}
                  </header>

                  {!desbloqueado && (
                    <p className="hechizo-aviso-bloqueo">
                      {nivelDesbloqueo
                        ? `Se desbloquea en Nv. ${nivelDesbloqueo}`
                        : "No disponible para esta clase"}
                    </p>
                  )}

                  <ul className="hechizo-lista">
                    {lista.length === 0 ? (
                      <li className="hechizo-vacio">Sin conjuros registrados</li>
                    ) : (
                      lista.map((conj) => (
                        <li key={conj.id} className="hechizo-fila">
                          <button
                            type="button"
                            className="hechizo-prep-btn"
                            onClick={() => alternarPreparado(nivelConjuro, conj.id)}
                            title={conj.preparado ? "Preparado" : "Marcar como preparado"}
                          >
                            <i className={conj.preparado ? "punto activo" : "punto"} />
                            <span>{conj.nombre}</span>
                          </button>
                          <button
                            type="button"
                            className="hechizo-quitar"
                            onClick={() => eliminarConjuro(nivelConjuro, conj.id)}
                            aria-label={`Quitar ${conj.nombre}`}
                          >
                            &times;
                          </button>
                        </li>
                      ))
                    )}
                  </ul>

                  <form
                    className="hechizo-agregar-form"
                    onSubmit={(e) => agregarConjuro(e, nivelConjuro)}
                  >
                    <input
                      type="text"
                      placeholder={esTruco ? "Anadir truco..." : `Anadir conjuro nv. ${nivelConjuro}...`}
                      value={borradores[nivelConjuro] || ""}
                      onChange={(e) =>
                        setBorradores((prev) => ({ ...prev, [nivelConjuro]: e.target.value }))
                      }
                    />
                    <button type="submit">+</button>
                  </form>
                </div>
              );
            })}
          </div>
        ))}
      </div>

      <div className="hoja5e-pie-guardar">
        <button
          type="button"
          className="hoja5e-btn-cafe"
          onClick={() => onGuardar({ espacios, conjurosPorNivel })}
        >
          GUARDAR TRUCOS, HECHIZOS Y ESPACIOS
        </button>
      </div>
    </section>
  );
}
