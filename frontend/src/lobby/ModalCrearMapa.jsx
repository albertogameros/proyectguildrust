import { useRef, useState } from "react";
import { createPortal } from "react-dom";
import ImagenProyecto, { guardarImagenProyecto } from "../componentes/ImagenProyecto";
import "./modalCrearMapa.scss";

const TIPOS_MAPA = ["Escenografia", "Combate", "Otros"];

const EFECTOS_AMBIENTALES = [
  "Neblina",
  "Lluvia",
  "Polvo en suspension",
  "Nieve",
  "Cenizas y brasas",
  "Luz de antorchas",
  "Oscuridad magica",
  "Tormenta electrica",
];

const SONIDOS_AMBIENTALES = [
  "Viento en cripta",
  "Lluvia intensa",
  "Taberna animada",
  "Fuego crepitante",
  "Bosque nocturno",
  "Tension de combate",
];

const ZOOM_MIN = 0.5;
const ZOOM_MAX = 8.0;
const PASO_ZOOM = 0.5;

function ajustarZoom(valor) {
  const redondeado = Math.round(valor / PASO_ZOOM) * PASO_ZOOM;
  return Math.max(ZOOM_MIN, Math.min(ZOOM_MAX, Number(redondeado.toFixed(1))));
}

function renderizarPlaceholderTipoNpc(tipoCriatura = "", categoriaNpc = "civil") {
  const tipo = tipoCriatura.toLowerCase();
  if (tipo.includes("no muerto") || tipo.includes("infernal")) {
    return (
      <svg viewBox="0 0 24 24" className="ficha-npc-placeholder" aria-hidden="true">
        <circle cx="12" cy="10" r="6" fill="none" stroke="currentColor" strokeWidth="2" />
        <circle cx="9.5" cy="9.5" r="1.2" fill="currentColor" />
        <circle cx="14.5" cy="9.5" r="1.2" fill="currentColor" />
        <path d="M9 17h6" stroke="currentColor" strokeWidth="2" />
      </svg>
    );
  }
  if (tipo.includes("bestia") || tipo.includes("dragon") || tipo.includes("monstruosidad")) {
    return (
      <svg viewBox="0 0 24 24" className="ficha-npc-placeholder" aria-hidden="true">
        <path d="M5 17L9 7l3 4 3-4 4 10H5z" fill="none" stroke="currentColor" strokeWidth="2" />
      </svg>
    );
  }
  if (categoriaNpc === "combate") {
    return (
      <svg viewBox="0 0 24 24" className="ficha-npc-placeholder" aria-hidden="true">
        <path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6l7-3z" fill="none" stroke="currentColor" strokeWidth="2" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className="ficha-npc-placeholder" aria-hidden="true">
      <circle cx="12" cy="8" r="3.5" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M5 19c0-3.5 3-5.5 7-5.5s7 2 7 5.5" fill="none" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}

export default function ModalCrearMapa({
  mapaInicial = null,
  campanias = [],
  npcsDisponibles = [],
  onGuardar,
  onCerrar,
}) {
  const [nombre, setNombre] = useState(mapaInicial?.nombre || "");
  const [campania, setCampania] = useState(
    mapaInicial?.campania || campanias[0]?.nombre || "Sin campania"
  );
  const [tipoMapa, setTipoMapa] = useState(mapaInicial?.tipoMapa || "Escenografia");
  const [imagenUrl, setImagenUrl] = useState(mapaInicial?.imagenUrl || "");
  const [nombreArchivo, setNombreArchivo] = useState("Ninguna imagen seleccionada");
  const [descripcion, setDescripcion] = useState(mapaInicial?.descripcion || "");
  const [efectosAmbientales, setEfectosAmbientales] = useState(
    mapaInicial?.efectosAmbientales || []
  );
  const [habilitarPanelSonido, setHabilitarPanelSonido] = useState(
    mapaInicial?.habilitarPanelSonido ?? false
  );
  const [sonidosAmbientales, setSonidosAmbientales] = useState(
    mapaInicial?.sonidosAmbientales || []
  );
  const [npcsEnMapa, setNpcsEnMapa] = useState(mapaInicial?.npcsEnMapa || []);
  const [objetosEnMapa, setObjetosEnMapa] = useState(mapaInicial?.objetosEnMapa || []);
  const [arrastrandoId, setArrastrandoId] = useState(null);
  const [zoom, setZoom] = useState(1.0);
  const [rotacion, setRotacion] = useState(mapaInicial?.rotacion || 0);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [arrastrandoMapa, setArrastrandoMapa] = useState(false);
  const [pantallaCompleta, setPantallaCompleta] = useState(false);
  const [menuRadial, setMenuRadial] = useState(null);
  const [menuRadialMapa, setMenuRadialMapa] = useState(null);
  const [avisoEvento, setAvisoEvento] = useState("");

  const lienzoRef = useRef(null);
  const inicioPanRef = useRef(null);
  const distanciaPellizcoRef = useRef(null);
  const zoomInicialPellizcoRef = useRef(1.0);

  function alternarEnLista(lista, setLista, valor) {
    setLista((prev) =>
      prev.includes(valor) ? prev.filter((item) => item !== valor) : [...prev, valor]
    );
  }

  function manejarSubidaImagen(evento) {
    const archivo = evento.target.files?.[0];
    if (!archivo) return;
    setNombreArchivo(archivo.name);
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

  function agregarNpcAlMapa(npc) {
    if (npcsEnMapa.some((n) => n.npcId === npc.id)) return;
    setNpcsEnMapa((prev) => [
      ...prev,
      {
        npcId: npc.id,
        nombre: npc.nombre,
        imagenUrl: npc.imagenUrl || "",
        tipoCriatura: npc.tipoCriatura || "Humanoide",
        categoriaNpc: npc.categoriaNpc || "civil",
        x: 50,
        y: 50,
        oculto: false,
      },
    ]);
  }

  function quitarNpcDelMapa(npcId) {
    setNpcsEnMapa((prev) => prev.filter((n) => n.npcId !== npcId));
  }

  function alternarOcultoNpc(npcId) {
    setNpcsEnMapa((prev) =>
      prev.map((n) => (n.npcId === npcId ? { ...n, oculto: !n.oculto } : n))
    );
  }

  function moverFichaEnLienzo(evento) {
    if (!arrastrandoId || !lienzoRef.current) return;
    const rect = lienzoRef.current.getBoundingClientRect();
    const x = Math.max(4, Math.min(96, ((evento.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(6, Math.min(94, ((evento.clientY - rect.top) / rect.height) * 100));
    setNpcsEnMapa((prev) =>
      prev.map((n) =>
        n.npcId === arrastrandoId
          ? { ...n, x: Number(x.toFixed(1)), y: Number(y.toFixed(1)) }
          : n
      )
    );
  }

  function manejarWheelZoom(evento) {
    evento.preventDefault();
    const delta = evento.deltaY < 0 ? PASO_ZOOM : -PASO_ZOOM;
    setZoom((z) => ajustarZoom(z + delta));
  }

  function distanciaEntreDedos(toques) {
    const dx = toques[0].clientX - toques[1].clientX;
    const dy = toques[0].clientY - toques[1].clientY;
    return Math.hypot(dx, dy);
  }

  function manejarTouchStart(evento) {
    if (evento.touches.length === 2) {
      distanciaPellizcoRef.current = distanciaEntreDedos(evento.touches);
      zoomInicialPellizcoRef.current = zoom;
    }
  }

  function manejarTouchMove(evento) {
    if (evento.touches.length === 2 && distanciaPellizcoRef.current) {
      evento.preventDefault();
      const distanciaActual = distanciaEntreDedos(evento.touches);
      const factor = distanciaActual / distanciaPellizcoRef.current;
      setZoom(ajustarZoom(zoomInicialPellizcoRef.current * factor));
    }
  }

  function manejarTouchEnd() {
    distanciaPellizcoRef.current = null;
  }

  function rotarMapa(grados) {
    setRotacion((prev) => (prev + grados + 360) % 360);
  }

  function iniciarPanMapa(evento) {
    if (evento.button !== 0 || arrastrandoId) return;
    setMenuRadial(null);
    setMenuRadialMapa(null);
    setArrastrandoMapa(true);
    inicioPanRef.current = {
      mouseX: evento.clientX,
      mouseY: evento.clientY,
      panX: pan.x,
      panY: pan.y,
    };
  }

  function moverPanMapa(evento) {
    if (arrastrandoId) {
      moverFichaEnLienzo(evento);
      return;
    }
    if (!arrastrandoMapa || !inicioPanRef.current) return;
    const dx = evento.clientX - inicioPanRef.current.mouseX;
    const dy = evento.clientY - inicioPanRef.current.mouseY;
    setPan({
      x: inicioPanRef.current.panX + dx,
      y: inicioPanRef.current.panY + dy,
    });
  }

  function terminarArrastre() {
    setArrastrandoId(null);
    setArrastrandoMapa(false);
    inicioPanRef.current = null;
  }

  function abrirMenuRadial(evento, npc) {
    evento.preventDefault();
    evento.stopPropagation();
    setMenuRadialMapa(null);
    setMenuRadial({
      npc,
      x: evento.clientX,
      y: evento.clientY,
    });
  }

  function abrirMenuRadialMapa(evento) {
    evento.preventDefault();
    if (!lienzoRef.current) return;
    const rect = lienzoRef.current.getBoundingClientRect();
    const coordX = Math.max(4, Math.min(96, ((evento.clientX - rect.left) / rect.width) * 100));
    const coordY = Math.max(6, Math.min(94, ((evento.clientY - rect.top) / rect.height) * 100));
    setMenuRadial(null);
    setMenuRadialMapa({
      x: evento.clientX,
      y: evento.clientY,
      coordX: Number(coordX.toFixed(1)),
      coordY: Number(coordY.toFixed(1)),
    });
  }

  function invocarNpcEnPunto(coordX, coordY) {
    const base = listaNpcsParaElegir[npcsEnMapa.length % listaNpcsParaElegir.length];
    setNpcsEnMapa((prev) => [
      ...prev,
      {
        npcId: `${base.id}-${Date.now()}`,
        nombre: base.nombre,
        imagenUrl: base.imagenUrl || "",
        tipoCriatura: base.tipoCriatura || "Humanoide",
        categoriaNpc: base.categoriaNpc || "civil",
        x: coordX,
        y: coordY,
        oculto: false,
      },
    ]);
    setMenuRadialMapa(null);
  }

  function agregarObjetoEnPunto(coordX, coordY) {
    setObjetosEnMapa((prev) => [
      ...prev,
      {
        id: `obj-mapa-${Date.now()}`,
        nombre: `Objeto #${prev.length + 1}`,
        x: coordX,
        y: coordY,
      },
    ]);
    setMenuRadialMapa(null);
  }

  function duplicarNpcEnMapa(npc) {
    setNpcsEnMapa((prev) => [
      ...prev,
      {
        ...npc,
        npcId: `${npc.npcId}-copia-${Date.now()}`,
        x: Math.min(94, Number((npc.x + 4).toFixed(1))),
        y: Math.min(92, Number((npc.y + 4).toFixed(1))),
      },
    ]);
    setMenuRadial(null);
  }

  function manejarEnvio(evento) {
    evento.preventDefault();
    onGuardar({
      nombre: nombre.trim(),
      campania,
      tipoMapa,
      imagenUrl,
      descripcion: descripcion.trim(),
      efectosAmbientales,
      habilitarPanelSonido,
      sonidosAmbientales: habilitarPanelSonido ? sonidosAmbientales : [],
      npcsEnMapa: tipoMapa === "Combate" ? npcsEnMapa : [],
      objetosEnMapa,
      rotacion,
    });
  }

  const listaNpcsParaElegir = npcsDisponibles.filter((npc) => {
    const campaniaNpc =
      typeof npc.campania === "string" ? npc.campania : npc.campania?.nombre || "";
    return campaniaNpc === campania;
  });

  return createPortal(
    <div className="modal-fondo">
      <article
        className="modal-mapa-panel"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Creacion de mapa"
      >
        <header className="camp-cabecera">
          <div>
            <h3>{mapaInicial ? "EDITAR MAPA" : "CREACION DE MAPA"}</h3>
            <small>Sube una imagen en alta resolucion, configura ambiente y acomoda los NPCs.</small>
          </div>
          <button type="button" className="dnd-cerrar" onClick={onCerrar} aria-label="Cerrar">
            &times;
          </button>
        </header>

        <form className="camp-formulario" onSubmit={manejarEnvio}>
          <div className="camp-grid-3">
            <label className="camp-campo">
              Nombre del mapa
              <input
                type="text"
                placeholder="Ej. Cripta de los Susurros"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                required
              />
            </label>

            <label className="camp-campo">
              Campania asociada
              <select value={campania} onChange={(e) => setCampania(e.target.value)}>
                {campanias.length > 0 ? (
                  campanias.map((c) => (
                    <option key={c.id} value={c.nombre}>{c.nombre}</option>
                  ))
                ) : (
                  <option value="Sin campania">Sin campania</option>
                )}
              </select>
            </label>

            <label className="camp-campo">
              Tipo de mapa
              <select value={tipoMapa} onChange={(e) => setTipoMapa(e.target.value)}>
                {TIPOS_MAPA.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </label>
          </div>

          <div className="camp-grid-2">
            <div className="camp-campo">
              <span>Imagen del mapa (alta resolucion)</span>
              <label className="dnd-subir-archivo">
                <span>Subir imagen</span>
                <small>{nombreArchivo}</small>
                <input type="file" accept="image/*" onChange={manejarSubidaImagen} />
              </label>
            </div>

            <label className="camp-campo">
              O ruta / URL de imagen
              <input
                type="text"
                placeholder="https://... o assets/mapas/cripta.png"
                value={imagenUrl.startsWith("data:") ? "" : imagenUrl}
                onChange={(e) => setImagenUrl(e.target.value)}
              />
            </label>
          </div>

          <label className="camp-campo">
            Descripcion
            <textarea
              rows={2}
              placeholder="Detalles visuales, puntos de interes y notas del DM..."
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
            />
          </label>

          {/* Efectos ambientales */}
          <div className="camp-bloque-checks">
            <strong>Efectos ambientales por defecto</strong>
            <div className="camp-chips">
              {EFECTOS_AMBIENTALES.map((efecto) => (
                <button
                  type="button"
                  key={efecto}
                  className={`camp-chip ${efectosAmbientales.includes(efecto) ? "activo" : ""}`}
                  onClick={() => alternarEnLista(efectosAmbientales, setEfectosAmbientales, efecto)}
                >
                  {efecto}
                </button>
              ))}
            </div>
          </div>

          {/* Efectos de sonido */}
          <div className="camp-bloque-checks">
            <label className="mapa-check-sonido">
              <input
                type="checkbox"
                checked={habilitarPanelSonido}
                onChange={(e) => setHabilitarPanelSonido(e.target.checked)}
              />
              <strong>Habilitar panel de sonido para este mapa</strong>
            </label>

            {habilitarPanelSonido && (
              <div className="camp-chips">
                {SONIDOS_AMBIENTALES.map((sonido) => (
                  <button
                    type="button"
                    key={sonido}
                    className={`camp-chip ${sonidosAmbientales.includes(sonido) ? "activo" : ""}`}
                    onClick={() => alternarEnLista(sonidosAmbientales, setSonidosAmbientales, sonido)}
                  >
                    {sonido}
                  </button>
                ))}
              </div>
            )}
          </div>

          {tipoMapa === "Combate" ? (
          /* NPCs precargados y acomodo grafico */
          <div className="camp-bloque-checks">
            <strong>NPCs precargados y acomodo en el mapa</strong>
            <div className="mapa-npcs-selector">
              {listaNpcsParaElegir.length === 0 ? (
                <p className="crud-vacio">
                  No hay NPCs registrados en la campania &quot;{campania}&quot;.
                </p>
              ) : (
                listaNpcsParaElegir.map((npc) => {
                  const yaAgregado = npcsEnMapa.some((n) => n.npcId === npc.id);
                  return (
                    <button
                      type="button"
                      key={npc.id}
                      className={`camp-chip ${yaAgregado ? "activo" : ""}`}
                      onClick={() =>
                        yaAgregado ? quitarNpcDelMapa(npc.id) : agregarNpcAlMapa(npc)
                      }
                    >
                      {yaAgregado ? "✓ " : "+ "}
                      {npc.nombre}
                    </button>
                  );
                })
              )}
            </div>

            <div className={pantallaCompleta ? "mapa-pantalla-completa-wrap" : ""}>
              <div className="mapa-controles-vista">
                <div className="mapa-grupo-ctrl">
                  <span>Zoom (scroll / pellizco):</span>
                  <button type="button" onClick={() => setZoom((z) => ajustarZoom(z - PASO_ZOOM))}>
                    -
                  </button>
                  <strong>x{zoom.toFixed(1)}</strong>
                  <button type="button" onClick={() => setZoom((z) => ajustarZoom(z + PASO_ZOOM))}>
                    +
                  </button>
                  <button type="button" onClick={() => { setZoom(1.0); setPan({ x: 0, y: 0 }); }}>
                    x1.0
                  </button>
                </div>
                <div className="mapa-grupo-ctrl">
                  <span>Rotacion:</span>
                  <button type="button" onClick={() => rotarMapa(-90)}>-90°</button>
                  <strong>{rotacion}°</strong>
                  <button type="button" onClick={() => rotarMapa(90)}>+90°</button>
                  <button type="button" onClick={() => setRotacion(0)}>0°</button>
                  <button
                    type="button"
                    onClick={() => setPantallaCompleta((v) => !v)}
                    title={pantallaCompleta ? "Salir de pantalla completa" : "Ampliar mapa a pantalla completa"}
                  >
                    {pantallaCompleta ? "Salir pantalla completa" : "Pantalla completa"}
                  </button>
                </div>
              </div>

              {avisoEvento && (
                <p className="mapa-aviso-evento">{avisoEvento}</p>
              )}

              <div
                className={`mapa-visor-scroll ${arrastrandoMapa ? "arrastrando" : ""} ${
                  pantallaCompleta ? "en-pantalla-completa" : ""
                }`}
                onWheel={manejarWheelZoom}
                onTouchStart={manejarTouchStart}
                onTouchMove={manejarTouchMove}
                onTouchEnd={manejarTouchEnd}
                onPointerDown={iniciarPanMapa}
                onPointerMove={moverPanMapa}
                onPointerUp={terminarArrastre}
                onPointerLeave={terminarArrastre}
                onContextMenu={abrirMenuRadialMapa}
              >
                <div
                  ref={lienzoRef}
                  className="mapa-lienzo-interactivo"
                  style={{ transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})` }}
                >
                  <div
                    className="mapa-capa-imagen"
                    style={{ transform: `rotate(${rotacion}deg)` }}
                  >
                    {imagenUrl ? (
                      <ImagenProyecto src={imagenUrl} alt="Vista previa del mapa" className="mapa-lienzo-img" />
                    ) : (
                      <div className="mapa-lienzo-vacio">
                        Sube una imagen del mapa o haz clic derecho en el lienzo para invocar NPCs u objetos
                      </div>
                    )}
                  </div>

                  {/* Capa de fichas independiente de la rotacion para que NPCs/jugadores mantengan su posicion */}
                  <div className="mapa-capa-fichas">
                    {npcsEnMapa.map((npc) => (
                      <div
                        key={npc.npcId}
                        className={`ficha-npc-mapa ${npc.oculto ? "oculto" : ""}`}
                        style={{ left: `${npc.x}%`, top: `${npc.y}%` }}
                        onPointerDown={(e) => {
                          if (e.button !== 0) return;
                          e.stopPropagation();
                          setMenuRadial(null);
                          setMenuRadialMapa(null);
                          setArrastrandoId(npc.npcId);
                        }}
                        onContextMenu={(e) => abrirMenuRadial(e, npc)}
                        title={`${npc.nombre} (${npc.x}%, ${npc.y}%) - Clic derecho para menu radial`}
                      >
                        <span className="ficha-npc-nombre">{npc.nombre}</span>
                        <div className="ficha-npc-circulo">
                          {npc.imagenUrl ? (
                            <ImagenProyecto src={npc.imagenUrl} alt={npc.nombre} draggable={false} />
                          ) : (
                            renderizarPlaceholderTipoNpc(npc.tipoCriatura, npc.categoriaNpc)
                          )}
                          <span className="ficha-capa-protectora" aria-hidden="true" />
                        </div>
                      </div>
                    ))}

                    {objetosEnMapa.map((obj) => (
                      <div
                        key={obj.id}
                        className="ficha-objeto-mapa"
                        style={{ left: `${obj.x}%`, top: `${obj.y}%` }}
                        title={`${obj.nombre} (${obj.x}%, ${obj.y}%)`}
                      >
                        <span>OBJ</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Menu contextual radial en el mapa (clic derecho en el fondo) */}
            {menuRadialMapa && (
              <div
                className="menu-radial-ficha"
                style={{ left: `${menuRadialMapa.x}px`, top: `${menuRadialMapa.y}px` }}
                onClick={(e) => e.stopPropagation()}
                role="menu"
                aria-label="Acciones del mapa"
              >
                <span className="radial-centro">+</span>

                <button
                  type="button"
                  className="radial-btn radial-norte"
                  title="Invocar NPC aqui"
                  onClick={() => invocarNpcEnPunto(menuRadialMapa.coordX, menuRadialMapa.coordY)}
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <circle cx="12" cy="8" r="4" fill="none" stroke="currentColor" strokeWidth="2" />
                    <path d="M4 20c0-4 4-6 8-6s8 2 8 6" fill="none" stroke="currentColor" strokeWidth="2" />
                  </svg>
                </button>

                <button
                  type="button"
                  className="radial-btn radial-este"
                  title="Agregar objeto aqui"
                  onClick={() => agregarObjetoEnPunto(menuRadialMapa.coordX, menuRadialMapa.coordY)}
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <rect x="4" y="8" width="16" height="12" rx="2" fill="none" stroke="currentColor" strokeWidth="2" />
                    <path d="M8 8V6a4 4 0 0 1 8 0v2" fill="none" stroke="currentColor" strokeWidth="2" />
                  </svg>
                </button>

                <button
                  type="button"
                  className="radial-btn radial-oeste"
                  title="Otros eventos (proximamente)"
                  onClick={() => {
                    setAvisoEvento(
                      `Punto de evento marcado en (${menuRadialMapa.coordX}%, ${menuRadialMapa.coordY}%). Otros eventos se agregaran proximamente.`
                    );
                    setMenuRadialMapa(null);
                  }}
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <polygon points="12,2 15,9 22,9 16,14 18,21 12,17 6,21 8,14 2,9 9,9" fill="none" stroke="currentColor" strokeWidth="2" />
                  </svg>
                </button>
              </div>
            )}

            {/* Menu contextual radial con iconos (clic derecho en ficha) */}
            {menuRadial && (
              <div
                className="menu-radial-ficha"
                style={{ left: `${menuRadial.x}px`, top: `${menuRadial.y}px` }}
                onClick={(e) => e.stopPropagation()}
                role="menu"
                aria-label={`Acciones para ${menuRadial.npc.nombre}`}
              >
                <span className="radial-centro" title={menuRadial.npc.nombre}>
                  {menuRadial.npc.nombre.slice(0, 2).toUpperCase()}
                </span>

                <button
                  type="button"
                  className="radial-btn radial-norte"
                  title={menuRadial.npc.oculto ? "Hacer visible" : "Ocultar (Emboscada)"}
                  onClick={() => {
                    alternarOcultoNpc(menuRadial.npc.npcId);
                    setMenuRadial(null);
                  }}
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z" fill="none" stroke="currentColor" strokeWidth="2" />
                    <circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" strokeWidth="2" />
                    {menuRadial.npc.oculto && <line x1="3" y1="3" x2="21" y2="21" stroke="currentColor" strokeWidth="2" />}
                  </svg>
                </button>

                <button
                  type="button"
                  className="radial-btn radial-este"
                  title="Duplicar ficha"
                  onClick={() => duplicarNpcEnMapa(menuRadial.npc)}
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <rect x="8" y="8" width="12" height="12" rx="2" fill="none" stroke="currentColor" strokeWidth="2" />
                    <path d="M4 16V6a2 2 0 0 1 2-2h10" fill="none" stroke="currentColor" strokeWidth="2" />
                  </svg>
                </button>

                <button
                  type="button"
                  className="radial-btn radial-sur"
                  title="Centrar vista en mapa"
                  onClick={() => {
                    setPan({ x: 0, y: 0 });
                    setMenuRadial(null);
                  }}
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <circle cx="12" cy="12" r="6" fill="none" stroke="currentColor" strokeWidth="2" />
                    <line x1="12" y1="2" x2="12" y2="6" stroke="currentColor" strokeWidth="2" />
                    <line x1="12" y1="18" x2="12" y2="22" stroke="currentColor" strokeWidth="2" />
                    <line x1="2" y1="12" x2="6" y2="12" stroke="currentColor" strokeWidth="2" />
                    <line x1="18" y1="12" x2="22" y2="12" stroke="currentColor" strokeWidth="2" />
                  </svg>
                </button>

                <button
                  type="button"
                  className="radial-btn radial-oeste peligro"
                  title="Quitar ficha del mapa"
                  onClick={() => {
                    quitarNpcDelMapa(menuRadial.npc.npcId);
                    setMenuRadial(null);
                  }}
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14" fill="none" stroke="currentColor" strokeWidth="2" />
                  </svg>
                </button>
              </div>
            )}

            {npcsEnMapa.length > 0 && (
              <ul className="mapa-npcs-lista">
                {npcsEnMapa.map((npc) => (
                  <li key={npc.npcId}>
                    <span>
                      <strong>{npc.nombre}</strong> — Coordenadas ({npc.x}%, {npc.y}%)
                    </span>
                    <div className="mapa-npc-acciones">
                      <button
                        type="button"
                        className={`camp-chip advertencia ${npc.oculto ? "activo" : ""}`}
                        onClick={() => alternarOcultoNpc(npc.npcId)}
                      >
                        {npc.oculto ? "Oculto (Emboscada)" : "Visible"}
                      </button>
                      <button
                        type="button"
                        className="hechizo-quitar"
                        onClick={() => quitarNpcDelMapa(npc.npcId)}
                        aria-label={`Quitar ${npc.nombre}`}
                      >
                        &times;
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
          ) : (
            <div className="camp-bloque-checks">
              <strong>Vista previa del mapa</strong>
              <div className="mapa-lienzo-interactivo mapa-vista-previa-estatica">
                {imagenUrl ? (
                  <ImagenProyecto src={imagenUrl} alt={`Vista previa de ${nombre || "mapa"}`} className="mapa-lienzo-img" />
                ) : (
                  <div className="mapa-lienzo-vacio">Sube una imagen para ver la vista previa del mapa.</div>
                )}
              </div>
            </div>
          )}

          <div className="camp-pie">
            <button type="button" className="boton-secundario" onClick={onCerrar}>
              Cancelar
            </button>
            <button type="submit" className="dnd-btn-forjar">
              {mapaInicial ? "GUARDAR CAMBIOS DEL MAPA" : "GUARDAR MAPA"}
            </button>
          </div>
        </form>
      </article>
    </div>,
    document.body
  );
}
