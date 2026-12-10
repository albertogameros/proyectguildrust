import { useCallback, useEffect, useRef, useState } from "react";

const ICE_SERVERS = [{ urls: "stun:stun.l.google.com:19302" }];

export const EFECTOS_VOZ_DM = [
  { id: "normal", etiqueta: "Voz normal" },
  { id: "profunda", etiqueta: "Voz profunda (Proximamente)", deshabilitado: true },
  { id: "caverna", etiqueta: "Eco de caverna (Proximamente)", deshabilitado: true },
  { id: "eterea", etiqueta: "Susurro etereo (Proximamente)", deshabilitado: true },
];

function construirUrlWs(salaId) {
  if (import.meta.env.DEV) {
    return `ws://127.0.0.1:1421/api/ws/${encodeURIComponent(salaId)}`;
  }
  const protocolo = window.location.protocol === "https:" ? "wss:" : "ws:";
  return `${protocolo}//${window.location.host}/api/ws/${encodeURIComponent(salaId)}`;
}

/**
 * Hook de sincronizacion en tiempo real (WebSocket) y chat de voz (WebRTC)
 * con pipeline Web Audio API preparado para efectos de voz del DM.
 */
export function useSesionTiempoReal({ salaId, usuario, esDm = false, onEventoRemoto }) {
  const peerIdRef = useRef(
    typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
      ? crypto.randomUUID().slice(0, 10)
      : `peer-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
  );

  const [conectadoWs, setConectadoWs] = useState(false);
  const [participantes, setParticipantes] = useState([]);
  const [enVoz, setEnVoz] = useState(false);
  const [silenciado, setSilenciado] = useState(false);
  const [efectoVoz, setEfectoVoz] = useState("normal");
  const [errorVoz, setErrorVoz] = useState("");

  const wsRef = useRef(null);
  const reconectarRef = useRef(null);
  const onEventoRef = useRef(onEventoRemoto);
  onEventoRef.current = onEventoRemoto;

  const enVozRef = useRef(false);
  const silenciadoRef = useRef(false);
  const streamCrudoRef = useRef(null);
  const streamProcesadoRef = useRef(null);
  const audioCtxRef = useRef(null);
  const gainNodeRef = useRef(null);
  const peersRef = useRef(new Map());
  const audiosRemotosRef = useRef(new Map());

  const enviarRaw = useCallback((mensaje) => {
    const ws = wsRef.current;
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(mensaje));
    }
  }, []);

  const enviarEvento = useCallback(
    (tipo, payload = {}, destino = null) => {
      enviarRaw({
        tipo,
        remitente: peerIdRef.current,
        usuario,
        esDm,
        destino,
        payload,
        ts: Date.now(),
      });
    },
    [enviarRaw, usuario, esDm],
  );

  const anunciarPresencia = useCallback(() => {
    enviarEvento("presencia_estado", {
      enVoz: enVozRef.current,
      silenciado: silenciadoRef.current,
    });
  }, [enviarEvento]);

  const cerrarPeer = useCallback((peerId) => {
    const pc = peersRef.current.get(peerId);
    if (pc) {
      try {
        pc.close();
      } catch {
        // Ignorar errores al cerrar
      }
      peersRef.current.delete(peerId);
    }
    const audioEl = audiosRemotosRef.current.get(peerId);
    if (audioEl) {
      audioEl.srcObject = null;
      audioEl.remove();
      audiosRemotosRef.current.delete(peerId);
    }
  }, []);

  const crearPeerConnection = useCallback(
    (peerRemotoId) => {
      const existente = peersRef.current.get(peerRemotoId);
      if (existente) return existente;

      const pc = new RTCPeerConnection({ iceServers: ICE_SERVERS });
      peersRef.current.set(peerRemotoId, pc);

      const streamSalida = streamProcesadoRef.current || streamCrudoRef.current;
      if (streamSalida) {
        for (const track of streamSalida.getTracks()) {
          pc.addTrack(track, streamSalida);
        }
      }

      pc.onicecandidate = (evento) => {
        if (evento.candidate) {
          enviarEvento("webrtc_ice", { candidate: evento.candidate }, peerRemotoId);
        }
      };

      pc.ontrack = (evento) => {
        let audioEl = audiosRemotosRef.current.get(peerRemotoId);
        if (!audioEl) {
          audioEl = document.createElement("audio");
          audioEl.autoplay = true;
          audioEl.playsInline = true;
          audioEl.style.display = "none";
          document.body.appendChild(audioEl);
          audiosRemotosRef.current.set(peerRemotoId, audioEl);
        }
        audioEl.srcObject = evento.streams[0];
      };

      pc.onconnectionstatechange = () => {
        if (["failed", "closed", "disconnected"].includes(pc.connectionState)) {
          cerrarPeer(peerRemotoId);
        }
      };

      return pc;
    },
    [cerrarPeer, enviarEvento],
  );

  const iniciarLlamadaHacia = useCallback(
    async (peerRemotoId) => {
      if (!enVozRef.current || peerRemotoId === peerIdRef.current) return;
      try {
        const pc = crearPeerConnection(peerRemotoId);
        const oferta = await pc.createOffer();
        await pc.setLocalDescription(oferta);
        enviarEvento("webrtc_oferta", { sdp: oferta }, peerRemotoId);
      } catch {
        // Ignorar fallo de negociacion puntual
      }
    },
    [crearPeerConnection, enviarEvento],
  );

  const salirDeVoz = useCallback(() => {
    enVozRef.current = false;
    silenciadoRef.current = false;
    setEnVoz(false);
    setSilenciado(false);

    for (const peerId of Array.from(peersRef.current.keys())) {
      cerrarPeer(peerId);
    }
    if (streamCrudoRef.current) {
      for (const track of streamCrudoRef.current.getTracks()) {
        track.stop();
      }
      streamCrudoRef.current = null;
    }
    streamProcesadoRef.current = null;
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
      gainNodeRef.current = null;
    }
    enviarEvento("presencia_estado", { enVoz: false, silenciado: false });
  }, [cerrarPeer, enviarEvento]);

  const unirseAVoz = useCallback(async () => {
    setErrorVoz("");
    if (!navigator.mediaDevices?.getUserMedia) {
      setErrorVoz("Tu navegador no soporta acceso al microfono (WebRTC).");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
      streamCrudoRef.current = stream;

      // Pipeline Web Audio API preparado para futuros efectos de voz del DM
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        const ctx = new AudioCtx();
        const fuente = ctx.createMediaStreamSource(stream);
        const ganancia = ctx.createGain();
        ganancia.gain.value = 1.0;
        const destino = ctx.createMediaStreamDestination();
        fuente.connect(ganancia);
        ganancia.connect(destino);
        audioCtxRef.current = ctx;
        gainNodeRef.current = ganancia;
        streamProcesadoRef.current = destino.stream;
      } else {
        streamProcesadoRef.current = stream;
      }

      enVozRef.current = true;
      silenciadoRef.current = false;
      setEnVoz(true);
      setSilenciado(false);
      enviarEvento("presencia_estado", { enVoz: true, silenciado: false });
      enviarEvento("voz_solicitar_ofertas", {});
    } catch (err) {
      setErrorVoz(`No se pudo activar el microfono: ${err?.message || "permiso denegado"}`);
    }
  }, [enviarEvento]);

  const alternarSilencio = useCallback(() => {
    if (!enVozRef.current) return;
    const nuevoEstado = !silenciadoRef.current;
    silenciadoRef.current = nuevoEstado;
    setSilenciado(nuevoEstado);
    if (streamCrudoRef.current) {
      for (const track of streamCrudoRef.current.getAudioTracks()) {
        track.enabled = !nuevoEstado;
      }
    }
    if (gainNodeRef.current) {
      gainNodeRef.current.gain.value = nuevoEstado ? 0.0 : 1.0;
    }
    enviarEvento("presencia_estado", { enVoz: true, silenciado: nuevoEstado });
  }, [enviarEvento]);

  // Conexion WebSocket con reconexion automatica
  useEffect(() => {
    if (!salaId) return undefined;
    let desmontado = false;

    function conectar() {
      if (desmontado) return;
      const ws = new WebSocket(construirUrlWs(salaId));
      wsRef.current = ws;

      ws.onopen = () => {
        if (desmontado) return;
        setConectadoWs(true);
        anunciarPresencia();
        enviarEvento("presencia_solicitar", {});
      };

      ws.onmessage = async (evento) => {
        let msg;
        try {
          msg = JSON.parse(evento.data);
        } catch {
          return;
        }
        if (!msg || msg.remitente === peerIdRef.current) return;
        if (msg.destino && msg.destino !== peerIdRef.current) return;

        if (msg.tipo === "presencia_solicitar") {
          anunciarPresencia();
          return;
        }

        if (msg.tipo === "presencia_estado") {
          setParticipantes((prev) => {
            const sinEste = prev.filter((p) => p.peerId !== msg.remitente);
            return [
              ...sinEste,
              {
                peerId: msg.remitente,
                usuario: msg.usuario || "Aventurero",
                esDm: Boolean(msg.esDm),
                enVoz: Boolean(msg.payload?.enVoz),
                silenciado: Boolean(msg.payload?.silenciado),
              },
            ];
          });
          return;
        }

        if (msg.tipo === "presencia_salir") {
          setParticipantes((prev) => prev.filter((p) => p.peerId !== msg.remitente));
          cerrarPeer(msg.remitente);
          return;
        }

        if (msg.tipo === "voz_solicitar_ofertas") {
          if (enVozRef.current) {
            await iniciarLlamadaHacia(msg.remitente);
          }
          return;
        }

        if (msg.tipo === "webrtc_oferta" && enVozRef.current) {
          try {
            const pc = crearPeerConnection(msg.remitente);
            await pc.setRemoteDescription(new RTCSessionDescription(msg.payload.sdp));
            const respuesta = await pc.createAnswer();
            await pc.setLocalDescription(respuesta);
            enviarEvento("webrtc_respuesta", { sdp: respuesta }, msg.remitente);
          } catch {
            // Ignorar error de oferta
          }
          return;
        }

        if (msg.tipo === "webrtc_respuesta" && enVozRef.current) {
          const pc = peersRef.current.get(msg.remitente);
          if (pc) {
            try {
              await pc.setRemoteDescription(new RTCSessionDescription(msg.payload.sdp));
            } catch {
              // Ignorar error de respuesta
            }
          }
          return;
        }

        if (msg.tipo === "webrtc_ice" && enVozRef.current) {
          const pc = peersRef.current.get(msg.remitente);
          if (pc && msg.payload?.candidate) {
            try {
              await pc.addIceCandidate(new RTCIceCandidate(msg.payload.candidate));
            } catch {
              // Ignorar candidato ICE invalido
            }
          }
          return;
        }

        onEventoRef.current?.(msg);
      };

      ws.onclose = () => {
        if (desmontado) return;
        setConectadoWs(false);
        reconectarRef.current = window.setTimeout(conectar, 3000);
      };

      ws.onerror = () => {
        ws.close();
      };
    }

    conectar();

    return () => {
      desmontado = true;
      window.clearTimeout(reconectarRef.current);
      if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
        enviarEvento("presencia_salir", {});
      }
      wsRef.current?.close();
      salirDeVoz();
    };
  }, [
    salaId,
    anunciarPresencia,
    cerrarPeer,
    crearPeerConnection,
    enviarEvento,
    iniciarLlamadaHacia,
    salirDeVoz,
  ]);

  return {
    conectadoWs,
    participantes,
    enVoz,
    silenciado,
    efectoVoz,
    setEfectoVoz,
    errorVoz,
    unirseAVoz,
    salirDeVoz,
    alternarSilencio,
    enviarEvento,
  };
}
