/**
 * Catalogo de cantrips (trucos de nivel 0) pasivos y recomendados por Raza, Clase y Subclase
 * basado en las reglas de D&D 5e.
 */

const TRUCOS_MAGO = [
  "Descarga de Fuego",
  "Mano de Mago",
  "Prestidigitacion",
  "Rayo de Escarcha",
  "Luz",
  "Ilusion Menor",
  "Toque Helado",
  "Agarre Electrizante",
  "Salpicadura Acida",
  "Reparar",
];

const TRUCOS_BARDO = [
  "Burla Danina",
  "Ilusion Menor",
  "Prestidigitacion",
  "Mano de Mago",
  "Luz",
  "Mensaje",
  "Reparar",
];

const TRUCOS_CLERIGO = [
  "Llama Sagrada",
  "Guia",
  "Taumaturgia",
  "Estabilizar",
  "Luz",
  "Resistencia",
  "Reparar",
];

const TRUCOS_DRUIDA = [
  "Garrote Magico",
  "Guia",
  "Producir Llama",
  "Latigo de Espinas",
  "Arte Druidico",
  "Rociada Venenosa",
  "Resistencia",
];

const TRUCOS_HECHICERO = [
  "Descarga de Fuego",
  "Rayo de Escarcha",
  "Prestidigitacion",
  "Mano de Mago",
  "Luz",
  "Agarre Electrizante",
  "Ilusion Menor",
  "Salpicadura Acida",
];

const TRUCOS_BRUJO = [
  "Descarga Sobrenatural",
  "Mano de Mago",
  "Ilusion Menor",
  "Prestidigitacion",
  "Toque Helado",
  "Rociada Venenosa",
];

const CANTRIPS_POR_RAZA = {
  Tiefling: {
    titulo: "Linaje Infernal (Tiefling)",
    fijos: ["Taumaturgia"],
    cantidad: 0,
    opciones: [],
  },
  Elfo: {
    titulo: "Truco de Alto Elfo",
    fijos: [],
    cantidad: 1,
    opciones: TRUCOS_MAGO.slice(0, 6),
  },
  Gnomo: {
    titulo: "Ilusionista Nato (Gnomo)",
    fijos: ["Ilusion Menor"],
    cantidad: 0,
    opciones: [],
  },
  Semielfo: {
    titulo: "Herencia Elfica Opcional (Semielfo)",
    fijos: [],
    cantidad: 1,
    opciones: ["Descarga de Fuego", "Mano de Mago", "Prestidigitacion", "Luz", "Ilusion Menor"],
  },
};

const CANTRIPS_POR_CLASE = {
  Mago: { titulo: "Trucos de Mago", fijos: [], cantidad: 3, opciones: TRUCOS_MAGO },
  Bardo: { titulo: "Trucos de Bardo", fijos: [], cantidad: 2, opciones: TRUCOS_BARDO },
  Clerigo: { titulo: "Trucos de Clerigo", fijos: [], cantidad: 3, opciones: TRUCOS_CLERIGO },
  Druida: { titulo: "Trucos de Druida", fijos: [], cantidad: 2, opciones: TRUCOS_DRUIDA },
  Hechicero: { titulo: "Trucos de Hechicero", fijos: [], cantidad: 4, opciones: TRUCOS_HECHICERO },
  Brujo: { titulo: "Trucos de Brujo", fijos: [], cantidad: 2, opciones: TRUCOS_BRUJO },
};

const CANTRIPS_POR_SUBCLASE = {
  "Caballero Arcano": {
    titulo: "Subclase: Caballero Arcano",
    fijos: [],
    cantidad: 2,
    opciones: TRUCOS_MAGO,
  },
  "Embaucador Arcano": {
    titulo: "Subclase: Embaucador Arcano",
    fijos: ["Mano de Mago"],
    cantidad: 2,
    opciones: TRUCOS_MAGO.filter((t) => t !== "Mano de Mago"),
  },
  "Dominio de la Luz": {
    titulo: "Subclase: Dominio de la Luz",
    fijos: ["Luz"],
    cantidad: 0,
    opciones: [],
  },
  "Circulo de la Tierra": {
    titulo: "Subclase: Circulo de la Tierra",
    fijos: [],
    cantidad: 1,
    opciones: TRUCOS_DRUIDA,
  },
  "Pacto del Tomo": {
    titulo: "Subclase: Pacto del Tomo",
    fijos: [],
    cantidad: 3,
    opciones: Array.from(new Set([...TRUCOS_MAGO, ...TRUCOS_CLERIGO, ...TRUCOS_DRUIDA])).slice(0, 12),
  },
};

/**
 * Devuelve los grupos de cantrips pasivos/recomendados segun raza, clase y subclase.
 */
export function obtenerGruposCantripsPasivos({ raza, clase, subclase }) {
  const grupos = [];

  if (raza && CANTRIPS_POR_RAZA[raza]) {
    grupos.push({ id: `raza:${raza}`, origen: "RAZA", ...CANTRIPS_POR_RAZA[raza] });
  }
  if (clase && CANTRIPS_POR_CLASE[clase]) {
    grupos.push({ id: `clase:${clase}`, origen: "CLASE", ...CANTRIPS_POR_CLASE[clase] });
  }
  if (subclase && CANTRIPS_POR_SUBCLASE[subclase]) {
    grupos.push({
      id: `subclase:${subclase}`,
      origen: "SUBCLASE",
      ...CANTRIPS_POR_SUBCLASE[subclase],
    });
  }

  return grupos;
}
