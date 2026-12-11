import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { guardarImagenProyecto } from "../componentes/ImagenProyecto";
import {
  GRUPOS_SONIDOS_PREDETERMINADOS,
  LISTA_FXS_PREDETERMINADOS,
  LISTA_SONIDOS_PREDETERMINADOS,
} from "../../../src/CatalogosData/catalogoAssetsEfectos";

export const CATEGORIAS_RECURSO = [
  "Animación de ambiente",
  "Sonido de fondo",
  "Animación de combate",
];

export const MODOS_VIDEO = [
  { id: "solo_video", etiqueta: "Solo video" },
  { id: "video_audio", etiqueta: "Video + audio" },
  { id: "solo_audio", etiqueta: "Solo audio" },
];

const FPS_TILESET = 30;
const VELOCIDADES_DISPONIBLES = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 2];

function SelectorVelocidad({ velocidad, onChange, compacto = false }) {
  return (
    <label className={`efecto-velocidad-ctrl ${compacto ? "compacto" : ""}`}>
      <span>{compacto ? "Vel." : "Velocidad:"}</span>
      <select
        value={velocidad}
        onChange={(e) => onChange(Number(e.target.value) || 1)}
        aria-label="Velocidad de reproduccion"
      >
        {VELOCIDADES_DISPONIBLES.map((v) => (
          <option key={v} value={v}>
            {v}x
          </option>
        ))}
      </select>
    </label>
  );
}

export function extraerYoutubeId(url = "") {
  const coincidencia = String(url).match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/
  );
  return coincidencia ? coincidencia[1] : null;
}

/**
 * Reproductor de vista previa a 30 FPS para tilesets de animacion (estilo RPG Maker: 5 columnas).
 * Soporta bucle activable y reinicio sincronizado (claveReinicio).
 */
export function ReproductorTileset30Fps({
  src,
  columnas = 5,
  filas = 4,
  reproduciendo = true,
  bucle = true,
  velocidad = 1,
  claveReinicio = 0,
  onFinalizar,
  tamano = 200,
}) {
  const canvasRef = useRef(null);
  const imgRef = useRef(null);
  const [frameActual, setFrameActual] = useState(0);
  const [imagenLista, setImagenLista] = useState(false);

  const totalFrames = Math.max(1, Number(columnas || 5) * Number(filas || 1));

  useEffect(() => {
    setFrameActual(0);
  }, [claveReinicio, src]);

  useEffect(() => {
    setImagenLista(false);
    setFrameActual(0);
    if (!src) {
      imgRef.current = null;
      return;
    }
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      imgRef.current = img;
      setImagenLista(true);
    };
    img.onerror = () => {
      imgRef.current = null;
      setImagenLista(false);
    };
    img.src = src;
  }, [src]);

  useEffect(() => {
    if (!imagenLista || !reproduciendo) return;
    const fpsEfectivo = Math.max(1, FPS_TILESET * (Number(velocidad) || 1));
    const intervalo = window.setInterval(() => {
      setFrameActual((prev) => {
        const siguiente = prev + 1;
        if (siguiente >= totalFrames) {
          if (bucle) return 0;
          if (typeof onFinalizar === "function") onFinalizar();
          return prev;
        }
        return siguiente;
      });
    }, 1000 / fpsEfectivo);
    return () => window.clearInterval(intervalo);
  }, [imagenLista, reproduciendo, totalFrames, bucle, velocidad, onFinalizar]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const img = imgRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (!img || !imagenLista) return;

    const cols = Math.max(1, Number(columnas) || 5);
    const rows = Math.max(1, Number(filas) || 1);
    const frameW = img.naturalWidth / cols;
    const frameH = img.naturalHeight / rows;
    const col = frameActual % cols;
    const row = Math.floor(frameActual / cols) % rows;

    const escala = Math.min(canvas.width / frameW, canvas.height / frameH);
    const dw = frameW * escala;
    const dh = frameH * escala;
    const dx = (canvas.width - dw) / 2;
    const dy = (canvas.height - dh) / 2;

    ctx.drawImage(img, col * frameW, row * frameH, frameW, frameH, dx, dy, dw, dh);
  }, [frameActual, imagenLista, columnas, filas]);

  return (
    <div className="efecto-tileset-visor">
      <canvas
        ref={canvasRef}
        width={tamano}
        height={tamano}
        className="efecto-tileset-canvas"
        style={{ width: `${tamano}px`, height: `${tamano}px` }}
      />
      <span className="efecto-tileset-meta">
        {imagenLista
          ? `Frame ${frameActual + 1} / ${totalFrames} · ${Math.round(FPS_TILESET * (Number(velocidad) || 1))} FPS (${velocidad}x)${bucle ? " · Bucle" : ""}`
          : "Carga un tileset para ver la animación a 30 FPS"}
      </span>
    </div>
  );
}

/**
 * Panel de creacion/edicion para la Libreria de Efectos y Sonidos
 * con el mismo estilo pergamino de los demas modales de creacion.
 */
export default function ModalCrearEfectoSonido({
  recursoInicial = null,
  onGuardar,
  onCerrar,
}) {
  const [nombre, setNombre] = useState(recursoInicial?.nombre || "");
  const [descripcion, setDescripcion] = useState(recursoInicial?.descripcion || "");
  const [categoria, setCategoria] = useState(
    CATEGORIAS_RECURSO.includes(recursoInicial?.categoria)
      ? recursoInicial.categoria
      : CATEGORIAS_RECURSO[0]
  );
  const [bucle, setBucle] = useState(recursoInicial?.bucle ?? true);
  const [velocidad, setVelocidad] = useState(Number(recursoInicial?.velocidad) || 1);

  // Audio
  const [audioUrl, setAudioUrl] = useState(recursoInicial?.audioUrl || "");
  const [nombreAudio, setNombreAudio] = useState(recursoInicial?.nombreAudio || "");
  const [sonidoPresetRuta, setSonidoPresetRuta] = useState("");
  const [fxPresetRuta, setFxPresetRuta] = useState("");
  const audioRef = useRef(null);
  const videoRef = useRef(null);

  // Imagen Tileset (RPG Maker)
  const [tilesetUrl, setTilesetUrl] = useState(
    recursoInicial?.tilesetUrl || recursoInicial?.recursoUrl || ""
  );
  const [tilesetColumnas, setTilesetColumnas] = useState(
    Number(recursoInicial?.tilesetColumnas) || 5
  );
  const [tilesetFilas, setTilesetFilas] = useState(
    Number(recursoInicial?.tilesetFilas) || 4
  );
  const [reproduciendoTileset, setReproduciendoTileset] = useState(true);
  const [claveReinicio, setClaveReinicio] = useState(0);

  // Video URL opcional / video local + modo (solo_video | video_audio | solo_audio)
  const [videoUrl, setVideoUrl] = useState(recursoInicial?.videoUrl || "");
  const [nombreVideo, setNombreVideo] = useState(recursoInicial?.nombreVideo || "");
  const [modoVideo, setModoVideo] = useState(recursoInicial?.modoVideo || "video_audio");

  // Imagen opcional para Animacion de ambiente
  const [imagenAmbienteUrl, setImagenAmbienteUrl] = useState(
    recursoInicial?.imagenAmbienteUrl || ""
  );

  useEffect(() => {
    if (audioRef.current) audioRef.current.playbackRate = velocidad;
    if (videoRef.current) videoRef.current.playbackRate = velocidad;
  }, [velocidad, audioUrl, videoUrl]);

  const esAmbiente = categoria === "Animación de ambiente";
  const esSonidoFondo = categoria === "Sonido de fondo";
  const esCombate = categoria === "Animación de combate";

  function reproducirSincronizado() {
    setClaveReinicio((k) => k + 1);
    setReproduciendoTileset(true);
    if (audioRef.current && audioUrl) {
      audioRef.current.currentTime = 0;
      audioRef.current.play().catch(() => {});
    }
  }

  function pausarTodo() {
    setReproduciendoTileset(false);
    if (audioRef.current) {
      audioRef.current.pause();
    }
  }

  async function manejarSeleccionSonidoPreset(ruta) {
    setSonidoPresetRuta(ruta);
    if (!ruta) return;
    const encontrado = LISTA_SONIDOS_PREDETERMINADOS.find((s) => s.ruta === ruta);
    if (!encontrado) return;
    try {
      const url = await encontrado.cargarUrl();
      setAudioUrl(url);
      setNombreAudio(`${encontrado.grupo}/${encontrado.archivo}`);
    } catch {
      setAudioUrl(ruta);
      setNombreAudio(encontrado.archivo);
    }
  }

  async function manejarSeleccionFxPreset(ruta) {
    setFxPresetRuta(ruta);
    if (!ruta) return;
    const encontrado = LISTA_FXS_PREDETERMINADOS.find((f) => f.ruta === ruta);
    if (!encontrado) return;
    try {
      const url = await encontrado.cargarUrl();
      const img = new Image();
      img.onload = () => {
        const anchoCelda = img.naturalWidth / 5;
        if (anchoCelda > 0) {
          const filasDetectadas = Math.max(1, Math.round(img.naturalHeight / anchoCelda));
          setTilesetColumnas(5);
          setTilesetFilas(filasDetectadas);
        }
      };
      img.src = url;
      setTilesetUrl(url);
    } catch {
      setTilesetUrl(ruta);
    }
  }

  function manejarSubidaAudio(evento) {
    const archivo = evento.target.files?.[0];
    if (!archivo) return;
    setNombreAudio(archivo.name);
    const lector = new FileReader();
    lector.onload = () => {
      if (typeof lector.result === "string") {
        setAudioUrl(lector.result);
      }
    };
    lector.readAsDataURL(archivo);
  }

  function manejarSubidaTileset(evento) {
    const archivo = evento.target.files?.[0];
    if (!archivo) return;
    const lector = new FileReader();
    lector.onload = async () => {
      if (typeof lector.result !== "string") return;
      const dataUrl = lector.result;
      const img = new Image();
      img.onload = () => {
        const anchoCelda = img.naturalWidth / 5;
        if (anchoCelda > 0) {
          const filasDetectadas = Math.max(1, Math.round(img.naturalHeight / anchoCelda));
          setTilesetColumnas(5);
          setTilesetFilas(filasDetectadas);
        }
      };
      img.src = dataUrl;

      try {
        const rutaGuardada = await guardarImagenProyecto(dataUrl, `tileset-${archivo.name}`);
        setTilesetUrl(rutaGuardada);
      } catch {
        setTilesetUrl(dataUrl);
      }
    };
    lector.readAsDataURL(archivo);
  }

  function manejarSubidaVideo(evento) {
    const archivo = evento.target.files?.[0];
    if (!archivo) return;
    setNombreVideo(archivo.name);
    const lector = new FileReader();
    lector.onload = () => {
      if (typeof lector.result === "string") {
        setVideoUrl(lector.result);
      }
    };
    lector.readAsDataURL(archivo);
  }

  function manejarSubidaImagenAmbiente(evento) {
    const archivo = evento.target.files?.[0];
    if (!archivo) return;
    const lector = new FileReader();
    lector.onload = async () => {
      if (typeof lector.result !== "string") return;
      const dataUrl = lector.result;
      try {
        const rutaGuardada = await guardarImagenProyecto(dataUrl, `ambiente-${archivo.name}`);
        setImagenAmbienteUrl(rutaGuardada);
      } catch {
        setImagenAmbienteUrl(dataUrl);
      }
    };
    lector.readAsDataURL(archivo);
  }

  function manejarEnvio(evento) {
    evento.preventDefault();
    onGuardar({
      nombre: nombre.trim(),
      descripcion: descripcion.trim(),
      categoria,
      bucle: esCombate ? Boolean(bucle) : true,
      velocidad: Number(velocidad) || 1,
      audioUrl: audioUrl.trim(),
      nombreAudio: nombreAudio.trim(),
      tilesetUrl: esCombate ? tilesetUrl.trim() : "",
      tilesetColumnas: Math.max(1, Number(tilesetColumnas) || 5),
      tilesetFilas: Math.max(1, Number(tilesetFilas) || 1),
      imagenAmbienteUrl: esAmbiente ? imagenAmbienteUrl.trim() : "",
      recursoUrl:
        (esCombate ? tilesetUrl.trim() : "") ||
        (esAmbiente ? imagenAmbienteUrl.trim() || videoUrl.trim() : "") ||
        audioUrl.trim(),
      videoUrl: esAmbiente ? videoUrl.trim() : "",
      nombreVideo: esAmbiente ? nombreVideo.trim() : "",
      modoVideo,
    });
  }

  const youtubeId = extraerYoutubeId(videoUrl);

  return createPortal(
    <div className="modal-fondo">
      <article
        className="modal-campania-panel"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={recursoInicial ? "Editar efecto o sonido" : "Creación de efecto o sonido"}
      >
        <header className="camp-cabecera">
          <div>
            <h3>
              {recursoInicial
                ? "EDITAR RECURSO DE SONIDO / EFECTO"
                : "CREACIÓN DE RECURSO DE SONIDO / EFECTO"}
            </h3>
            <small>
              Combina audio, animacion tileset (RPG Maker) a 30 FPS y video para potenciar tus sesiones.
            </small>
          </div>
          <button
            type="button"
            className="dnd-cerrar"
            onClick={onCerrar}
            aria-label="Cerrar"
          >
            &times;
          </button>
        </header>

        <form className="camp-formulario" onSubmit={manejarEnvio}>
          {/* Seccion 1: Identidad y configuracion */}
          <section className="camp-seccion">
            <h4 className="camp-seccion-titulo">Datos del recurso</h4>
            <div className="camp-grid-2">
              <label className="camp-campo">
                Nombre de recurso
                <input
                  type="text"
                  placeholder="Ej. Bola de fuego / Lluvia en taberna"
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  required
                />
              </label>

              <label className="camp-campo">
                Categoria
                <select
                  value={categoria}
                  onChange={(e) => setCategoria(e.target.value)}
                  required
                >
                  {CATEGORIAS_RECURSO.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <label className="camp-campo">
              Descripcion
              <textarea
                rows={2}
                placeholder="Cuando y como usar esta combinacion sensorial en la partida..."
                value={descripcion}
                onChange={(e) => setDescripcion(e.target.value)}
              />
            </label>
          </section>

          {/* Seccion dinamica: Animacion de ambiente */}
          {esAmbiente && (
            <section className="camp-seccion">
              <h4 className="camp-seccion-titulo">Animación de ambiente</h4>

              <div className="camp-grid-2">
                <label className="camp-campo">
                  URL de video (MP4, WebM o YouTube)
                  <input
                    type="url"
                    placeholder="https://... (carga audio y video)"
                    value={videoUrl.startsWith("data:") ? "" : videoUrl}
                    onChange={(e) => {
                      setVideoUrl(e.target.value);
                      setNombreVideo("");
                    }}
                  />
                </label>
                <label className="camp-campo">
                  O cargar video local
                  <input
                    type="file"
                    accept="video/*"
                    onChange={manejarSubidaVideo}
                  />
                </label>
              </div>

              <div
                className="efecto-modo-video"
                role="radiogroup"
                aria-label="Modo de reproduccion de video"
              >
                <span>Modo de reproduccion:</span>
                <div className="efecto-modo-switch">
                  {MODOS_VIDEO.map((modo) => (
                    <button
                      key={modo.id}
                      type="button"
                      role="radio"
                      aria-checked={modoVideo === modo.id}
                      className={`efecto-modo-btn ${modoVideo === modo.id ? "activo" : ""}`}
                      onClick={() => setModoVideo(modo.id)}
                    >
                      {modo.etiqueta}
                    </button>
                  ))}
                </div>
                <SelectorVelocidad velocidad={velocidad} onChange={setVelocidad} />
              </div>

              {videoUrl && (
                <div className="efecto-video-preview">
                  {nombreVideo && <small>Video local: {nombreVideo}</small>}
                  {youtubeId ? (
                    <iframe
                      src={`https://www.youtube.com/embed/${youtubeId}?mute=${modoVideo === "solo_video" ? 1 : 0}`}
                      title="Vista previa de video"
                      className={
                        modoVideo === "solo_audio"
                          ? "efecto-video-solo-audio"
                          : "efecto-video-frame"
                      }
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  ) : modoVideo === "solo_audio" ? (
                    <audio ref={videoRef} controls src={videoUrl} />
                  ) : (
                    <video
                      ref={videoRef}
                      controls
                      muted={modoVideo === "solo_video"}
                      src={videoUrl}
                      className="efecto-video-frame"
                    />
                  )}
                </div>
              )}

              <div className="camp-grid-2">
                <label className="camp-campo">
                  Sonido predeterminado (assets/sounds)
                  <select
                    value={sonidoPresetRuta}
                    onChange={(e) => manejarSeleccionSonidoPreset(e.target.value)}
                  >
                    <option value="">-- Elegir sonido de la libreria --</option>
                    {GRUPOS_SONIDOS_PREDETERMINADOS.map((g) => (
                      <optgroup key={g.grupo} label={g.etiqueta}>
                        {g.items.map((item) => (
                          <option key={item.ruta} value={item.ruta}>
                            {item.nombre}
                          </option>
                        ))}
                      </optgroup>
                    ))}
                  </select>
                </label>
                <label className="camp-campo">
                  Audio de ambiente (archivo)
                  <input
                    type="file"
                    accept="audio/*"
                    onChange={manejarSubidaAudio}
                  />
                </label>
              </div>
              <label className="camp-campo">
                Imagen de ambiente
                <input
                  type="file"
                  accept="image/*"
                  onChange={manejarSubidaImagenAmbiente}
                />
              </label>
              {audioUrl && (
                <div className="efecto-audio-preview">
                  {nombreAudio && <small>Archivo: {nombreAudio}</small>}
                  <audio ref={audioRef} controls src={audioUrl} />
                </div>
              )}
              {imagenAmbienteUrl && (
                <div className="efecto-video-preview">
                  <img
                    src={imagenAmbienteUrl}
                    alt="Vista previa de ambiente"
                    className="efecto-video-frame"
                    style={{ objectFit: "cover" }}
                  />
                </div>
              )}
            </section>
          )}

          {/* Seccion dinamica: Sonido de fondo */}
          {esSonidoFondo && (
            <section className="camp-seccion">
              <h4 className="camp-seccion-titulo">Sonido de fondo</h4>
              <div className="camp-checks-fila">
                <SelectorVelocidad velocidad={velocidad} onChange={setVelocidad} />
              </div>
              <label className="camp-campo">
                Sonido predeterminado (assets/sounds)
                <select
                  value={sonidoPresetRuta}
                  onChange={(e) => manejarSeleccionSonidoPreset(e.target.value)}
                >
                  <option value="">-- Elegir sonido de la libreria --</option>
                  {GRUPOS_SONIDOS_PREDETERMINADOS.map((g) => (
                    <optgroup key={g.grupo} label={g.etiqueta}>
                      {g.items.map((item) => (
                        <option key={item.ruta} value={item.ruta}>
                          {item.nombre}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
              </label>
              <div className="camp-grid-2">
                <label className="camp-campo">
                  Cargar archivo de audio manualmente
                  <input
                    type="file"
                    accept="audio/*"
                    onChange={manejarSubidaAudio}
                  />
                </label>
                <label className="camp-campo">
                  O URL / ruta de audio
                  <input
                    type="text"
                    placeholder="https://... o assets/audio/..."
                    value={audioUrl.startsWith("data:") ? "" : audioUrl}
                    onChange={(e) => {
                      setAudioUrl(e.target.value);
                      setNombreAudio("");
                    }}
                  />
                </label>
              </div>
              {audioUrl && (
                <div className="efecto-audio-preview">
                  {nombreAudio && <small>Archivo: {nombreAudio}</small>}
                  <audio ref={audioRef} controls loop src={audioUrl} />
                </div>
              )}
            </section>
          )}

          {/* Seccion dinamica: Animacion de combate */}
          {esCombate && (
            <section className="camp-seccion">
              <h4 className="camp-seccion-titulo">Animación de combate</h4>

              <div className="camp-checks-fila">
                <label>
                  <input
                    type="checkbox"
                    checked={bucle}
                    onChange={(e) => setBucle(e.target.checked)}
                  />
                  Reproducir en bucle
                </label>
                <SelectorVelocidad velocidad={velocidad} onChange={setVelocidad} />
                <span className="efecto-badge-sync">
                  Modo batalla: audio sincronizado con la animacion
                </span>
              </div>

              <div className="camp-grid-2">
                <label className="camp-campo">
                  Sonido predeterminado (assets/sounds)
                  <select
                    value={sonidoPresetRuta}
                    onChange={(e) => manejarSeleccionSonidoPreset(e.target.value)}
                  >
                    <option value="">-- Elegir sonido de la libreria --</option>
                    {GRUPOS_SONIDOS_PREDETERMINADOS.map((g) => (
                      <optgroup key={g.grupo} label={g.etiqueta}>
                        {g.items.map((item) => (
                          <option key={item.ruta} value={item.ruta}>
                            {item.nombre}
                          </option>
                        ))}
                      </optgroup>
                    ))}
                  </select>
                </label>
                <label className="camp-campo">
                  Animacion predeterminada (assets/FXs)
                  <select
                    value={fxPresetRuta}
                    onChange={(e) => manejarSeleccionFxPreset(e.target.value)}
                  >
                    <option value="">-- Elegir animación de combate --</option>
                    {LISTA_FXS_PREDETERMINADOS.map((fx) => (
                      <option key={fx.ruta} value={fx.ruta}>
                        {fx.nombre}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="camp-grid-2">
                <label className="camp-campo">
                  Cargar audio manualmente
                  <input
                    type="file"
                    accept="audio/*"
                    onChange={manejarSubidaAudio}
                  />
                </label>
                <label className="camp-campo">
                  O URL / ruta de audio
                  <input
                    type="text"
                    placeholder="https://... o assets/audio/..."
                    value={audioUrl.startsWith("data:") ? "" : audioUrl}
                    onChange={(e) => {
                      setAudioUrl(e.target.value);
                      setNombreAudio("");
                    }}
                  />
                </label>
              </div>
              {audioUrl && (
                <div className="efecto-audio-preview">
                  {nombreAudio && <small>Archivo: {nombreAudio}</small>}
                  <audio ref={audioRef} controls loop={bucle} src={audioUrl} />
                </div>
              )}

              <div className="efecto-tileset-layout">
                <div className="efecto-tileset-controles">
                  <label className="camp-campo">
                    Imagen Tileset (RPG Maker)
                    <input
                      type="file"
                      accept="image/*"
                      onChange={manejarSubidaTileset}
                    />
                  </label>
                  <label className="camp-campo">
                    O ruta / URL del tileset
                    <input
                      type="text"
                      placeholder="assets/FXs/Fire1.png"
                      value={tilesetUrl}
                      onChange={(e) => setTilesetUrl(e.target.value)}
                    />
                  </label>
                  <div className="camp-grid-2">
                    <label className="camp-campo">
                      Columnas
                      <input
                        type="number"
                        min={1}
                        max={20}
                        value={tilesetColumnas}
                        onChange={(e) => setTilesetColumnas(Number(e.target.value) || 5)}
                      />
                    </label>
                    <label className="camp-campo">
                      Filas
                      <input
                        type="number"
                        min={1}
                        max={20}
                        value={tilesetFilas}
                        onChange={(e) => setTilesetFilas(Number(e.target.value) || 1)}
                      />
                    </label>
                  </div>
                  <div className="efecto-controles-fila">
                    <button
                      type="button"
                      className="boton-dorado"
                      onClick={reproducirSincronizado}
                    >
                      Probar ataque (audio + animacion)
                    </button>
                    {reproduciendoTileset && (
                      <button
                        type="button"
                        className="boton-secundario"
                        onClick={pausarTodo}
                      >
                        Pausar
                      </button>
                    )}
                  </div>
                </div>

                <ReproductorTileset30Fps
                  src={tilesetUrl}
                  columnas={tilesetColumnas}
                  filas={tilesetFilas}
                  reproduciendo={reproduciendoTileset}
                  bucle={bucle}
                  velocidad={velocidad}
                  claveReinicio={claveReinicio}
                  onFinalizar={() => setReproduciendoTileset(false)}
                />
              </div>
            </section>
          )}

          <footer className="camp-pie">
            <button type="button" className="boton-secundario" onClick={onCerrar}>
              Cancelar
            </button>
            <button type="submit" className="boton-dorado">
              {recursoInicial ? "Guardar cambios" : "Crear recurso"}
            </button>
          </footer>
        </form>
      </article>
    </div>,
    document.body
  );
}

/**
 * Modal de vista previa al dar clic normal sobre una ficha de efecto/sonido.
 * Si la categoria es "Animación de combate", sincroniza automaticamente audio y animacion.
 */
export function ModalVistaPreviaEfecto({
  recurso,
  onCambiarVelocidad,
  onEditar,
  onEliminar,
  onCerrar,
}) {
  const esCombate = recurso?.categoria === "Animación de combate";
  const bucle = recurso?.bucle ?? true;
  const [reproduciendo, setReproduciendo] = useState(true);
  const [finalizada, setFinalizada] = useState(false);
  const [claveReinicio, setClaveReinicio] = useState(0);
  const [volumen, setVolumen] = useState(1);
  const [silenciado, setSilenciado] = useState(false);
  const [volumenAbierto, setVolumenAbierto] = useState(false);
  const [velocidad, setVelocidad] = useState(Number(recurso?.velocidad) || 1);

  function actualizarVelocidad(nuevaVelocidad) {
    setVelocidad(nuevaVelocidad);
    if (typeof onCambiarVelocidad === "function") {
      onCambiarVelocidad(nuevaVelocidad);
    }
  }
  const audioRef = useRef(null);
  const videoRef = useRef(null);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = silenciado ? 0 : volumen;
      audioRef.current.muted = silenciado;
      audioRef.current.playbackRate = velocidad;
    }
    if (videoRef.current) {
      videoRef.current.playbackRate = velocidad;
    }
  }, [volumen, silenciado, velocidad]);

  useEffect(() => {
    if (esCombate && recurso?.audioUrl && audioRef.current) {
      audioRef.current.currentTime = 0;
      audioRef.current.volume = silenciado ? 0 : volumen;
      audioRef.current.play().catch(() => {});
    }
  }, [esCombate, recurso]);

  function alternarPlayPause() {
    if (reproduciendo) {
      setReproduciendo(false);
      if (audioRef.current) audioRef.current.pause();
    } else {
      if (finalizada) {
        setClaveReinicio((k) => k + 1);
        setFinalizada(false);
      }
      setReproduciendo(true);
      if (audioRef.current && recurso?.audioUrl) {
        if (finalizada || audioRef.current.ended) {
          audioRef.current.currentTime = 0;
        }
        audioRef.current.play().catch(() => {});
      }
    }
  }

  function detenerReproduccion() {
    setReproduciendo(false);
    setFinalizada(false);
    setClaveReinicio((k) => k + 1);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
  }

  const youtubeId = extraerYoutubeId(recurso?.videoUrl);
  const modoVideo = recurso?.modoVideo || "video_audio";

  return createPortal(
    <div className="modal-fondo">
      <article
        className="modal-campania-panel modal-efecto-preview"
        onClick={(e) => {
          e.stopPropagation();
          setVolumenAbierto(false);
        }}
        role="dialog"
        aria-modal="true"
        aria-label={`Vista previa de ${recurso.nombre}`}
      >
        <header className="camp-cabecera">
          <div>
            <h3>{recurso.nombre}</h3>
            <small>
              {recurso.categoria || "Recurso"} · {bucle ? "En bucle" : "Una reproduccion"}
              {esCombate ? " · Audio sincronizado" : ""}
            </small>
          </div>
          <button
            type="button"
            className="dnd-cerrar"
            onClick={onCerrar}
            aria-label="Cerrar"
          >
            &times;
          </button>
        </header>

        <div className="camp-formulario">
          {recurso.descripcion && (
            <p className="efecto-preview-desc">{recurso.descripcion}</p>
          )}

          {recurso.tilesetUrl && (
            <section className="camp-seccion">
              <h4 className="camp-seccion-titulo">Animación Tileset (30 FPS)</h4>
              <div className="efecto-preview-centro">
                <ReproductorTileset30Fps
                  src={recurso.tilesetUrl}
                  columnas={recurso.tilesetColumnas || 5}
                  filas={recurso.tilesetFilas || 4}
                  reproduciendo={reproduciendo}
                  bucle={bucle}
                  velocidad={velocidad}
                  claveReinicio={claveReinicio}
                  onFinalizar={() => {
                    setReproduciendo(false);
                    setFinalizada(true);
                  }}
                  tamano={220}
                />

                <div
                  className="efecto-reproductor-barra"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    className="efecto-ctrl-btn"
                    onClick={alternarPlayPause}
                    title={reproduciendo ? "Pausar" : "Reproducir"}
                    aria-label={reproduciendo ? "Pausar" : "Reproducir"}
                  >
                    {reproduciendo ? (
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                        <rect x="6" y="4" width="4" height="16" rx="1" />
                        <rect x="14" y="4" width="4" height="16" rx="1" />
                      </svg>
                    ) : (
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                        <polygon points="6 4 20 12 6 20 6 4" />
                      </svg>
                    )}
                  </button>

                  <button
                    type="button"
                    className="efecto-ctrl-btn"
                    onClick={detenerReproduccion}
                    title="Detener"
                    aria-label="Detener"
                  >
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <rect x="5" y="5" width="14" height="14" rx="2" />
                    </svg>
                  </button>

                  <div className="efecto-volumen-wrap">
                    <button
                      type="button"
                      className={`efecto-ctrl-btn ${volumenAbierto ? "activo" : ""}`}
                      onClick={() => setVolumenAbierto((prev) => !prev)}
                      title="Control de volumen"
                      aria-label="Control de volumen"
                      aria-expanded={volumenAbierto}
                    >
                      {silenciado || volumen === 0 ? (
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                          <line x1="23" y1="9" x2="17" y2="15" />
                          <line x1="17" y1="9" x2="23" y2="15" />
                        </svg>
                      ) : (
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                          <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                          <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
                        </svg>
                      )}
                    </button>

                    {volumenAbierto && (
                      <div className="efecto-volumen-popover" role="group" aria-label="Volumen">
                        <div className="efecto-volumen-slider-wrap">
                          <input
                            type="range"
                            min={0}
                            max={1}
                            step={0.05}
                            value={silenciado ? 0 : volumen}
                            onChange={(e) => {
                              const val = Number(e.target.value);
                              setVolumen(val);
                              if (val > 0 && silenciado) setSilenciado(false);
                            }}
                            className="efecto-volumen-slider"
                            aria-label="Nivel de volumen"
                          />
                        </div>
                        <button
                          type="button"
                          className={`efecto-mute-btn ${silenciado ? "activo" : ""}`}
                          onClick={() => setSilenciado((m) => !m)}
                          title={silenciado ? "Activar sonido" : "Silenciar"}
                          aria-label={silenciado ? "Activar sonido" : "Silenciar"}
                        >
                          {silenciado ? (
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                              <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                              <line x1="23" y1="9" x2="17" y2="15" />
                              <line x1="17" y1="9" x2="23" y2="15" />
                            </svg>
                          ) : (
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                              <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                              <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                            </svg>
                          )}
                        </button>
                      </div>
                    )}
                  </div>

                  <SelectorVelocidad velocidad={velocidad} onChange={actualizarVelocidad} compacto />
                </div>
              </div>
            </section>
          )}

          {/* En combate el audio se reproduce sincronizado de forma oculta; en otras categorias se muestra la seccion */}
          {recurso.audioUrl && esCombate && (
            <audio
              ref={audioRef}
              loop={bucle}
              src={recurso.audioUrl}
              style={{ display: "none" }}
            />
          )}

          {recurso.audioUrl && !esCombate && (
            <section className="camp-seccion">
              <h4 className="camp-seccion-titulo">Audio</h4>
              <div className="efecto-audio-preview">
                <div className="camp-checks-fila">
                  {recurso.nombreAudio && <small>{recurso.nombreAudio}</small>}
                  <SelectorVelocidad velocidad={velocidad} onChange={actualizarVelocidad} />
                </div>
                <audio ref={audioRef} controls loop={bucle} src={recurso.audioUrl} />
              </div>
            </section>
          )}

          {recurso.videoUrl && (
            <section className="camp-seccion">
              <h4 className="camp-seccion-titulo">
                Video ({MODOS_VIDEO.find((m) => m.id === modoVideo)?.etiqueta || "Video + audio"})
              </h4>
              <div className="camp-checks-fila">
                <SelectorVelocidad velocidad={velocidad} onChange={setVelocidad} />
              </div>
              <label className="camp-campo">
                Sonido predeterminado (assets/sounds)
                <select
                  value={sonidoPresetRuta}
                  onChange={(e) => manejarSeleccionSonidoPreset(e.target.value)}
                >
                  <option value="">-- Elegir sonido de la libreria --</option>
                  {GRUPOS_SONIDOS_PREDETERMINADOS.map((g) => (
                    <optgroup key={g.grupo} label={g.etiqueta}>
                      {g.items.map((item) => (
                        <option key={item.ruta} value={item.ruta}>
                          {item.nombre}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
              </label>
              <div className="efecto-video-preview">
                {youtubeId ? (
                  <iframe
                    src={`https://www.youtube.com/embed/${youtubeId}?mute=${modoVideo === "solo_video" ? 1 : 0}${bucle ? `&loop=1&playlist=${youtubeId}` : ""}`}
                    title={`Video de ${recurso.nombre}`}
                    className={
                      modoVideo === "solo_audio"
                        ? "efecto-video-solo-audio"
                        : "efecto-video-frame"
                    }
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                ) : modoVideo === "solo_audio" ? (
                  <audio ref={videoRef} controls loop={bucle} src={recurso.videoUrl} />
                ) : (
                  <video
                    ref={videoRef}
                    controls
                    loop={bucle}
                    muted={modoVideo === "solo_video"}
                    src={recurso.videoUrl}
                    className="efecto-video-frame"
                  />
                )}
              </div>
            </section>
          )}

          <footer className="camp-pie">
            <button
              type="button"
              className="boton-peligro"
              onClick={onEliminar}
            >
              Eliminar
            </button>
            <button
              type="button"
              className="boton-dorado"
              onClick={onEditar}
            >
              Editar recurso
            </button>
            <button
              type="button"
              className="boton-secundario"
              onClick={onCerrar}
            >
              Cerrar
            </button>
          </footer>
        </div>
      </article>
    </div>,
    document.body
  );
}

/**
 * Overlay oscurecido de "Mostrar previa" desde el menu contextual:
 * - Si tiene animacion tileset: oscurece la pantalla y reproduce el efecto una sola vez (con audio si existe), cerrando al finalizar.
 * - Si es sonido o video (sin tileset): abre el reproductor correspondiente sobre el fondo oscurecido.
 */
export function OverlayPreviaEfecto({ recurso, onCerrar }) {
  const tieneTileset = Boolean(recurso?.tilesetUrl);
  const velocidad = Number(recurso?.velocidad) || 1;
  const audioRef = useRef(null);
  const youtubeId = extraerYoutubeId(recurso?.videoUrl);
  const modoVideo = recurso?.modoVideo || "video_audio";

  useEffect(() => {
    if (tieneTileset && recurso?.audioUrl && audioRef.current) {
      audioRef.current.playbackRate = velocidad;
      audioRef.current.currentTime = 0;
      audioRef.current.play().catch(() => {});
    }
  }, [tieneTileset, recurso, velocidad]);

  return createPortal(
    <div
      className="efecto-previa-overlay"
      role="dialog"
      aria-modal="true"
      aria-label={`Previa de ${recurso.nombre}`}
    >
      <button
        type="button"
        className="efecto-previa-cerrar"
        onClick={onCerrar}
        aria-label="Cerrar previa"
      >
        &times;
      </button>

      {tieneTileset ? (
        <div className="efecto-previa-escena">
          <ReproductorTileset30Fps
            src={recurso.tilesetUrl}
            columnas={recurso.tilesetColumnas || 5}
            filas={recurso.tilesetFilas || 4}
            reproduciendo
            bucle={false}
            velocidad={velocidad}
            onFinalizar={() => {
              window.setTimeout(onCerrar, 180);
            }}
            tamano={320}
          />
          {recurso.audioUrl && (
            <audio ref={audioRef} src={recurso.audioUrl} style={{ display: "none" }} />
          )}
        </div>
      ) : (
        <div className="efecto-previa-reproductor">
          <h4>{recurso.nombre}</h4>
          {recurso.audioUrl && (
            <audio controls autoPlay src={recurso.audioUrl} />
          )}
          {recurso.videoUrl && (
            youtubeId ? (
              <iframe
                src={`https://www.youtube.com/embed/${youtubeId}?autoplay=1&mute=${modoVideo === "solo_video" ? 1 : 0}`}
                title={`Previa de ${recurso.nombre}`}
                className={
                  modoVideo === "solo_audio"
                    ? "efecto-video-solo-audio"
                    : "efecto-video-frame"
                }
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            ) : modoVideo === "solo_audio" ? (
              <audio controls autoPlay src={recurso.videoUrl} />
            ) : (
              <video
                controls
                autoPlay
                muted={modoVideo === "solo_video"}
                src={recurso.videoUrl}
                className="efecto-video-frame"
              />
            )
          )}
        </div>
      )}
    </div>,
    document.body
  );
}

/**
 * Dibuja unicamente el primer fotograma (frame 0) de un tileset para las fichas cuadradas.
 */
export function MiniaturaPrimerFrame({ src, columnas = 5, filas = 4, alt = "" }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !src) return;
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const cols = Math.max(1, Number(columnas) || 5);
      const rows = Math.max(1, Number(filas) || 1);
      const frameW = img.naturalWidth / cols;
      const frameH = img.naturalHeight / rows;
      const escala = Math.min(canvas.width / frameW, canvas.height / frameH);
      const dw = frameW * escala;
      const dh = frameH * escala;
      const dx = (canvas.width - dw) / 2;
      const dy = (canvas.height - dh) / 2;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, frameW, frameH, dx, dy, dw, dh);
    };
    img.src = src;
  }, [src, columnas, filas]);

  return (
    <canvas
      ref={canvasRef}
      width={180}
      height={130}
      className="ficha-efecto-canvas"
      aria-label={alt}
    />
  );
}
