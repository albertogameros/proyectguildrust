/**
 * Catalogo completo e indexado de cantrips (trucos de nivel 0) pasivos y de clase
 * basado en las reglas de D&D 5e (2014) y 5.5e (2024).
 *
 * Atributos estandarizados por sigla: fue, des, con, int, sab, car.
 * Incluye valores de ataque, dano, escalado por nivel, cantidades, alcance,
 * duracion, componentes, razas, clases, subclases y trasfondos que los otorgan.
 */

export const CATALOGO_TRUCOS_PASIVOS = [
  {
    id: "descarga_de_fuego",
    nombre: "Descarga de Fuego",
    escuela: "Evocacion",
    descripcion:
      "Lanzas una mota de fuego a una criatura u objeto dentro del alcance. Si impacta, inflige daño de fuego y prende objetos inflamables que no esten siendo llevados.",
    razas: ["Elfo", "Semielfo", "Genasi"],
    clases: ["Mago", "Hechicero", "Artifice"],
    subclases: ["Caballero Arcano", "Embaucador Arcano", "Pacto del Tomo"],
    trasfondos: ["Sabio"],
    tiempoLanzamiento: "1 acción",
    alcancePies: 120,
    alcanceTexto: "120 pies",
    duracion: "Instantanea",
    concentracion: false,
    componentes: ["V", "S"],
    atributosLanzamiento: ["int", "car"],
    ataque: {
      tipo: "ataque_conjuro_distancia",
      salvacionSigla: null,
      danoBase: "1d10",
      tipoDano: "fuego",
      escaladoPorNivel: { 1: "1d10", 5: "2d10", 11: "3d10", 17: "4d10" },
    },
    cantidades: { objetivosMax: 1 },
  },
  {
    id: "mano_de_mago",
    nombre: "Mano de Mago",
    escuela: "Conjuracion",
    descripcion:
      "Aparece una mano espectral flotante que puede manipular objetos, abrir puertas sin llave o recoger objetos de hasta 10 libras. No puede atacar ni activar objetos mágicos.",
    razas: ["Elfo", "Semielfo", "Gith"],
    clases: ["Mago", "Bardo", "Hechicero", "Brujo", "Artifice"],
    subclases: ["Caballero Arcano", "Embaucador Arcano", "Pacto del Tomo"],
    trasfondos: ["Sabio"],
    tiempoLanzamiento: "1 acción",
    alcancePies: 30,
    alcanceTexto: "30 pies",
    duracion: "1 minuto",
    concentracion: false,
    componentes: ["V", "S"],
    atributosLanzamiento: ["int", "car"],
    ataque: {
      tipo: "utilidad",
      salvacionSigla: null,
      danoBase: null,
      tipoDano: null,
      escaladoPorNivel: null,
    },
    cantidades: { objetivosMax: 1, pesoMaxLibras: 10, movimientoPorTurnoPies: 30 },
  },
  {
    id: "prestidigitacion",
    nombre: "Prestidigitacion",
    escuela: "Transmutacion",
    descripcion:
      "Truco menor de practica arcana: crea chispas, limpia o ensucia objetos, calienta o enfria comida, crea marcas temporales o pequeñas ilusiones sensoriales.",
    razas: ["Elfo", "Semielfo"],
    clases: ["Mago", "Bardo", "Hechicero", "Brujo", "Artifice"],
    subclases: ["Caballero Arcano", "Embaucador Arcano", "Pacto del Tomo"],
    trasfondos: ["Sabio", "Artista (Animador)"],
    tiempoLanzamiento: "1 acción",
    alcancePies: 10,
    alcanceTexto: "10 pies",
    duracion: "Hasta 1 hora",
    concentracion: false,
    componentes: ["V", "S"],
    atributosLanzamiento: ["int", "car"],
    ataque: {
      tipo: "utilidad",
      salvacionSigla: null,
      danoBase: null,
      tipoDano: null,
      escaladoPorNivel: null,
    },
    cantidades: { objetivosMax: 1, efectosActivosMax: 3 },
  },
  {
    id: "rayo_de_escarcha",
    nombre: "Rayo de Escarcha",
    escuela: "Evocacion",
    descripcion:
      "Un rayo gelido de luz blanco-azulada golpea a una criatura, infligiendo daño de frío y reduciendo su velocidad en 10 pies hasta el inicio de tu siguiente turno.",
    razas: ["Elfo"],
    clases: ["Mago", "Hechicero", "Artifice"],
    subclases: ["Caballero Arcano", "Embaucador Arcano", "Pacto del Tomo"],
    trasfondos: ["Sabio"],
    tiempoLanzamiento: "1 acción",
    alcancePies: 60,
    alcanceTexto: "60 pies",
    duracion: "Instantanea",
    concentracion: false,
    componentes: ["V", "S"],
    atributosLanzamiento: ["int", "car"],
    ataque: {
      tipo: "ataque_conjuro_distancia",
      salvacionSigla: null,
      danoBase: "1d8",
      tipoDano: "frio",
      escaladoPorNivel: { 1: "1d8", 5: "2d8", 11: "3d8", 17: "4d8" },
    },
    cantidades: { objetivosMax: 1, reduccionVelocidadPies: 10 },
  },
  {
    id: "luz",
    nombre: "Luz",
    escuela: "Evocacion",
    descripcion:
      "Tocas un objeto que no supere 10 pies en ninguna dimension; emite luz brillante en un radio de 20 pies y luz tenue 20 pies adicionales.",
    razas: ["Aasimar", "Elfo", "Semielfo"],
    clases: ["Mago", "Bardo", "Clerigo", "Hechicero", "Artifice"],
    subclases: ["Dominio de la Luz", "Caballero Arcano", "Embaucador Arcano", "Pacto del Tomo"],
    trasfondos: ["Acolito", "Sabio"],
    tiempoLanzamiento: "1 acción",
    alcancePies: 0,
    alcanceTexto: "Toque",
    duracion: "1 hora",
    concentracion: false,
    componentes: ["V", "M"],
    atributosLanzamiento: ["int", "sab", "car"],
    ataque: {
      tipo: "utilidad",
      salvacionSigla: "des",
      danoBase: null,
      tipoDano: null,
      escaladoPorNivel: null,
    },
    cantidades: { objetivosMax: 1, radioLuzBrillantePies: 20, radioLuzTenuePies: 20 },
  },
  {
    id: "ilusion_menor",
    nombre: "Ilusión Menor",
    escuela: "Ilusion",
    descripcion:
      "Creas un sonido o la imagen estatica de un objeto dentro de un cubo de 5 pies. Una criatura puede discernir la ilusión superando una prueba de Investigación (int).",
    razas: ["Gnomo", "Elfo", "Semielfo"],
    clases: ["Mago", "Bardo", "Hechicero", "Brujo"],
    subclases: ["Caballero Arcano", "Embaucador Arcano", "Pacto del Tomo"],
    trasfondos: ["Sabio", "Charlatan"],
    tiempoLanzamiento: "1 acción",
    alcancePies: 30,
    alcanceTexto: "30 pies",
    duracion: "1 minuto",
    concentracion: false,
    componentes: ["S", "M"],
    atributosLanzamiento: ["int", "car"],
    ataque: {
      tipo: "utilidad",
      salvacionSigla: "int",
      danoBase: null,
      tipoDano: null,
      escaladoPorNivel: null,
    },
    cantidades: { objetivosMax: 1, cuboTamanoPies: 5 },
  },
  {
    id: "toque_helado",
    nombre: "Toque Helado",
    escuela: "Nigromancia",
    descripcion:
      "Creas una mano esqueletica que inflige daño necrótico e impide que el objetivo recupere puntos de golpe hasta el inicio de tu siguiente turno.",
    razas: [],
    clases: ["Mago", "Hechicero", "Brujo"],
    subclases: ["Caballero Arcano", "Embaucador Arcano", "Pacto del Tomo"],
    trasfondos: ["Sabio"],
    tiempoLanzamiento: "1 acción",
    alcancePies: 120,
    alcanceTexto: "120 pies",
    duracion: "1 asalto",
    concentracion: false,
    componentes: ["V", "S"],
    atributosLanzamiento: ["int", "car"],
    ataque: {
      tipo: "ataque_conjuro_distancia",
      salvacionSigla: null,
      danoBase: "1d8",
      tipoDano: "necrotico",
      escaladoPorNivel: { 1: "1d8", 5: "2d8", 11: "3d8", 17: "4d8" },
    },
    cantidades: { objetivosMax: 1, bloqueaCuracionTurnos: 1 },
  },
  {
    id: "agarre_electrizante",
    nombre: "Agarre Electrizante",
    escuela: "Evocacion",
    descripcion:
      "Un relámpago brota de tu mano en ataque cuerpo a cuerpo (con ventaja si el objetivo lleva armadura metalica), infligiendo daño de relámpago e impidiendo reacciones hasta su siguiente turno.",
    razas: [],
    clases: ["Mago", "Hechicero", "Artifice"],
    subclases: ["Caballero Arcano", "Embaucador Arcano", "Pacto del Tomo"],
    trasfondos: ["Sabio"],
    tiempoLanzamiento: "1 acción",
    alcancePies: 0,
    alcanceTexto: "Toque",
    duracion: "Instantanea",
    concentracion: false,
    componentes: ["V", "S"],
    atributosLanzamiento: ["int", "car"],
    ataque: {
      tipo: "ataque_conjuro_cuerpo",
      salvacionSigla: null,
      danoBase: "1d8",
      tipoDano: "relampago",
      escaladoPorNivel: { 1: "1d8", 5: "2d8", 11: "3d8", 17: "4d8" },
    },
    cantidades: { objetivosMax: 1, bloqueaReaccionesTurnos: 1 },
  },
  {
    id: "salpicadura_acida",
    nombre: "Salpicadura Acida",
    escuela: "Conjuracion",
    descripcion:
      "Lanzas una burbuja de ácido contra una o dos criaturas adyacentes entre si (a 5 pies). Deben superar una salvación de Destreza (des) o recibir daño de ácido.",
    razas: [],
    clases: ["Mago", "Hechicero", "Artifice"],
    subclases: ["Caballero Arcano", "Embaucador Arcano", "Pacto del Tomo"],
    trasfondos: ["Sabio"],
    tiempoLanzamiento: "1 acción",
    alcancePies: 60,
    alcanceTexto: "60 pies",
    duracion: "Instantanea",
    concentracion: false,
    componentes: ["V", "S"],
    atributosLanzamiento: ["int", "car"],
    ataque: {
      tipo: "salvacion",
      salvacionSigla: "des",
      danoBase: "1d6",
      tipoDano: "acido",
      escaladoPorNivel: { 1: "1d6", 5: "2d6", 11: "3d6", 17: "4d6" },
    },
    cantidades: { objetivosMax: 2, separacionMaxObjetivosPies: 5 },
  },
  {
    id: "reparar",
    nombre: "Reparar",
    escuela: "Transmutacion",
    descripcion:
      "Repara una única rotura o grieta de hasta 1 pie en cualquier dimension en un objeto no mágico que toques, dejandolo sin rastro de daño.",
    razas: [],
    clases: ["Mago", "Bardo", "Clerigo", "Druida", "Hechicero", "Artifice"],
    subclases: ["Caballero Arcano", "Embaucador Arcano", "Pacto del Tomo"],
    trasfondos: ["Artesano del Gremio", "Acolito"],
    tiempoLanzamiento: "1 minuto",
    alcancePies: 0,
    alcanceTexto: "Toque",
    duracion: "Instantanea",
    concentracion: false,
    componentes: ["V", "S", "M"],
    atributosLanzamiento: ["int", "sab", "car"],
    ataque: {
      tipo: "utilidad",
      salvacionSigla: null,
      danoBase: null,
      tipoDano: null,
      escaladoPorNivel: null,
    },
    cantidades: { objetivosMax: 1, tamanoMaxRoturaPies: 1 },
  },
  {
    id: "burla_danina",
    nombre: "Burla Dañina",
    escuela: "Encantamiento",
    descripcion:
      "Desatas una sarta de insultos imbuidos de magia sutil. Si el objetivo falla una salvación de Sabiduría (sab), recibe daño psíquico y tiene desventaja en su siguiente ataque.",
    razas: [],
    clases: ["Bardo"],
    subclases: ["Pacto del Tomo"],
    trasfondos: ["Artista (Animador)"],
    tiempoLanzamiento: "1 acción",
    alcancePies: 60,
    alcanceTexto: "60 pies",
    duracion: "Instantanea",
    concentracion: false,
    componentes: ["V"],
    atributosLanzamiento: ["car"],
    ataque: {
      tipo: "salvacion",
      salvacionSigla: "sab",
      danoBase: "1d4",
      tipoDano: "psiquico",
      escaladoPorNivel: { 1: "1d4", 5: "2d4", 11: "3d4", 17: "4d4" },
    },
    cantidades: { objetivosMax: 1, desventajaProximoAtaque: 1 },
  },
  {
    id: "mensaje",
    nombre: "Mensaje",
    escuela: "Transmutacion",
    descripcion:
      "Senalas a una criatura y susurras un mensaje que solo ella escucha; puede responderte con un susurro que solo tu oyes, atravesando obstaculos ligeros.",
    razas: [],
    clases: ["Bardo", "Mago", "Hechicero", "Artifice"],
    subclases: ["Pacto del Tomo"],
    trasfondos: ["Sabio"],
    tiempoLanzamiento: "1 acción",
    alcancePies: 120,
    alcanceTexto: "120 pies",
    duracion: "1 asalto",
    concentracion: false,
    componentes: ["V", "S", "M"],
    atributosLanzamiento: ["int", "car"],
    ataque: {
      tipo: "utilidad",
      salvacionSigla: null,
      danoBase: null,
      tipoDano: null,
      escaladoPorNivel: null,
    },
    cantidades: { objetivosMax: 1 },
  },
  {
    id: "llama_sagrada",
    nombre: "Llama Sagrada",
    escuela: "Evocacion",
    descripcion:
      "Una radiancia semejante a una llama desciende sobre una criatura visible. Debe superar una salvación de Destreza (des) sin beneficio de cobertura o recibir daño radiante.",
    razas: [],
    clases: ["Clerigo"],
    subclases: ["Dominio de la Luz", "Pacto del Tomo"],
    trasfondos: ["Acolito"],
    tiempoLanzamiento: "1 acción",
    alcancePies: 60,
    alcanceTexto: "60 pies",
    duracion: "Instantanea",
    concentracion: false,
    componentes: ["V", "S"],
    atributosLanzamiento: ["sab"],
    ataque: {
      tipo: "salvacion",
      salvacionSigla: "des",
      danoBase: "1d8",
      tipoDano: "radiante",
      escaladoPorNivel: { 1: "1d8", 5: "2d8", 11: "3d8", 17: "4d8" },
    },
    cantidades: { objetivosMax: 1, ignoraCobertura: true },
  },
  {
    id: "guia",
    nombre: "Guia",
    escuela: "Adivinacion",
    descripcion:
      "Tocas a una criatura voluntaria. Una vez antes de que termine el conjuro, puede tirar 1d4 y sumarlo a una prueba de característica de su eleccion.",
    razas: [],
    clases: ["Clerigo", "Druida", "Artifice"],
    subclases: ["Círculo de la Tierra", "Pacto del Tomo"],
    trasfondos: ["Acolito", "Guia"],
    tiempoLanzamiento: "1 acción",
    alcancePies: 0,
    alcanceTexto: "Toque",
    duracion: "Concentración, hasta 1 minuto",
    concentracion: true,
    componentes: ["V", "S"],
    atributosLanzamiento: ["sab", "int"],
    ataque: {
      tipo: "utilidad",
      salvacionSigla: null,
      danoBase: null,
      tipoDano: null,
      escaladoPorNivel: null,
    },
    cantidades: { objetivosMax: 1, bonoDado: "1d4" },
  },
  {
    id: "taumaturgia",
    nombre: "Taumaturgia",
    escuela: "Transmutacion",
    descripcion:
      "Manifiestas una maravilla menor de poder sobrenatural: triplicas el volumen de tu voz, haces parpadear llamas, provocas temblores leves o abres puertas sin seguro.",
    razas: ["Tiefling", "Tiflin"],
    clases: ["Clerigo"],
    subclases: ["Pacto del Tomo"],
    trasfondos: ["Acolito"],
    tiempoLanzamiento: "1 acción",
    alcancePies: 30,
    alcanceTexto: "30 pies",
    duracion: "Hasta 1 minuto",
    concentracion: false,
    componentes: ["V"],
    atributosLanzamiento: ["sab", "car"],
    ataque: {
      tipo: "utilidad",
      salvacionSigla: null,
      danoBase: null,
      tipoDano: null,
      escaladoPorNivel: null,
    },
    cantidades: { objetivosMax: 1, efectosActivosMax: 3 },
  },
  {
    id: "estabilizar",
    nombre: "Estabilizar",
    escuela: "Nigromancia",
    descripcion:
      "Tocas a una criatura viva que tenga 0 puntos de golpe. La criatura queda estable de inmediato (sin efecto en no-muertos o constructos).",
    razas: [],
    clases: ["Clerigo", "Artifice"],
    subclases: ["Pacto del Tomo"],
    trasfondos: ["Acolito"],
    tiempoLanzamiento: "1 acción",
    alcancePies: 0,
    alcanceTexto: "Toque",
    duracion: "Instantanea",
    concentracion: false,
    componentes: ["V", "S"],
    atributosLanzamiento: ["sab", "int"],
    ataque: {
      tipo: "curacion",
      salvacionSigla: null,
      danoBase: null,
      tipoDano: null,
      escaladoPorNivel: null,
    },
    cantidades: { objetivosMax: 1 },
  },
  {
    id: "resistencia",
    nombre: "Resistencia",
    escuela: "Abjuracion",
    descripcion:
      "Tocas a una criatura voluntaria. Una vez antes de que termine el conjuro, el objetivo puede tirar 1d4 y sumarlo a una tirada de salvación de su eleccion.",
    razas: [],
    clases: ["Clerigo", "Druida", "Artifice"],
    subclases: ["Círculo de la Tierra", "Pacto del Tomo"],
    trasfondos: ["Acolito", "Guia"],
    tiempoLanzamiento: "1 acción",
    alcancePies: 0,
    alcanceTexto: "Toque",
    duracion: "Concentración, hasta 1 minuto",
    concentracion: true,
    componentes: ["V", "S", "M"],
    atributosLanzamiento: ["sab", "int"],
    ataque: {
      tipo: "utilidad",
      salvacionSigla: null,
      danoBase: null,
      tipoDano: null,
      escaladoPorNivel: null,
    },
    cantidades: { objetivosMax: 1, bonoDado: "1d4" },
  },
  {
    id: "garrote_magico",
    nombre: "Garrote Mágico",
    escuela: "Transmutacion",
    descripcion:
      "La madera de un garrote o baston que empuñas se imbuye de energia natural: usas tu aptitud mágica (sab) para ataque y daño, y su dado pasa a ser 1d8 contundente mágico.",
    razas: [],
    clases: ["Druida"],
    subclases: ["Círculo de la Tierra", "Pacto del Tomo"],
    trasfondos: ["Guia"],
    tiempoLanzamiento: "1 acción adicional",
    alcancePies: 0,
    alcanceTexto: "Toque",
    duracion: "1 minuto",
    concentracion: false,
    componentes: ["V", "S", "M"],
    atributosLanzamiento: ["sab"],
    ataque: {
      tipo: "ataque_conjuro_cuerpo",
      salvacionSigla: null,
      danoBase: "1d8",
      tipoDano: "contundente",
      escaladoPorNivel: { 1: "1d8", 5: "1d10", 11: "1d12", 17: "2d6" },
    },
    cantidades: { objetivosMax: 1 },
  },
  {
    id: "producir_llama",
    nombre: "Producir Llama",
    escuela: "Conjuracion",
    descripcion:
      "Una llama parpadeante aparece en tu mano iluminando 10 pies (luz brillante) y 10 pies tenue. Puedes arrojarla como ataque de conjuro a distancia para infligir daño de fuego.",
    razas: ["Genasi"],
    clases: ["Druida"],
    subclases: ["Círculo de la Tierra", "Pacto del Tomo"],
    trasfondos: ["Guia"],
    tiempoLanzamiento: "1 acción",
    alcancePies: 30,
    alcanceTexto: "Personal / 30 pies al lanzar",
    duracion: "10 minutos",
    concentracion: false,
    componentes: ["V", "S"],
    atributosLanzamiento: ["sab", "con"],
    ataque: {
      tipo: "ataque_conjuro_distancia",
      salvacionSigla: null,
      danoBase: "1d8",
      tipoDano: "fuego",
      escaladoPorNivel: { 1: "1d8", 5: "2d8", 11: "3d8", 17: "4d8" },
    },
    cantidades: { objetivosMax: 1, radioLuzBrillantePies: 10, radioLuzTenuePies: 10 },
  },
  {
    id: "latigo_de_espinas",
    nombre: "Látigo de Espinas",
    escuela: "Transmutacion",
    descripcion:
      "Creas un largo látigo de enredaderas espinosas que azota a una criatura: inflige daño perforante y, si es Grande o menor, la arrastra hasta 10 pies hacia ti.",
    razas: [],
    clases: ["Druida", "Artifice"],
    subclases: ["Círculo de la Tierra", "Pacto del Tomo"],
    trasfondos: ["Guia"],
    tiempoLanzamiento: "1 acción",
    alcancePies: 30,
    alcanceTexto: "30 pies",
    duracion: "Instantanea",
    concentracion: false,
    componentes: ["V", "S", "M"],
    atributosLanzamiento: ["sab", "int"],
    ataque: {
      tipo: "ataque_conjuro_cuerpo",
      salvacionSigla: null,
      danoBase: "1d6",
      tipoDano: "perforante",
      escaladoPorNivel: { 1: "1d6", 5: "2d6", 11: "3d6", 17: "4d6" },
    },
    cantidades: { objetivosMax: 1, empujeAtraccionPies: 10 },
  },
  {
    id: "arte_druidico",
    nombre: "Arte Druidico",
    escuela: "Transmutacion",
    descripcion:
      "Susurrando a los espiritus de la naturaleza predices el clima de las proximas 24 horas, haces florecer una planta, creas efectos sensoriales naturales o enciendes/apagas llamas pequeñas.",
    razas: [],
    clases: ["Druida"],
    subclases: ["Círculo de la Tierra", "Pacto del Tomo"],
    trasfondos: ["Guia"],
    tiempoLanzamiento: "1 acción",
    alcancePies: 30,
    alcanceTexto: "30 pies",
    duracion: "Instantanea",
    concentracion: false,
    componentes: ["V", "S"],
    atributosLanzamiento: ["sab"],
    ataque: {
      tipo: "utilidad",
      salvacionSigla: null,
      danoBase: null,
      tipoDano: null,
      escaladoPorNivel: null,
    },
    cantidades: { objetivosMax: 1, prediccionClimaHoras: 24 },
  },
  {
    id: "rociada_venenosa",
    nombre: "Rociada Venenosa",
    escuela: "Conjuracion",
    descripcion:
      "Extiendes la mano y proyectas una bocanada de gas nocivo. El objetivo debe superar una salvación de Constitución (con) o recibir daño por veneno.",
    razas: ["Yuan-ti"],
    clases: ["Druida", "Hechicero", "Brujo", "Mago", "Artifice"],
    subclases: ["Círculo de la Tierra", "Pacto del Tomo"],
    trasfondos: ["Guia"],
    tiempoLanzamiento: "1 acción",
    alcancePies: 10,
    alcanceTexto: "10 pies",
    duracion: "Instantanea",
    concentracion: false,
    componentes: ["V", "S"],
    atributosLanzamiento: ["sab", "car", "int"],
    ataque: {
      tipo: "salvacion",
      salvacionSigla: "con",
      danoBase: "1d12",
      tipoDano: "veneno",
      escaladoPorNivel: { 1: "1d12", 5: "2d12", 11: "3d12", 17: "4d12" },
    },
    cantidades: { objetivosMax: 1 },
  },
  {
    id: "descarga_sobrenatural",
    nombre: "Descarga Sobrenatural",
    escuela: "Evocacion",
    descripcion:
      "Un haz de energia crepitante golpea a una criatura dentro del alcance infligiendo daño de fuerza. A niveles 5, 11 y 17 crea rayos adicionales que pueden dirigirse al mismo o distintos objetivos.",
    razas: [],
    clases: ["Brujo"],
    subclases: ["Pacto del Tomo"],
    trasfondos: [],
    tiempoLanzamiento: "1 acción",
    alcancePies: 120,
    alcanceTexto: "120 pies",
    duracion: "Instantanea",
    concentracion: false,
    componentes: ["V", "S"],
    atributosLanzamiento: ["car"],
    ataque: {
      tipo: "ataque_conjuro_distancia",
      salvacionSigla: null,
      danoBase: "1d10",
      tipoDano: "fuerza",
      escaladoPorNivel: { 1: "1d10", 5: "1d10 x2", 11: "1d10 x3", 17: "1d10 x4" },
    },
    cantidades: {
      objetivosMax: 4,
      rayosPorNivel: { 1: 1, 5: 2, 11: 3, 17: 4 },
    },
  },
];

function normalizarClave(texto) {
  return String(texto || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase();
}

export const TRUCOS_POR_ID = Object.fromEntries(
  CATALOGO_TRUCOS_PASIVOS.map((t) => [t.id, t]),
);

export const TRUCOS_POR_NOMBRE = Object.fromEntries(
  CATALOGO_TRUCOS_PASIVOS.map((t) => [normalizarClave(t.nombre), t]),
);

export function obtenerTrucoPorId(idONombre) {
  if (!idONombre) return null;
  return TRUCOS_POR_ID[idONombre] || TRUCOS_POR_NOMBRE[normalizarClave(idONombre)] || null;
}

export function calcularDanoTrucoPorNivel(idONombre, nivelPersonaje = 1) {
  const truco = obtenerTrucoPorId(idONombre);
  const esc = truco?.ataque?.escaladoPorNivel;
  if (!esc) return truco?.ataque?.danoBase || null;
  const nv = Math.max(1, Number(nivelPersonaje) || 1);
  if (nv >= 17) return esc[17];
  if (nv >= 11) return esc[11];
  if (nv >= 5) return esc[5];
  return esc[1];
}

function nombresPorClase(clase) {
  return CATALOGO_TRUCOS_PASIVOS.filter((t) => t.clases.includes(clase)).map((t) => t.nombre);
}

const CANTRIPS_POR_RAZA = {
  Tiefling: { titulo: "Linaje Infernal (Tiefling)", fijos: ["Taumaturgia"], cantidad: 0, opciones: [] },
  Tiflin: { titulo: "Linaje Infernal (Tiflín)", fijos: ["Taumaturgia"], cantidad: 0, opciones: [] },
  Elfo: { titulo: "Truco de Alto Elfo", fijos: [], cantidad: 1, opciones: nombresPorClase("Mago").slice(0, 6) },
  Gnomo: { titulo: "Ilusionista Nato (Gnomo)", fijos: ["Ilusión Menor"], cantidad: 0, opciones: [] },
  Semielfo: {
    titulo: "Herencia Elfica Opcional (Semielfo)",
    fijos: [],
    cantidad: 1,
    opciones: ["Descarga de Fuego", "Mano de Mago", "Prestidigitacion", "Luz", "Ilusión Menor"],
  },
  Aasimar: { titulo: "Portador de Luz (Aasimar)", fijos: ["Luz"], cantidad: 0, opciones: [] },
  "Yuan-ti": { titulo: "Linaje Serpentino (Yuan-ti)", fijos: ["Rociada Venenosa"], cantidad: 0, opciones: [] },
};

const CANTRIPS_POR_CLASE = {
  Mago: { titulo: "Trucos de Mago", fijos: [], cantidad: 3, opciones: nombresPorClase("Mago") },
  Bardo: { titulo: "Trucos de Bardo", fijos: [], cantidad: 2, opciones: nombresPorClase("Bardo") },
  Clerigo: { titulo: "Trucos de Clérigo", fijos: [], cantidad: 3, opciones: nombresPorClase("Clerigo") },
  Druida: { titulo: "Trucos de Druida", fijos: [], cantidad: 2, opciones: nombresPorClase("Druida") },
  Hechicero: { titulo: "Trucos de Hechicero", fijos: [], cantidad: 4, opciones: nombresPorClase("Hechicero") },
  Brujo: { titulo: "Trucos de Brujo", fijos: [], cantidad: 2, opciones: nombresPorClase("Brujo") },
  Artifice: { titulo: "Trucos de Artífice", fijos: [], cantidad: 2, opciones: nombresPorClase("Artifice") },
};

const CANTRIPS_POR_SUBCLASE = {
  "Caballero Arcano": { titulo: "Subclase: Caballero Arcano", fijos: [], cantidad: 2, opciones: nombresPorClase("Mago") },
  "Embaucador Arcano": {
    titulo: "Subclase: Embaucador Arcano",
    fijos: ["Mano de Mago"],
    cantidad: 2,
    opciones: nombresPorClase("Mago").filter((t) => t !== "Mano de Mago"),
  },
  "Dominio de la Luz": { titulo: "Subclase: Dominio de la Luz", fijos: ["Luz"], cantidad: 0, opciones: [] },
  "Círculo de la Tierra": { titulo: "Subclase: Círculo de la Tierra", fijos: [], cantidad: 1, opciones: nombresPorClase("Druida") },
  "Pacto del Tomo": {
    titulo: "Subclase: Pacto del Tomo",
    fijos: [],
    cantidad: 3,
    opciones: CATALOGO_TRUCOS_PASIVOS.map((t) => t.nombre).slice(0, 12),
  },
};

const CANTRIPS_POR_TRASFONDO = {
  Acolito: { titulo: "Trasfondo: Acólito (Iniciado Clérigo 5.5e)", fijos: [], cantidad: 2, opciones: nombresPorClase("Clerigo") },
  Guia: { titulo: "Trasfondo: Guía (Iniciado Druida 5.5e)", fijos: [], cantidad: 2, opciones: nombresPorClase("Druida") },
  Sabio: { titulo: "Trasfondo: Sabio (Iniciado Mago 5.5e)", fijos: [], cantidad: 2, opciones: nombresPorClase("Mago") },
};

/**
 * Devuelve los grupos de cantrips pasivos/recomendados segun raza, clase, subclase y trasfondo.
 */
export function obtenerGruposCantripsPasivos({ raza, clase, subclase, trasfondo } = {}) {
  const grupos = [];

  if (raza && CANTRIPS_POR_RAZA[raza]) {
    grupos.push({ id: `raza:${raza}`, origen: "RAZA", ...CANTRIPS_POR_RAZA[raza] });
  }
  if (clase && CANTRIPS_POR_CLASE[clase]) {
    grupos.push({ id: `clase:${clase}`, origen: "CLASE", ...CANTRIPS_POR_CLASE[clase] });
  }
  if (subclase && CANTRIPS_POR_SUBCLASE[subclase]) {
    grupos.push({ id: `subclase:${subclase}`, origen: "SUBCLASE", ...CANTRIPS_POR_SUBCLASE[subclase] });
  }
  if (trasfondo && CANTRIPS_POR_TRASFONDO[trasfondo]) {
    grupos.push({ id: `trasfondo:${trasfondo}`, origen: "TRASFONDO", ...CANTRIPS_POR_TRASFONDO[trasfondo] });
  }

  return grupos;
}

export default CATALOGO_TRUCOS_PASIVOS;
