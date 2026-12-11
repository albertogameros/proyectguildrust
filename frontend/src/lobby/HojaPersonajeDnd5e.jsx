import { useEffect, useState } from "react";
import ImagenProyecto from "../componentes/ImagenProyecto";
import { createPortal } from "react-dom";
import CapaDados3D from "../componentes/CapaDados3D";
import { useJerarquiaModal } from "../utilidades/jerarquiaModales";
import iconoFuerza from "../../../assets/img/Icons/attributes/strength.svg";
import iconoDestreza from "../../../assets/img/Icons/attributes/dexterity.svg";
import iconoConstitucion from "../../../assets/img/Icons/attributes/constitution.svg";
import iconoInteligencia from "../../../assets/img/Icons/attributes/intelligence.svg";
import iconoSabiduria from "../../../assets/img/Icons/attributes/wisdom.svg";
import iconoCarisma from "../../../assets/img/Icons/attributes/charisma.svg";
import iconoMonedaPlatino from "../../../assets/img/Icons/coins/platino.svg";
import iconoMonedaOro from "../../../assets/img/Icons/coins/oro.svg";
import iconoMonedaElectrum from "../../../assets/img/Icons/coins/electrum.svg";
import iconoMonedaPlata from "../../../assets/img/Icons/coins/plata.svg";
import iconoMonedaCobre from "../../../assets/img/Icons/coins/cobre.svg";
import avatarAventurero from "../../../assets/img/Icons/avatars/adventurer.svg";
import avatarBarbaro from "../../../assets/img/Icons/avatars/barbarian.svg";
import avatarClerigo from "../../../assets/img/Icons/avatars/cleric.svg";
import avatarDragon from "../../../assets/img/Icons/avatars/dragon.svg";
import avatarMago from "../../../assets/img/Icons/avatars/mage.svg";
import avatarPicaro from "../../../assets/img/Icons/avatars/rogue.svg";
import avatarGuerrero from "../../../assets/img/Icons/avatars/warrior.svg";
import {
  ALINEAMIENTOS,
  ATRIBUTOS,
  CLASES_5E,
  EQUIPO_SUGERIDO_CLASE_5E,
  EQUIPO_SUGERIDO_RAZA_5E,
  EQUIPO_SUGERIDO_TRASFONDO_5E,
  PROFICIENCIAS_CLASE_5E,
  PROFICIENCIAS_RAZA_5E,
  PROFICIENCIAS_TRASFONDO_5E,
  RAZAS_5E,
  SUBCLASES_5E,
  TRASFONDOS,
  calcularProficienciasSinAcumular,
  generarIconoObjetoBase,
} from "../../../src/CatalogosData/datosDnd5e";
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

function obtenerAvatarReferente(clase, raza) {
  if (raza === "Draconido" || raza === "Tiefling") return avatarDragon;
  const mapaClase = {
    Guerrero: avatarGuerrero,
    Paladin: avatarGuerrero,
    Barbaro: avatarBarbaro,
    Mago: avatarMago,
    Hechicero: avatarMago,
    Brujo: avatarMago,
    Picaro: avatarPicaro,
    Explorador: avatarPicaro,
    Clerigo: avatarClerigo,
    Druida: avatarClerigo,
  };
  return mapaClase[clase] || avatarAventurero;
}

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
  Clerigo: { clave: "sabiduria", etiqueta: "Sabiduría (SAB)" },
  Druida: { clave: "sabiduria", etiqueta: "Sabiduría (SAB)" },
  Explorador: { clave: "sabiduria", etiqueta: "Sabiduría (SAB)" },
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

const SERIE_ESTANDAR_BASE = [15, 14, 13, 12, 10, 8];
const COSTO_PUNTOS_BASE = { 8: 0, 9: 1, 10: 2, 11: 3, 12: 4, 13: 5, 14: 7, 15: 9 };

function tirar4d6Base() {
  const dados = Array.from({ length: 4 }, () => Math.floor(Math.random() * 6) + 1);
  let indiceMenor = 0;
  for (let i = 1; i < dados.length; i += 1) {
    if (dados[i] < dados[indiceMenor]) indiceMenor = i;
  }
  const total = dados.reduce((acc, val, idx) => (idx === indiceMenor ? acc : acc + val), 0);
  return { id: `tbase-${Date.now()}-${Math.random()}`, dados, indiceMenor, total };
}

/**
 * Identifica objetos equipados o pasivos en el inventario que otorgan bonificadores
 * a atributos (Fuerza, Destreza, Constitucion, Inteligencia, Sabiduria, Carisma) o CA.
 */
function calcularBonosEquipo(inventario = []) {
  const bonos = {
    fuerza: 0,
    destreza: 0,
    constitucion: 0,
    inteligencia: 0,
    sabiduria: 0,
    carisma: 0,
    ca: 0,
  };
  const fuentes = {
    fuerza: [],
    destreza: [],
    constitucion: [],
    inteligencia: [],
    sabiduria: [],
    carisma: [],
    ca: [],
  };

  const patrones = [
    ["fuerza", /(?:fuerza|fue)\s*\+?(\d+)/i],
    ["destreza", /(?:destreza|des)\s*\+?(\d+)/i],
    ["constitucion", /(?:constitucion|con)\s*\+?(\d+)/i],
    ["inteligencia", /(?:inteligencia|int)\s*\+?(\d+)/i],
    ["sabiduria", /(?:sabiduria|sab)\s*\+?(\d+)/i],
    ["carisma", /(?:carisma|car)\s*\+?(\d+)/i],
    ["ca", /(?:ca|armadura)\s*\+?(\d+)/i],
  ];

  for (const item of inventario) {
    const activo = item.equipado || item.modoActivacion === "Pasivo";
    if (!activo) continue;

    const texto = [
      item.nombre || "",
      item.notas || "",
      ...(Array.isArray(item.bonificadores) ? item.bonificadores : []),
    ].join(" ");

    for (const [clave, regex] of patrones) {
      const match = texto.match(regex);
      if (match) {
        const valor = Number(match[1]) || 0;
        if (valor > 0) {
          bonos[clave] += valor;
          fuentes[clave].push(`${item.nombre} (+${valor})`);
        }
      }
    }
  }

  return { bonos, fuentes };
}

export default function HojaPersonajeDnd5e({
  personaje,
  onActualizar,
  onEditarPersonaje,
  onCerrar,
  soloLectura = false,
}) {
  const estaEnCampania = Boolean(personaje.campaniaId || personaje.campania);
  const [nombreBase, setNombreBase] = useState(personaje.nombre || "");
  const [razaActual, setRazaActual] = useState(personaje.raza || "Humano");
  const { zIndex: zIndexHoja } = useJerarquiaModal(true, onCerrar);
  const [claseActual, setClaseActual] = useState(personaje.clase || "Guerrero");
  const [atributosEditables, setAtributosEditables] = useState({
    fuerza: Number(personaje.fuerza) || 10,
    destreza: Number(personaje.destreza) || 10,
    constitucion: Number(personaje.constitucion) || 10,
    inteligencia: Number(personaje.inteligencia) || 10,
    sabiduria: Number(personaje.sabiduria) || 10,
    carisma: Number(personaje.carisma) || 10,
  });
  const dadoGolpe = DADO_GOLPE_CLASE[claseActual] || 8;
  const infoRaza = RAZAS_5E[razaActual] || RAZAS_5E.Humano;
  const infoClase = CLASES_5E[claseActual] || CLASES_5E.Guerrero;

  const [paginaLibro, setPaginaLibro] = useState(1); // 0 = Datos Base (izq), 1 = Hoja Principal, 2 = Hoja Derecha (en blanco)
  const [nivel, setNivel] = useState(Math.max(1, Number(personaje.nivel) || 1));
  const [inspiracion, setInspiracion] = useState(Boolean(personaje.inspiracion));
  const [subclase, setSubclase] = useState(
    personaje.subclase || (SUBCLASES_5E[claseActual]?.[0] ?? "")
  );
  const [alineamiento, setAlineamiento] = useState(personaje.alineamiento || "Neutral Bueno");
  const [trasfondoTipo, setTrasfondoTipo] = useState(personaje.trasfondoTipo || "Héroe del Pueblo");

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

  // Tercera hoja: Personalidad, apariencia, aliados y tesoros
  const [edad, setEdad] = useState(personaje.edad || "");
  const [altura, setAltura] = useState(personaje.altura || "");
  const [pesoFisico, setPesoFisico] = useState(personaje.pesoFisico || "");
  const [ojos, setOjos] = useState(personaje.ojos || "");
  const [piel, setPiel] = useState(personaje.piel || "");
  const [cabello, setCabello] = useState(personaje.cabello || "");
  const [rasgosPersonalidad, setRasgosPersonalidad] = useState(personaje.rasgosPersonalidad || "");
  const [ideales, setIdeales] = useState(personaje.ideales || "");
  const [vinculos, setVinculos] = useState(personaje.vinculos || "");
  const [defectos, setDefectos] = useState(personaje.defectos || "");
  const [aliadosOrganizaciones, setAliadosOrganizaciones] = useState(
    personaje.aliadosOrganizaciones || ""
  );
  const [historiaCompleta, setHistoriaCompleta] = useState(
    personaje.historiaCompleta || personaje.historia || ""
  );
  const [trasfondoCompleto, setTrasfondoCompleto] = useState(
    personaje.trasfondoCompleto || personaje.detalleTrasfondo || ""
  );
  const [salvacionesMuerteExitos, setSalvacionesMuerteExitos] = useState(() =>
    Array.isArray(personaje.salvacionesMuerteExitos) && personaje.salvacionesMuerteExitos.length === 3
      ? personaje.salvacionesMuerteExitos.map(Boolean)
      : [false, false, false]
  );
  const [salvacionesMuerteFallos, setSalvacionesMuerteFallos] = useState(() =>
    Array.isArray(personaje.salvacionesMuerteFallos) && personaje.salvacionesMuerteFallos.length === 3
      ? personaje.salvacionesMuerteFallos.map(Boolean)
      : [false, false, false]
  );
  const [tesoros, setTesoros] = useState(personaje.tesoros || "");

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
      personaje.trasfondoTipo || "Héroe del Pueblo"
    );
    return new Set(Object.keys(calculadas).filter((hab) => calculadas[hab]));
  });

  const [pestana, setPestana] = useState("combate");
  const [modalBolsa, setModalBolsa] = useState(false);
  const [modalInventario, setModalInventario] = useState(false);
  const [mostrarSugerencias, setMostrarSugerencias] = useState(true);
  const [eleccionesSugeridas, setEleccionesSugeridas] = useState({});
  const [helperActivo, setHelperActivo] = useState(null);
  const [notificacionGuardado, setNotificacionGuardado] = useState("");
  const [modoAtributosBase, setModoAtributosBase] = useState("manual");
  const [tiradasBase4d6, setTiradasBase4d6] = useState([]);
  const [asignadosBaseDados, setAsignadosBaseDados] = useState({});
  const [asignadosBaseEstandar, setAsignadosBaseEstandar] = useState({});
  const [animacionBase4d6, setAnimacionBase4d6] = useState(null);

  const indicesUsadosBaseDados = new Set(Object.values(asignadosBaseDados));
  const indicesUsadosBaseEstandar = new Set(Object.values(asignadosBaseEstandar));

  function soltarFichaBase(evento, claveAtributo, tipo) {
    evento.preventDefault();
    if (estaEnCampania) return;
    const indice = Number(evento.dataTransfer.getData("text/plain"));
    if (Number.isNaN(indice)) return;

    if (tipo === "estandar") {
      const valor = SERIE_ESTANDAR_BASE[indice];
      if (valor === undefined) return;
      setAsignadosBaseEstandar((prev) => {
        const copia = { ...prev };
        for (const k of Object.keys(copia)) {
          if (copia[k] === indice) delete copia[k];
        }
        copia[claveAtributo] = indice;
        return copia;
      });
      setAtributosEditables((prev) => ({ ...prev, [claveAtributo]: valor }));
    } else {
      const tirada = tiradasBase4d6[indice];
      if (!tirada) return;
      setAsignadosBaseDados((prev) => {
        const copia = { ...prev };
        for (const k of Object.keys(copia)) {
          if (copia[k] === indice) delete copia[k];
        }
        copia[claveAtributo] = indice;
        return copia;
      });
      setAtributosEditables((prev) => ({ ...prev, [claveAtributo]: tirada.total }));
    }
  }

  const puntosUsadosBase = Object.values(atributosEditables).reduce(
    (acc, val) => acc + (COSTO_PUNTOS_BASE[Math.max(8, Math.min(15, Number(val) || 8))] ?? 0),
    0
  );
  const puntosRestantesBase = 27 - puntosUsadosBase;

  function ajustarCompraBase(clave, delta) {
    if (estaEnCampania) return;
    setAtributosEditables((prev) => {
      const actual = Math.max(8, Math.min(15, Number(prev[clave]) || 8));
      const siguiente = actual + delta;
      if (siguiente < 8 || siguiente > 15) return prev;
      const costoDelta = COSTO_PUNTOS_BASE[siguiente] - COSTO_PUNTOS_BASE[actual];
      if (puntosRestantesBase - costoDelta < 0) return prev;
      return { ...prev, [clave]: siguiente };
    });
  }

  useEffect(() => {
    if (!notificacionGuardado) return undefined;
    const t = window.setTimeout(() => setNotificacionGuardado(""), 2800);
    return () => window.clearTimeout(t);
  }, [notificacionGuardado]);

  // Bolsa de monedas (inicia en 0; el DM asigna las monedas al inicio de la aventura)
  const [monedas, setMonedas] = useState(
    personaje.monedas || { pc: 0, pp: 0, pe: 0, po: 0, ppt: 0 }
  );

  // Inventario (inicia vacio; el jugador puede tomar sugerencias de clase/trasfondo/raza)
  const [objetos, setObjetos] = useState(personaje.inventario || []);

  // Calculo dinamico de bonificadores de equipo equipado / pasivo
  const { bonos: bonosEquipo, fuentes: fuentesEquipo } = calcularBonosEquipo(objetos);

  function obtenerTotalAtributo(clave) {
    return (Number(atributosEditables[clave]) || 10) + (bonosEquipo[clave] || 0);
  }

  const modDesEfectivo = modNum(obtenerTotalAtributo("destreza"));
  const modConEfectivo = modNum(obtenerTotalAtributo("constitucion"));
  const modSabEfectivo = modNum(obtenerTotalAtributo("sabiduria"));
  const caConEquipo = ca + (bonosEquipo.ca || 0);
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
    tiempo: "1 acción",
    componentes: "V, S",
    salvacion: "",
    notas: "",
  });
  const [espaciosN1Total, setEspaciosN1Total] = useState(personaje.espaciosN1Total ?? 2);
  const [espaciosN1Gastados, setEspaciosN1Gastados] = useState(personaje.espaciosN1Gastados ?? 0);

  const percepcionPasiva =
    10 + modSabEfectivo + (habilidadesComp.has("percepcion") ? bonifComp : 0);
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

  const mapaRazaProf = PROFICIENCIAS_RAZA_5E[razaActual] || {};
  const mapaClaseProf = PROFICIENCIAS_CLASE_5E[claseActual] || {};
  const mapaTrasfondoProf = PROFICIENCIAS_TRASFONDO_5E[trasfondoTipo] || {};

  const desgloseAtributos = ATRIBUTOS.map((atr) => {
    const total = Number(personaje[atr.clave]) || 10;
    const bono = infoRaza.bonos[atr.clave] || 0;
    const base = total - bono;
    const mod = modNum(total);
    return bono > 0
      ? `${atr.nombre}: tu raza ${razaActual} suma +${bono}. Base ${base} + ${bono} (raza) = ${total} -> Modificador ${fmtMod(mod)}.`
      : `${atr.nombre}: tu raza ${razaActual} no suma bono aqui. Base ${base} = ${total} -> Modificador ${fmtMod(mod)}.`;
  });

  const salvacionesDeClase = SALVACIONES_CLASE[claseActual] || [];
  const desgloseSalvaciones = ATRIBUTOS.map((atr) => {
    const mod = modNum(personaje[atr.clave]);
    const tieneComp = salvacionesComp.has(atr.clave);
    const total = mod + (tieneComp ? bonifComp : 0);
    const origen = salvacionesDeClase.includes(atr.clave)
      ? `otorgada por tu clase ${claseActual}`
      : "marcada manualmente";
    return tieneComp
      ? `${atr.nombre}: ${fmtMod(mod)} (del atributo ${atr.nombre}) + ${fmtMod(bonifComp)} de competencia (${origen}) = ${fmtMod(total)}.`
      : `${atr.nombre}: ${fmtMod(mod)} (solo del atributo ${atr.nombre}, sin competencia) = ${fmtMod(total)}.`;
  });

  const desgloseHabilidades = HABILIDADES_5E.filter((hab) => habilidadesComp.has(hab.id)).map(
    (hab) => {
      const fuentes = [];
      if (mapaRazaProf[hab.id]) fuentes.push(`Raza (${razaActual})`);
      if (mapaClaseProf[hab.id]) fuentes.push(`Clase (${claseActual})`);
      if (mapaTrasfondoProf[hab.id]) fuentes.push(`Trasfondo (${trasfondoTipo})`);
      const origenTexto =
        fuentes.length > 0 ? fuentes.join(" y ") : "seleccion manual en la hoja";
      const atrObj = ATRIBUTOS.find((a) => a.clave === hab.atr);
      const mod = modNum(personaje[hab.atr]);
      const total = mod + bonifComp;
      return `${hab.nombre}: proficiencia obtenida por ${origenTexto}${fuentes.length > 1 ? " (no se acumula)" : ""}. Calculo: ${fmtMod(mod)} tomado de ${atrObj?.nombre || hab.sigla} + ${fmtMod(bonifComp)} de proficiencia = ${fmtMod(total)}.`;
    }
  );

  const avatarReferente = obtenerAvatarReferente(claseActual, razaActual);

  const guiasCalculo = {
    identidad: {
      titulo: "Origen de tu Competencia y Dado de Golpe",
      referentes: [
        { etiqueta: "Raza", valor: razaActual, icono: avatarReferente },
        { etiqueta: "Clase", valor: claseActual, icono: avatarReferente },
        { etiqueta: "Alineamiento", valor: alineamiento, icono: avatarAventurero },
      ],
      items: [
        {
          icono: avatarReferente,
          texto: `Nivel actual (${razaActual} · ${claseActual}):`,
          valores: [`Nv.${nivel}`, fmtMod(bonifComp)],
          detalle: "Escala oficial 5e: Nv.1-4 (+2), Nv.5-8 (+3), Nv.9-12 (+4), Nv.13-16 (+5), Nv.17-20 (+6).",
        },
        {
          icono: ICONOS_ATRIBUTO.constitucion,
          texto: `Dado de Golpe otorgado por tu clase ${claseActual}:`,
          valores: [`d${dadoGolpe}`],
          detalle: "Define tus Puntos de Golpe maximos y curación en descanso corto.",
        },
      ],
    },
    atributos: {
      titulo: `Origen de tus Atributos (Raza: ${razaActual} + Equipo)`,
      referentes: [
        { etiqueta: "Raza", valor: razaActual, icono: avatarReferente },
        { etiqueta: "Clase", valor: claseActual, icono: avatarReferente },
      ],
      items: ATRIBUTOS.map((atr) => {
        const totalBaseRaza = Number(personaje[atr.clave]) || 10;
        const bonoRaza = infoRaza.bonos[atr.clave] || 0;
        const bonoEq = bonosEquipo[atr.clave] || 0;
        const base = totalBaseRaza - bonoRaza;
        const total = totalBaseRaza + bonoEq;
        const mod = modNum(total);
        const listaFuentes = fuentesEquipo[atr.clave] || [];
        return {
          icono: ICONOS_ATRIBUTO[atr.clave],
          texto: `${atr.nombre}: Base + Raza (${razaActual})${bonoEq > 0 ? " + Equipo" : ""} = Total -> Modificador`,
          valores:
            bonoEq > 0
              ? [String(base), `+${bonoRaza}`, `+${bonoEq}`, String(total), fmtMod(mod)]
              : [String(base), `+${bonoRaza}`, String(total), fmtMod(mod)],
          detalle:
            listaFuentes.length > 0
              ? `Equipo activo detectado: ${listaFuentes.join(", ")}. Modificador: piso((${total} - 10) / 2) = ${fmtMod(mod)}.`
              : `Sin objetos equipados/pasivos para ${atr.nombre}. Modificador: piso((${total} - 10) / 2) = ${fmtMod(mod)}.`,
        };
      }),
    },
    salvaciones: {
      titulo: `Origen de tus Tiradas de Salvacion (Clase: ${claseActual})`,
      referentes: [{ etiqueta: "Clase", valor: claseActual, icono: avatarReferente }],
      items: ATRIBUTOS.map((atr) => {
        const mod = modNum(personaje[atr.clave]);
        const tieneComp = salvacionesComp.has(atr.clave);
        const total = mod + (tieneComp ? bonifComp : 0);
        const origen = salvacionesDeClase.includes(atr.clave)
          ? `tu clase ${claseActual}`
          : "selección manual";
        return {
          icono: ICONOS_ATRIBUTO[atr.clave],
          texto: `${atr.nombre}: ${tieneComp ? `Mod. + Competencia (${origen})` : "Solo Modificador (sin competencia)"}`,
          valores: tieneComp
            ? [fmtMod(mod), fmtMod(bonifComp), fmtMod(total)]
            : [fmtMod(mod), fmtMod(total)],
          detalle: tieneComp
            ? `${fmtMod(mod)} de ${atr.nombre} + ${fmtMod(bonifComp)} de competencia = ${fmtMod(total)}.`
            : `${fmtMod(mod)} tomado directamente de ${atr.nombre}.`,
        };
      }),
    },
    habilidades: {
      titulo: "Origen de tus Skill Proficiencies (Raza + Clase + Trasfondo)",
      referentes: [
        { etiqueta: "Raza", valor: razaActual, icono: avatarReferente },
        { etiqueta: "Clase", valor: claseActual, icono: avatarReferente },
        { etiqueta: "Trasfondo", valor: trasfondoTipo, icono: avatarAventurero },
      ],
      items:
        HABILIDADES_5E.filter((hab) => habilidadesComp.has(hab.id)).map((hab) => {
          const fuentes = [];
          if (mapaRazaProf[hab.id]) fuentes.push(`Raza (${razaActual})`);
          if (mapaClaseProf[hab.id]) fuentes.push(`Clase (${claseActual})`);
          if (mapaTrasfondoProf[hab.id]) fuentes.push(`Trasfondo (${trasfondoTipo})`);
          const origenTexto = fuentes.length > 0 ? fuentes.join(" y ") : "seleccion manual";
          const atrObj = ATRIBUTOS.find((a) => a.clave === hab.atr);
          const mod = modNum(personaje[hab.atr]);
          const total = mod + bonifComp;
          return {
            icono: ICONOS_ATRIBUTO[hab.atr],
            texto: `${hab.nombre} (${atrObj?.nombre || hab.sigla}): proficiencia por ${origenTexto}`,
            valores: [fmtMod(mod), fmtMod(bonifComp), fmtMod(total)],
            detalle: `${fmtMod(mod)} tomado de ${atrObj?.nombre || hab.sigla} + ${fmtMod(bonifComp)} de proficiencia${fuentes.length > 1 ? " (sin acumular)" : ""} = ${fmtMod(total)}.`,
          };
        }),
    },
    salvacionesMuerte: {
      titulo: "Salvaciones contra Muerte",
      referentes: [
        { etiqueta: "PG Actuales", valor: `${pgActual}/${pgMax}`, icono: ICONOS_ATRIBUTO.constitucion },
        { etiqueta: "Clase", valor: claseActual, icono: avatarReferente },
      ],
      items: [
        {
          icono: ICONOS_ATRIBUTO.constitucion,
          texto: "Como funciona y calculo",
          valores: ["1d20", "10+"],
          detalle:
            "Cuando caes a 0 Puntos de Golpe, al inicio de cada turno tiras 1d20 sin modificadores. Un 10 o más cuenta como 1 Exito; un 9 o menos cuenta como 1 Fallo. Con 3 Exitos te estabilizas; con 3 Fallos mueres.",
        },
        {
          icono: ICONOS_ATRIBUTO.sabiduria,
          texto: "Resultados críticos (1 y 20 natural)",
          valores: ["20 = +1 PG", "1 = 2 Fallos"],
          detalle:
            "Sacar un 20 natural te devuelve 1 PG de inmediato y recuperas la consciencia. Sacar un 1 natural marca 2 casillas de Fallo a la vez.",
        },
        {
          icono: avatarAventurero,
          texto: "Ejemplo básico",
          valores: ["14 → Exito", "6 → Fallo"],
          detalle:
            "Tu personaje cae a 0 PG. En tu turno tiras 1d20 y sacas 14: marcas 1 círculo verde de Exito. En el siguiente turno sacas 6: marcas 1 círculo rojo de Fallo. Al recibir curación o estabilizarte, todas las casillas se reinician.",
        },
      ],
    },
    bonificadorCompetencia: {
      titulo: "Bonificador por Competencia",
      referentes: [
        { etiqueta: "Nivel", valor: `Nv. ${nivel}`, icono: avatarReferente },
        { etiqueta: "Bonificador", valor: fmtMod(bonifComp), icono: ICONOS_ATRIBUTO.inteligencia },
      ],
      items: [
        {
          icono: ICONOS_ATRIBUTO.inteligencia,
          texto: "Calculo según tu nivel total",
          valores: [`Nv.${nivel}`, fmtMod(bonifComp)],
          detalle:
            "Formula oficial D&D 5e/5.5e: techo(Nivel / 4) + 1. Escala: Nv.1-4 (+2), Nv.5-8 (+3), Nv.9-12 (+4), Nv.13-16 (+5), Nv.17-20 (+6).",
        },
        {
          icono: avatarReferente,
          texto: "Como funciona",
          valores: ["Ataques", "Habilidades", "CD"],
          detalle:
            "Representa tu entrenamiento. Se suma a ataques con armas competentes, habilidades y salvaciones con competencia, y a la CD de salvación de tus conjuros. Nunca se suma dos veces (salvo con Pericia).",
        },
        {
          icono: ICONOS_ATRIBUTO.fuerza,
          texto: "Ejemplo básico",
          valores: ["1d20", "+3", fmtMod(bonifComp)],
          detalle:
            `Si atacas con un arma en la que eres competente y tienes +3 en Fuerza, sumas tu Bonificador por Competencia (${fmtMod(bonifComp)}) al resultado: 1d20 + 3 ${fmtMod(bonifComp)}.`,
        },
      ],
    },
    dadosGolpe: {
      titulo: "Dados de Golpe",
      referentes: [
        { etiqueta: "Clase", valor: claseActual, icono: avatarReferente },
        { etiqueta: "Reserva Total", valor: `${nivel}d${dadoGolpe}`, icono: ICONOS_ATRIBUTO.constitucion },
      ],
      items: [
        {
          icono: ICONOS_ATRIBUTO.constitucion,
          texto: "Calculo de tu reserva",
          valores: [`${nivel}`, `d${dadoGolpe}`],
          detalle:
            `Tu clase (${claseActual}) determina el tipo de dado (d${dadoGolpe}) y tu nivel determina cuantos dados tienes en total (${nivel}d${dadoGolpe}).`,
        },
        {
          icono: ICONOS_ATRIBUTO.sabiduria,
          texto: "Como funcionan en descansos",
          valores: ["Descanso corto", "Curacion"],
          detalle:
            "En un descanso corto (1 hora) puedes gastar uno o más Dados de Golpe para recuperar PG. En un descanso largo (8 horas) recuperas hasta la mitad de tus Dados de Golpe totales (minimo 1).",
        },
        {
          icono: avatarAventurero,
          texto: "Ejemplo básico",
          valores: [`1d${dadoGolpe}`, fmtMod(modCon), `+${Math.max(1, 6 + modCon)} PG`],
          detalle:
            `Durante un descanso corto gastas 1d${dadoGolpe} y sacas un 6. Sumas tu modificador de Constitucion (${fmtMod(modCon)}) y recuperas ${Math.max(1, 6 + modCon)} Puntos de Golpe.`,
        },
      ],
    },
    combate: {
      titulo: "Origen de tus Estadisticas de Combate y Defensa",
      referentes: [
        { etiqueta: "Clase", valor: claseActual, icono: avatarReferente },
        { etiqueta: "Alineamiento", valor: alineamiento, icono: avatarAventurero },
      ],
      items: [
        {
          icono: ICONOS_ATRIBUTO.destreza,
          texto: `Clase de Armadura (CA): 10 + Mod. Destreza${bonosEquipo.ca > 0 ? " + Equipo" : ""}`,
          valores:
            bonosEquipo.ca > 0
              ? ["10", fmtMod(modDesEfectivo), `+${bonosEquipo.ca}`, String(caConEquipo)]
              : ["10", fmtMod(modDesEfectivo), String(caConEquipo)],
          detalle:
            fuentesEquipo.ca.length > 0
              ? `Equipo defensivo activo: ${fuentesEquipo.ca.join(", ")}.`
              : "Sin armadura o equipo pasivo de CA detectado en inventario.",
        },
        {
          icono: ICONOS_ATRIBUTO.constitucion,
          texto: `Puntos de Golpe Maximos (Clase ${claseActual}, d${dadoGolpe} + Mod. Constitucion):`,
          valores: [`d${dadoGolpe}`, fmtMod(modCon), String(pgCalculado)],
          detalle: `Nivel 1: ${dadoGolpe} + ${fmtMod(modCon)}; niveles extra: ${Math.floor(dadoGolpe / 2) + 1} + ${fmtMod(modCon)} por nivel.`,
        },
        {
          icono: ICONOS_ATRIBUTO.destreza,
          texto: "Iniciativa: proviene directamente de tu Destreza",
          valores: [fmtMod(modDes)],
          detalle: "Define el orden de turno al iniciar un combate.",
        },
        {
          icono: ICONOS_ATRIBUTO.sabiduria,
          texto: "Percepción Pasiva: 10 + Mod. Sabiduría + Proficiencia en Percepción",
          valores: [
            "10",
            fmtMod(modSab),
            habilidadesComp.has("percepcion") ? fmtMod(bonifComp) : "+0",
            String(percepcionPasiva),
          ],
          detalle: "Usada por el DM para detectar peligros ocultos sin tirar dados.",
        },
      ],
    },
  };

  function guardarCambiosHoja(seccion = "Hoja de personaje") {
    if (soloLectura) return;
    if (typeof onActualizar === "function") {
      onActualizar({
        ...personaje,
        nombre: nombreBase.trim() || personaje.nombre,
        raza: razaActual,
        clase: claseActual,
        ...atributosEditables,
        nivel: String(nivel),
        inspiracion,
        subclase,
        alineamiento,
        trasfondoTipo,
        ca,
        pgMax,
        pgActual,
        pgTemp,
        armaduraTexto,
        armasTexto,
        conjurosTexto,
        edad,
        altura,
        pesoFisico,
        ojos,
        piel,
        cabello,
        rasgosPersonalidad,
        ideales,
        vinculos,
        defectos,
        aliadosOrganizaciones,
        historiaCompleta,
        trasfondoCompleto,
        salvacionesMuerteExitos,
        salvacionesMuerteFallos,
        tesoros,
        salvacionesComp: [...salvacionesComp],
        habilidadesComp: [...habilidadesComp],
        monedas,
        inventario: objetos,
        trucos,
        espaciosN1Total,
        espaciosN1Gastados,
      });
    }
    setNotificacionGuardado(`${seccion}: guardado correctamente.`);
  }

  function desglosarObjetosSugerencia(sug) {
    const partes = sug.nombre
      .split(/\s*\+\s*|\s+y\s+/i)
      .map((p) => p.trim())
      .filter(Boolean);

    const pesoPorParte =
      partes.length > 0 ? Number(((Number(sug.peso) || 0) / partes.length).toFixed(2)) : 0;

    return partes.map((parte, idx) => {
      let cantidad = 1;
      let nombreLimpio = parte;

      const matchNumero = parte.match(/^(\d+)\s+(.+)$/);
      const matchDos = parte.match(/^dos\s+(.+)$/i);

      if (matchNumero) {
        cantidad = Number(matchNumero[1]) || 1;
        nombreLimpio = matchNumero[2].trim();
      } else if (matchDos) {
        cantidad = 2;
        nombreLimpio = matchDos[1].trim();
      }

      nombreLimpio = nombreLimpio.charAt(0).toUpperCase() + nombreLimpio.slice(1);

      return {
        id: `sug-${Date.now()}-${idx}-${Math.random()}`,
        nombre: nombreLimpio,
        categoria: sug.categoria || "Equipo",
        cantidad,
        peso: pesoPorParte,
        equipado: false,
        notas: sug.notas || "",
        iconoUrl: generarIconoObjetoBase(sug.icono),
      };
    });
  }

  function agregarObjetoSugerido(claveGrupo, sug) {
    if (eleccionesSugeridas[claveGrupo]) return;
    const nuevos = desglosarObjetosSugerencia(sug);
    const idsAgregados = nuevos.map((item) => item.id);
    setObjetos((prev) => [...nuevos, ...prev]);
    setEleccionesSugeridas((prev) => ({
      ...prev,
      [claveGrupo]: { opcionNombre: sug.nombre, idsAgregados },
    }));
  }

  function deshacerGrupoSugerido(claveGrupo) {
    const eleccion = eleccionesSugeridas[claveGrupo];
    if (!eleccion) return;
    const idsSet = new Set(eleccion.idsAgregados);
    setObjetos((prev) => prev.filter((item) => !idsSet.has(item.id)));
    setEleccionesSugeridas((prev) => {
      const copia = { ...prev };
      delete copia[claveGrupo];
      return copia;
    });
  }

  function deshacerTodasSugerencias() {
    const todosIds = new Set(
      Object.values(eleccionesSugeridas).flatMap((e) => e.idsAgregados)
    );
    setObjetos((prev) => prev.filter((item) => !todosIds.has(item.id)));
    setEleccionesSugeridas({});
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
      tiempo: "1 acción",
      componentes: "V, S",
      salvacion: "",
      notas: "",
    });
  }

  return createPortal(
    <div className="modal-fondo" style={{ zIndex: zIndexHoja }} onClick={onCerrar}>
      <div
        className={`libro-modal-envoltorio ${soloLectura ? "hoja5e-solo-lectura" : ""}`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Flecha izquierda fuera del modal */}
        <button
          type="button"
          className="libro-flecha libro-flecha-izq"
          disabled={paginaLibro === 0}
          onClick={() => setPaginaLibro((p) => Math.max(0, p - 1))}
          title="Ir a la hoja izquierda (Datos Base)"
          aria-label="Hoja anterior"
        >
          &#9664;
        </button>

        <article
          className="hoja5e-contenedor"
          role="dialog"
          aria-modal="true"
          aria-label={`Hoja de personaje D&D 5e de ${personaje.nombre}`}
        >
          <header className="hoja5e-barra-titulo">
            <span>
              {paginaLibro === 0
                ? "HOJA IZQUIERDA — DATOS BASE DEL PERSONAJE"
                : paginaLibro === 2
                  ? "HOJA DERECHA — PERSONALIDAD Y TRASFONDO"
                  : "HOJA DE PERSONAJE — DUNGEONS & DRAGONS 5E"}
            </span>
            <div className="hoja5e-acciones-top">
              <span className="libro-indicador-pagina">Pagina {paginaLibro + 1} / 3</span>
              <button type="button" className="hoja5e-cerrar" onClick={onCerrar} aria-label="Cerrar">
                &times;
              </button>
            </div>
          </header>

          {notificacionGuardado && (
            <div className="hoja5e-toast-guardado" role="status" aria-live="polite">
              <span>{notificacionGuardado}</span>
            </div>
          )}

          {/* PAGINA 0: HOJA IZQUIERDA (DATOS BASE) */}
          {paginaLibro === 0 && (
            <section className="hoja5e-panel hoja-pagina-base">
              <h3>DATOS BASE DEL PERSONAJE</h3>
              {estaEnCampania && (
                <p className="hoja-aviso-bloqueo">
                  Este personaje ya esta inscrito en una campania: solo puedes modificar el{" "}
                  <strong>Nombre</strong>; los demas datos base estan bloqueados.
                </p>
              )}

              <div className="hoja5e-grid-3">
                <label>
                  Nombre
                  <input
                    type="text"
                    value={nombreBase}
                    onChange={(e) => setNombreBase(e.target.value)}
                  />
                </label>
                <label>
                  Raza
                  <select
                    value={razaActual}
                    disabled={estaEnCampania}
                    onChange={(e) => setRazaActual(e.target.value)}
                  >
                    {Object.keys(RAZAS_5E).map((r) => (
                      <option key={r} value={r}>{r}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Clase
                  <select
                    value={claseActual}
                    disabled={estaEnCampania}
                    onChange={(e) => {
                      const nuevaClase = e.target.value;
                      setClaseActual(nuevaClase);
                      setSubclase(SUBCLASES_5E[nuevaClase]?.[0] || "");
                    }}
                  >
                    {Object.keys(CLASES_5E).map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Subclase
                  <select
                    value={subclase}
                    disabled={estaEnCampania}
                    onChange={(e) => setSubclase(e.target.value)}
                  >
                    {(SUBCLASES_5E[claseActual] || ["Sin subclase"]).map((sub) => (
                      <option key={sub} value={sub}>{sub}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Alineamiento
                  <select
                    value={alineamiento}
                    disabled={estaEnCampania}
                    onChange={(e) => setAlineamiento(e.target.value)}
                  >
                    {ALINEAMIENTOS.map((a) => <option key={a} value={a}>{a}</option>)}
                  </select>
                </label>
                <label>
                  Trasfondo
                  <select
                    value={trasfondoTipo}
                    disabled={estaEnCampania}
                    onChange={(e) => setTrasfondoTipo(e.target.value)}
                  >
                    {TRASFONDOS.map((t) => <option key={t} value={t}>{t}</option>)}
                  </select>
                </label>
              </div>

              <h3>ATRIBUTOS BASE</h3>
              <div className="dnd-atributos-cabecera">
                <span>
                  Metodo de calculo de puntos{estaEnCampania ? " (bloqueado en campaña)" : ""}:
                </span>
                <div className="dnd-tabs-modo">
                  {[
                    ["manual", "Manual"],
                    ["estandar", "Serie estándar"],
                    ["compra", "Compra de puntos (27)"],
                    ["dados", "Juego de dados (4d6)"],
                  ].map(([id, etiqueta]) => (
                    <button
                      type="button"
                      key={id}
                      disabled={estaEnCampania}
                      className={modoAtributosBase === id ? "activo" : ""}
                      onClick={() => {
                        if (estaEnCampania) return;
                        setModoAtributosBase(id);
                        if (id === "estandar") {
                          setAtributosEditables({
                            fuerza: 15,
                            destreza: 14,
                            constitucion: 13,
                            inteligencia: 12,
                            sabiduria: 10,
                            carisma: 8,
                          });
                        } else if (id === "compra") {
                          setAtributosEditables({
                            fuerza: 8,
                            destreza: 8,
                            constitucion: 8,
                            inteligencia: 8,
                            sabiduria: 8,
                            carisma: 8,
                          });
                        }
                      }}
                    >
                      {etiqueta}
                    </button>
                  ))}
                </div>
              </div>

              {!estaEnCampania && modoAtributosBase === "compra" && (
                <div className="dnd-panel-modo">
                  <div className="dnd-modo-fila">
                    <div className="dnd-fichas-grupo">
                      <strong>Compra de puntos (8–15):</strong> Puntos restantes:
                      <span className="dnd-badge-puntos">{puntosRestantesBase}</span> / 27
                    </div>
                    <button
                      type="button"
                      className="dnd-btn-secundario"
                      onClick={() =>
                        setAtributosEditables({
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
                </div>
              )}

              {!estaEnCampania && modoAtributosBase === "estandar" && (
                <div className="dnd-panel-modo">
                  <div className="dnd-modo-fila">
                    <div className="dnd-fichas-grupo">
                      <span><strong>Serie estándar:</strong> arrastra cada valor hacia un atributo:</span>
                      {SERIE_ESTANDAR_BASE.map((v, idx) => (
                        <span
                          key={idx}
                          draggable={!indicesUsadosBaseEstandar.has(idx)}
                          onDragStart={(e) => e.dataTransfer.setData("text/plain", String(idx))}
                          className={`dnd-ficha-valor ${
                            indicesUsadosBaseEstandar.has(idx) ? "usada" : ""
                          }`}
                        >
                          {v}
                        </span>
                      ))}
                    </div>
                    <button
                      type="button"
                      className="dnd-btn-secundario"
                      onClick={() => setAsignadosBaseEstandar({})}
                    >
                      RESTABLECER
                    </button>
                  </div>
                </div>
              )}

              {!estaEnCampania && modoAtributosBase === "dados" && (
                <div className="dnd-panel-modo">
                  <div className="dnd-modo-dados">
                    <p className="dnd-modo-texto">
                      <strong>4d6 (descarta el menor):</strong> Tiradas: {tiradasBase4d6.length} / 6
                      {tiradasBase4d6.length === 6 &&
                        " — Arrastra cada resultado hacia un atributo."}
                    </p>
                    <div className="dnd-dados-botones">
                      <button
                        type="button"
                        className="dnd-btn-secundario"
                        disabled={tiradasBase4d6.length >= 6 || Boolean(animacionBase4d6)}
                        onClick={() => setAnimacionBase4d6(tirar4d6Base())}
                      >
                        {animacionBase4d6 ? "LANZANDO..." : "LANZAR 4D6"}
                      </button>
                      <button
                        type="button"
                        className="dnd-btn-borde"
                        disabled={tiradasBase4d6.length >= 6 || Boolean(animacionBase4d6)}
                        onClick={() =>
                          setTiradasBase4d6((prev) => [
                            ...prev,
                            ...Array.from({ length: 6 - prev.length }, () => tirar4d6Base()),
                          ])
                        }
                      >
                        LANZAR TODOS
                      </button>
                      <button
                        type="button"
                        className="dnd-btn-rojo"
                        onClick={() => {
                          setTiradasBase4d6([]);
                          setAsignadosBaseDados({});
                        }}
                      >
                        Reiniciar
                      </button>
                    </div>

                    {tiradasBase4d6.length > 0 && (
                      <div className="dnd-tiradas-rejilla">
                        {tiradasBase4d6.map((t) => (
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

                    {tiradasBase4d6.length > 0 && (
                      <div className="dnd-fichas-grupo">
                        <span>Valores disponibles (arrastra a un atributo):</span>
                        {tiradasBase4d6.map((t, idx) => (
                          <span
                            key={t.id}
                            draggable={!indicesUsadosBaseDados.has(idx)}
                            onDragStart={(e) => e.dataTransfer.setData("text/plain", String(idx))}
                            className={`dnd-ficha-valor ${
                              indicesUsadosBaseDados.has(idx) ? "usada" : ""
                            }`}
                          >
                            {t.total}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              <div className="dnd-atributos-rejilla">
                {ATRIBUTOS.map((atr) => {
                  const val = Number(atributosEditables[atr.clave]) || 10;
                  const bono = infoRaza.bonos[atr.clave] || 0;
                  const esModoArrastre =
                    !estaEnCampania &&
                    (modoAtributosBase === "estandar" || modoAtributosBase === "dados");
                  const tieneAsignado =
                    modoAtributosBase === "estandar"
                      ? asignadosBaseEstandar[atr.clave] !== undefined
                      : asignadosBaseDados[atr.clave] !== undefined;

                  return (
                    <div
                      className="dnd-atributo-card"
                      key={atr.clave}
                      onDragOver={(e) => {
                        if (esModoArrastre) e.preventDefault();
                      }}
                      onDrop={(e) => {
                        if (esModoArrastre) soltarFichaBase(e, atr.clave, modoAtributosBase);
                      }}
                    >
                      <img
                        src={ICONOS_ATRIBUTO[atr.clave]}
                        alt={atr.nombre}
                        className="helper-icono-atr"
                      />
                      <span className="dnd-atr-sigla">{atr.sigla}</span>
                      {modoAtributosBase === "compra" && !estaEnCampania ? (
                        <div className="dnd-compra-controles">
                          <button type="button" onClick={() => ajustarCompraBase(atr.clave, -1)}>
                            -
                          </button>
                          <strong>{val}</strong>
                          <button type="button" onClick={() => ajustarCompraBase(atr.clave, 1)}>
                            +
                          </button>
                        </div>
                      ) : esModoArrastre ? (
                        <div className="dnd-zona-arrastre">
                          {tieneAsignado ? val : "Arrastra"}
                        </div>
                      ) : (
                        <input
                          type="number"
                          min={3}
                          max={20}
                          className="dnd-atr-input"
                          disabled={estaEnCampania}
                          value={val}
                          onChange={(e) =>
                            setAtributosEditables((prev) => ({
                              ...prev,
                              [atr.clave]: Math.max(3, Math.min(20, Number(e.target.value) || 3)),
                            }))
                          }
                        />
                      )}
                      <span className="dnd-atr-total">
                        {bono > 0 ? `+${bono} raza · ` : ""}
                        <strong>{val}</strong> ({fmtMod(modNum(val))})
                      </span>
                    </div>
                  );
                })}
              </div>

              {animacionBase4d6 && (
                <CapaDados3D
                  tipoDado="D6"
                  resultados={animacionBase4d6.dados}
                  indiceDescartado={animacionBase4d6.indiceMenor}
                  onTerminar={() => {
                    setTiradasBase4d6((prev) => [...prev, animacionBase4d6]);
                    setAnimacionBase4d6(null);
                  }}
                />
              )}

              <div className="hoja5e-pie-guardar">
                <button
                  type="button"
                  className="hoja5e-btn-cafe"
                  onClick={() => guardarCambiosHoja("Datos base")}
                >
                  GUARDAR DATOS BASE
                </button>
              </div>
            </section>
          )}

          {/* PAGINA 2: HOJA DERECHA — PERSONALIDAD Y TRASFONDO */}
          {paginaLibro === 2 && (
            <section className="hoja5e-panel hoja-pagina-base">
              <h3>APARIENCIA FÍSICA</h3>
              <div className="hoja5e-grid-3">
                <label>Edad<input type="text" placeholder="Ej. 28 años" value={edad} onChange={(e) => setEdad(e.target.value)} /></label>
                <label>Altura<input type="text" placeholder="Ej. 1.78 m" value={altura} onChange={(e) => setAltura(e.target.value)} /></label>
                <label>Peso<input type="text" placeholder="Ej. 74 kg" value={pesoFisico} onChange={(e) => setPesoFisico(e.target.value)} /></label>
                <label>Ojos<input type="text" placeholder="Ej. Ambar" value={ojos} onChange={(e) => setOjos(e.target.value)} /></label>
                <label>Piel<input type="text" placeholder="Ej. Morena" value={piel} onChange={(e) => setPiel(e.target.value)} /></label>
                <label>Cabello<input type="text" placeholder="Ej. Negro largo" value={cabello} onChange={(e) => setCabello(e.target.value)} /></label>
              </div>

              <h3>PERSONALIDAD</h3>
              <div className="camp-grid-2">
                <label>
                  Rasgos de personalidad
                  <textarea rows={2} placeholder="Como habla, actua o reacciona..." value={rasgosPersonalidad} onChange={(e) => setRasgosPersonalidad(e.target.value)} />
                </label>
                <label>
                  Ideales
                  <textarea rows={2} placeholder="Principios morales o creencias que lo guian..." value={ideales} onChange={(e) => setIdeales(e.target.value)} />
                </label>
                <label>
                  Vinculos
                  <textarea rows={2} placeholder="Personas, lugares o juramentos importantes..." value={vinculos} onChange={(e) => setVinculos(e.target.value)} />
                </label>
                <label>
                  Defectos
                  <textarea rows={2} placeholder="Debilidades, miedos o vicios..." value={defectos} onChange={(e) => setDefectos(e.target.value)} />
                </label>
              </div>

              <h3>HISTORIA, ALIADOS Y TESOROS</h3>
              <div className="camp-grid-2">
                <label>
                  Aliados y organizaciones
                  <textarea rows={3} placeholder="Gremios, facciones o contactos relevantes..." value={aliadosOrganizaciones} onChange={(e) => setAliadosOrganizaciones(e.target.value)} />
                </label>
                <label>
                  Tesoros (no equipables)
                  <textarea rows={3} placeholder="Gemas, obras de arte, reliquias familiares..." value={tesoros} onChange={(e) => setTesoros(e.target.value)} />
                </label>
              </div>

              <div className="camp-grid-2">
                <label>
                  Historia
                  <textarea
                    rows={4}
                    placeholder="Origen, pasado y eventos clave del personaje..."
                    value={historiaCompleta}
                    onChange={(e) => setHistoriaCompleta(e.target.value)}
                  />
                </label>
                <label>
                  Trasfondo
                  <textarea
                    rows={4}
                    placeholder="Motivaciones, entrenamiento y detalles del trasfondo..."
                    value={trasfondoCompleto}
                    onChange={(e) => setTrasfondoCompleto(e.target.value)}
                  />
                </label>
              </div>

              <div className="hoja5e-pie-guardar">
                <button
                  type="button"
                  className="hoja5e-btn-cafe"
                  onClick={() => guardarCambiosHoja("Personalidad y trasfondo")}
                >
                  GUARDAR PERSONALIDAD Y TRASFONDO
                </button>
              </div>
            </section>
          )}

          {/* PAGINA 1: HOJA PRINCIPAL */}
          {paginaLibro === 1 && (
            <>
        {/* Bloque de identidad */}
        <section className="hoja5e-identidad hoja5e-con-helper">
          <button
            type="button"
            className="btn-helper-seccion"
            onClick={() => setHelperActivo("identidad")}
            title="Ver como se calcula esta seccion"
            aria-label="Ayuda sobre identidad y competencia"
          >
            ?
          </button>
          <div className="hoja5e-retrato">
            {personaje.imagenUrl ? (
              <ImagenProyecto src={personaje.imagenUrl} alt={personaje.nombre} />
            ) : (
              <span>{(personaje.nombre || "PJ").slice(0, 2).toUpperCase()}</span>
            )}
          </div>

          <div className="hoja5e-info-principal">
            <div className="hoja5e-titulo-fila">
              <div>
                <h2>{personaje.nombre}</h2>
                <p className="hoja5e-sub">
                  {razaActual} · {claseActual} {subclase ? `(${subclase})` : ""}
                </p>
              </div>

              <div className="hoja5e-progresion-controles">
                {/* Recuadro grande resaltado de Nivel con flechas arriba y abajo (minimo 1) */}
                <div className="hoja5e-nivel-box" title="Nivel del personaje (1 a 20)">
                  <span className="nivel-etiqueta">NIVEL</span>
                  <div className="nivel-cuerpo">
                    <strong>{nivel}</strong>
                    <div className="nivel-flechas">
                      <button
                        type="button"
                        onClick={() => setNivel((n) => Math.min(20, n + 1))}
                        aria-label="Subir nivel"
                      >
                        &#9650;
                      </button>
                      <button
                        type="button"
                        onClick={() => setNivel((n) => Math.max(1, n - 1))}
                        disabled={nivel <= 1}
                        aria-label="Bajar nivel"
                      >
                        &#9660;
                      </button>
                    </div>
                  </div>
                </div>

                {/* Inspiracion editable con un clic (0 - 1) */}
                <button
                  type="button"
                  className={`hoja5e-inspiracion-btn ${inspiracion ? "activa" : ""}`}
                  onClick={() => setInspiracion((v) => !v)}
                  aria-pressed={inspiracion}
                  title="Clic para activar o gastar Inspiracion"
                >
                  <span className="insp-check">{inspiracion ? "1" : "0"}</span>
                  <small>INSPIRACION</small>
                </button>
              </div>

              <div className="hoja5e-badges">
                <span className="badge-oscuro">Bonif. Competencia {fmtMod(bonifComp)}</span>
                <span className="badge-gris">Dado de Golpe d{dadoGolpe}</span>
              </div>
            </div>

            <div className="hoja5e-meta-fila">
              <span><strong>Alineamiento:</strong> {alineamiento}</span>
              <span><strong>Trasfondo:</strong> {trasfondoTipo}</span>
            </div>

            <div className="hoja5e-rasgos">
              <p><strong>Rasgos raciales ({razaActual}):</strong> {infoRaza.resumen}</p>
              <p><strong>Rasgos de clase ({claseActual}):</strong> {infoClase}</p>
            </div>
          </div>
        </section>

        {/* 6 Tarjetas de atributos con los assets SVG de assets/img/Icons/attributes */}
        <section className="hoja5e-atributos hoja5e-con-helper">
          <button
            type="button"
            className="btn-helper-seccion"
            onClick={() => setHelperActivo("atributos")}
            title="Ver como se calculan los atributos"
            aria-label="Ayuda sobre calculo de atributos"
          >
            ?
          </button>
          {ATRIBUTOS.map((atr) => {
            const totalBaseRaza = Number(personaje[atr.clave]) || 10;
            const bonoRaza = infoRaza.bonos[atr.clave] || 0;
            const bonoEq = bonosEquipo[atr.clave] || 0;
            const base = totalBaseRaza - bonoRaza;
            const total = totalBaseRaza + bonoEq;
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
                  Base {base}
                  {bonoRaza > 0 ? ` +${bonoRaza} raza` : ""}
                  {bonoEq > 0 ? ` +${bonoEq} eq.` : ""}
                </small>
              </div>
            );
          })}
        </section>

        {/* Cuerpo en 2 columnas: Salvaciones/Habilidades | Combate/Hechizos */}
        <div className="hoja5e-cuerpo">
          <div className="hoja5e-col-izq">
            <section className="hoja5e-panel hoja5e-con-helper">
              <button
                type="button"
                className="btn-helper-seccion"
                onClick={() => setHelperActivo("salvaciones")}
                title="Ver como se calculan las salvaciones"
                aria-label="Ayuda sobre tiradas de salvación"
              >
                ?
              </button>
              <h3>TIRADAS DE SALVACIÓN</h3>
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

            <section className="hoja5e-panel hoja5e-con-helper">
              <button
                type="button"
                className="btn-helper-seccion"
                onClick={() => setHelperActivo("habilidades")}
                title="Ver como se calculan las habilidades"
                aria-label="Ayuda sobre habilidades"
              >
                ?
              </button>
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
              <section className="hoja5e-panel hoja5e-tab-cuerpo hoja5e-con-helper">
                <button
                  type="button"
                  className="btn-helper-seccion"
                  onClick={() => setHelperActivo("combate")}
                  title="Ver como se calculan CA, PG, Iniciativa y Percepción Pasiva"
                  aria-label="Ayuda sobre combate y defensa"
                >
                  ?
                </button>
                <div className="hoja5e-stats-combate hoja5e-stats-combate-5">
                  <div><span>Clase Armadura (CA)</span><strong>{ca}</strong></div>
                  <div><span>Puntos de Golpe</span><strong>{pgActual}/{pgMax}</strong></div>
                  <div><span>Iniciativa</span><strong>{fmtMod(modDes)}</strong></div>
                  <div><span>Velocidad</span><strong>{personaje.velocidad || "30 pies"}</strong></div>
                  <div><span>Percepción Pasiva</span><strong>{percepcionPasiva}</strong></div>
                </div>

                <div className="hoja5e-grid-4">
                  <label>CA (Defensa)<input type="number" value={ca} onChange={(e) => setCa(Number(e.target.value) || 0)} /></label>
                  <label>PG Maximos<input type="number" value={pgMax} onChange={(e) => setPgMax(Number(e.target.value) || 1)} /></label>
                  <label>PG Actuales<input type="number" value={pgActual} onChange={(e) => setPgActual(Number(e.target.value) || 0)} /></label>
                  <label>PG Temporales<input type="number" value={pgTemp} onChange={(e) => setPgTemp(Number(e.target.value) || 0)} /></label>
                </div>

                <div className="hoja5e-fila-salv-comp-dados">
                  <div className="hoja5e-salvaciones-muerte hoja5e-con-helper">
                    <button
                      type="button"
                      className="btn-helper-seccion"
                      onClick={() => setHelperActivo("salvacionesMuerte")}
                      title="Como funcionan las salvaciones contra muerte"
                      aria-label="Ayuda sobre salvaciones contra muerte"
                    >
                      ?
                    </button>
                    <div className="salv-muerte-fila">
                      <span className="salv-muerte-etiqueta">ÉXITOS</span>
                      <div className="salv-muerte-casillas" role="group" aria-label="Exitos en salvaciones contra muerte">
                        {salvacionesMuerteExitos.map((marcado, idx) => (
                          <button
                            key={`exito-${idx}`}
                            type="button"
                            className={`salv-muerte-circulo exito ${marcado ? "marcado" : ""}`}
                            aria-pressed={marcado}
                            aria-label={`Exito ${idx + 1}`}
                            onClick={() =>
                              setSalvacionesMuerteExitos((prev) =>
                                prev.map((v, i) => (i === idx ? !v : v))
                              )
                            }
                          />
                        ))}
                      </div>
                    </div>
                    <div className="salv-muerte-fila">
                      <span className="salv-muerte-etiqueta">FALLOS</span>
                      <div className="salv-muerte-casillas" role="group" aria-label="Fallos en salvaciones contra muerte">
                        {salvacionesMuerteFallos.map((marcado, idx) => (
                          <button
                            key={`fallo-${idx}`}
                            type="button"
                            className={`salv-muerte-circulo fallo ${marcado ? "marcado" : ""}`}
                            aria-pressed={marcado}
                            aria-label={`Fallo ${idx + 1}`}
                            onClick={() =>
                              setSalvacionesMuerteFallos((prev) =>
                                prev.map((v, i) => (i === idx ? !v : v))
                              )
                            }
                          />
                        ))}
                      </div>
                    </div>
                    <div className="salv-muerte-titulo">SALVACIONES CONTRA MUERTE</div>
                  </div>

                  <div className="hoja5e-tarjeta-bonif-comp hoja5e-con-helper">
                    <button
                      type="button"
                      className="btn-helper-seccion"
                      onClick={() => setHelperActivo("bonificadorCompetencia")}
                      title="Como se calcula el bonificador por competencia"
                      aria-label="Ayuda sobre bonificador por competencia"
                    >
                      ?
                    </button>
                    <span className="bonif-comp-circulo">{fmtMod(bonifComp)}</span>
                    <span className="bonif-comp-texto">BONIFICADOR POR COMPETENCIA</span>
                  </div>

                  <div className="hoja5e-tarjeta-dados-golpe hoja5e-con-helper">
                    <button
                      type="button"
                      className="btn-helper-seccion"
                      onClick={() => setHelperActivo("dadosGolpe")}
                      title="Como funcionan los dados de golpe"
                      aria-label="Ayuda sobre dados de golpe"
                    >
                      ?
                    </button>
                    <div className="dados-golpe-total">
                      <span>Total</span>
                      <strong>{nivel}</strong>
                    </div>
                    <div className="dados-golpe-valor">d{dadoGolpe}</div>
                    <div className="dados-golpe-titulo">DADOS DE GOLPE</div>
                  </div>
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
                  <button
                    type="button"
                    className="hoja5e-btn-cafe"
                    onClick={() => guardarCambiosHoja("Combate y defensa")}
                  >
                    GUARDAR COMBATE Y DEFENSA
                  </button>
                </div>
              </section>
            ) : (
              <PanelHechizosDnd5e
                razaActual={personaje.raza}
                claseActual={claseActual}
                subclaseActual={personaje.subclase}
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
                  setNotificacionGuardado("Trucos, hechizos y espacios: guardado correctamente.");
                }}
              />
            )}

            <div className="hoja5e-botones-inferiores">
              <button type="button" onClick={() => setModalBolsa(true)}>BOLSA DE MONEDAS</button>
              <button type="button" onClick={() => setModalInventario(true)}>INVENTARIO ({objetos.length})</button>
            </div>
          </div>
        </div>
            </>
          )}

        {/* Submodal Helper: paso a paso visual con iconos y circulos discontinuos */}
        {helperActivo && guiasCalculo[helperActivo] && (
          <div className="modal-fondo">
            <div className="hoja5e-submodal hoja5e-submodal-ancho" onClick={(e) => e.stopPropagation()}>
              <header className="hoja5e-submodal-cab">
                <h3>{guiasCalculo[helperActivo].titulo}</h3>
                <button
                  type="button"
                  className="hoja5e-cerrar"
                  onClick={() => setHelperActivo(null)}
                  aria-label="Cerrar ayuda"
                >
                  &times;
                </button>
              </header>

              {guiasCalculo[helperActivo].referentes?.length > 0 && (
                <div className="helper-referentes">
                  {guiasCalculo[helperActivo].referentes.map((ref) => (
                    <div className="helper-ref-card" key={ref.etiqueta}>
                      <img src={ref.icono} alt={ref.etiqueta} />
                      <div>
                        <small>{ref.etiqueta}</small>
                        <strong>{ref.valor}</strong>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <ul className="helper-visual-lista">
                {guiasCalculo[helperActivo].items.length === 0 ? (
                  <li className="helper-visual-item">
                    <span>No hay habilidades con proficiencia activas actualmente.</span>
                  </li>
                ) : (
                  guiasCalculo[helperActivo].items.map((item, idx) => (
                    <li className="helper-visual-item" key={idx}>
                      <img src={item.icono} alt="" className="helper-icono-atr" aria-hidden="true" />
                      <div className="helper-item-texto">
                        <strong>{item.texto}</strong>
                        <small>{item.detalle}</small>
                      </div>
                      <div className="helper-valores-fila">
                        {item.valores.map((val, i) => (
                          <span className="valor-circulo-discontinuo" key={i}>
                            {val}
                          </span>
                        ))}
                      </div>
                    </li>
                  ))
                )}
              </ul>

              <div className="hoja5e-pie-guardar">
                <button
                  type="button"
                  className="hoja5e-btn-cafe"
                  onClick={() => setHelperActivo(null)}
                >
                  Entendido
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Submodal Bolsa de monedas */}
        {modalBolsa && (
          <div className="modal-fondo">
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
                  ["ppt", "Platino · PPT", iconoMonedaPlatino],
                  ["po", "Oro · PO", iconoMonedaOro],
                  ["pe", "Electrum · PE", iconoMonedaElectrum],
                  ["pp", "Plata · PP", iconoMonedaPlata],
                  ["pc", "Cobre · PC", iconoMonedaCobre],
                ].map(([clave, etiqueta, iconoSrc]) => (
                  <div className="moneda-bloque moneda-bloque-svg" key={clave}>
                    <img
                      className="moneda-pila-icono"
                      src={iconoSrc}
                      alt={etiqueta}
                      width={52}
                      height={52}
                    />
                    <span className="moneda-etiqueta">{etiqueta}</span>
                    <input
                      className="moneda-input-valor"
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
                ))}
              </div>

              <button
                type="button"
                className="hoja5e-btn-cafe"
                onClick={() => {
                  guardarCambiosHoja("Bolsa de monedas");
                  setModalBolsa(false);
                }}
              >
                GUARDAR MONEDAS
              </button>
            </div>
          </div>
        )}

        {/* Submodal Inventario + Segundo modal pequeno independiente para Equipo Sugerido */}
        {modalInventario && (
          <div className="modal-fondo">
            <div className="modales-dobles-wrap" onClick={(e) => e.stopPropagation()}>
              <div className="hoja5e-submodal hoja5e-submodal-ancho">
                <header className="hoja5e-submodal-cab">
                  <h3>INVENTARIO · {objetos.length} OBJETOS</h3>
                  <div className="hoja5e-submodal-der">
                    <span className="badge-gris">PESO TOTAL: {pesoTotal} LB</span>
                    {!mostrarSugerencias && (
                      <button
                        type="button"
                        className="hoja5e-btn-mini"
                        onClick={() => setMostrarSugerencias(true)}
                      >
                        Ver sugeridos
                      </button>
                    )}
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
                    placeholder="Objeto (Ej. Pocion de curación, Espada larga...)"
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

              {/* Segundo modal pequeno: Objetos sugeridos por Clase, Trasfondo y Raza */}
              {mostrarSugerencias && (
                <aside
                  className="hoja5e-submodal modal-sugerencias-pequeno"
                  aria-label="Objetos sugeridos"
                >
                  <header className="hoja5e-submodal-cab">
                    <h3>OBJETOS SUGERIDOS</h3>
                    <div className="hoja5e-submodal-der">
                      {Object.keys(eleccionesSugeridas).length > 0 && (
                        <button
                          type="button"
                          className="hoja5e-btn-mini"
                          onClick={deshacerTodasSugerencias}
                        >
                          Deshacer
                        </button>
                      )}
                      <button
                        type="button"
                        className="hoja5e-cerrar"
                        onClick={() => setMostrarSugerencias(false)}
                        aria-label="Cerrar sugerencias"
                      >
                        &times;
                      </button>
                    </div>
                  </header>

                  <div className="inv-sugerencias-bloque">
                    <p className="inv-sug-titulo">
                      {claseActual.toUpperCase()} (elige 1 opcion por grupo)
                    </p>
                    {(EQUIPO_SUGERIDO_CLASE_5E[claseActual] || []).map((grupo) => {
                      const claveGrupo = `clase:${grupo.grupo}`;
                      const eleccion = eleccionesSugeridas[claveGrupo];
                      return (
                        <div className="inv-sug-grupo" key={grupo.grupo}>
                          <div className="npc-combate-cab">
                            <small>{grupo.grupo}:</small>
                            {eleccion && (
                              <button
                                type="button"
                                className="hoja5e-btn-mini"
                                onClick={() => deshacerGrupoSugerido(claveGrupo)}
                              >
                                Deshacer
                              </button>
                            )}
                          </div>
                          <div className="inv-sug-opciones">
                            {grupo.opciones.map((op, idx) => {
                              // Ocultar la opcion ya tomada y bloquear las no elegidas
                              if (eleccion && eleccion.opcionNombre === op.nombre) {
                                return null;
                              }
                              return (
                                <button
                                  type="button"
                                  key={op.nombre}
                                  disabled={Boolean(eleccion)}
                                  className="inv-sug-btn"
                                  onClick={() => agregarObjetoSugerido(claveGrupo, op)}
                                >
                                  <img
                                    src={generarIconoObjetoBase(op.icono)}
                                    alt=""
                                    aria-hidden="true"
                                  />
                                  <span>
                                    {idx > 0 ? "(o) " : "+ "}
                                    {op.nombre}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}

                    {(EQUIPO_SUGERIDO_TRASFONDO_5E[trasfondoTipo] || []).length > 0 && (
                      <div className="inv-sug-grupo">
                        <div className="npc-combate-cab">
                          <small>Trasfondo ({trasfondoTipo}):</small>
                          {eleccionesSugeridas["trasfondo"] && (
                            <button
                              type="button"
                              className="hoja5e-btn-mini"
                              onClick={() => deshacerGrupoSugerido("trasfondo")}
                            >
                              Deshacer
                            </button>
                          )}
                        </div>
                        <div className="inv-sug-opciones">
                          {(EQUIPO_SUGERIDO_TRASFONDO_5E[trasfondoTipo] || []).map((op) => {
                            const eleccion = eleccionesSugeridas["trasfondo"];
                            if (eleccion && eleccion.opcionNombre === op.nombre) return null;
                            return (
                              <button
                                type="button"
                                key={op.nombre}
                                disabled={Boolean(eleccion)}
                                className="inv-sug-btn"
                                onClick={() => agregarObjetoSugerido("trasfondo", op)}
                              >
                                <img
                                  src={generarIconoObjetoBase(op.icono)}
                                  alt=""
                                  aria-hidden="true"
                                />
                                <span>+ {op.nombre}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {(EQUIPO_SUGERIDO_RAZA_5E[razaActual] || []).length > 0 && (
                      <div className="inv-sug-grupo">
                        <div className="npc-combate-cab">
                          <small>Raza ({razaActual}):</small>
                          {eleccionesSugeridas["raza"] && (
                            <button
                              type="button"
                              className="hoja5e-btn-mini"
                              onClick={() => deshacerGrupoSugerido("raza")}
                            >
                              Deshacer
                            </button>
                          )}
                        </div>
                        <div className="inv-sug-opciones">
                          {(EQUIPO_SUGERIDO_RAZA_5E[razaActual] || []).map((op) => {
                            const eleccion = eleccionesSugeridas["raza"];
                            if (eleccion && eleccion.opcionNombre === op.nombre) return null;
                            return (
                              <button
                                type="button"
                                key={op.nombre}
                                disabled={Boolean(eleccion)}
                                className="inv-sug-btn"
                                onClick={() => agregarObjetoSugerido("raza", op)}
                              >
                                <img
                                  src={generarIconoObjetoBase(op.icono)}
                                  alt=""
                                  aria-hidden="true"
                                />
                                <span>+ {op.nombre}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                </aside>
              )}
            </div>
          </div>
        )}
        </article>

        {/* Flecha derecha fuera del modal */}
        <button
          type="button"
          className="libro-flecha libro-flecha-der"
          disabled={paginaLibro === 2}
          onClick={() => setPaginaLibro((p) => Math.min(2, p + 1))}
          title="Ir a la hoja derecha"
          aria-label="Hoja siguiente"
        >
          &#9654;
        </button>
      </div>
    </div>,
    document.body
  );
}
