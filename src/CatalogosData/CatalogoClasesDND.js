/**
 * CatalogoClasesDND.js
 * Catalogo oficial de 14 clases jugables de D&D 5e / 5.5e.
 * Atributos y salvaciones estandarizados con siglas: fue, des, con, int, sab, car.
 */

export const CATALOGO_CLASES_DND = {
  clases: [
  {
    "id": "artifice",
    "nombre": "Artifice",
    "nombre_en": "Artificer",
    "descripcion": "Maestros de la invencion que canalizan la magia a traves de objetos, ingenios arcanos e infusiones.",
    "fuentes": [
      "Eberron: El Resurgir de la Última Guerra",
      "El Caldero de Tasha para Todo"
    ],
    "dado_golpe": "d8",
    "atributo_principal": [
      "Inteligencia"
    ],
    "salvaciones": [
      "Constitucion",
      "Inteligencia"
    ],
    "aptitud_conjuro": "Inteligencia",
    "tipo_lanzador": "Medio",
    "nivel_subclase": 3,
    "competencias": {
      "armaduras": [
        "Armaduras ligeras",
        "Armaduras medias",
        "Escudos"
      ],
      "armas": [
        "Armas sencillas"
      ],
      "herramientas": [
        "Herramientas de ladron",
        "Herramientas de manitas",
        "Un tipo de herramientas de artesano"
      ],
      "habilidades_elegir": 2,
      "habilidades_disponibles": [
        "Arcanos",
        "Historia",
        "Investigacion",
        "Juego de Manos",
        "Medicina",
        "Naturaleza",
        "Percepcion"
      ]
    },
    "rasgos_clave": [
      "Chapuza Mágica",
      "Lanzamiento de Conjuros",
      "Infundir Objeto",
      "Destello de Genialidad",
      "Objeto Almacena Conjuros"
    ],
    "subclases": [
      "Alquimista",
      "Armero",
      "Artillero",
      "Herrero de Batalla"
    ],
    "atributosPrincipalesSiglas": [
      "int"
    ],
    "salvacionesSiglas": [
      "con",
      "int"
    ]
  },
  {
    "id": "barbaro",
    "nombre": "Barbaro",
    "nombre_en": "Barbarian",
    "descripcion": "Guerreros feroces de origen primitivo que desatan una furia imparable en el campo de batalla.",
    "fuentes": [
      "Manual del Jugador 2014",
      "Manual del Jugador 2024"
    ],
    "dado_golpe": "d12",
    "atributo_principal": [
      "Fuerza"
    ],
    "salvaciones": [
      "Fuerza",
      "Constitucion"
    ],
    "aptitud_conjuro": null,
    "tipo_lanzador": "Ninguno",
    "nivel_subclase": 3,
    "competencias": {
      "armaduras": [
        "Armaduras ligeras",
        "Armaduras medias",
        "Escudos"
      ],
      "armas": [
        "Armas sencillas",
        "Armas marciales"
      ],
      "herramientas": [],
      "habilidades_elegir": 2,
      "habilidades_disponibles": [
        "Atletismo",
        "Intimidacion",
        "Naturaleza",
        "Percepcion",
        "Supervivencia",
        "Trato con Animales"
      ]
    },
    "rasgos_clave": [
      "Furia",
      "Defensa sin Armadura",
      "Ataque Temerario",
      "Sentido del Peligro",
      "Ataque Extra",
      "Crítico Brutal"
    ],
    "subclases": [
      "Senda del Berserker",
      "Senda del Guerrero Totemico",
      "Senda del Fanatico",
      "Senda del Guardian Ancestral",
      "Senda del Heraldo de la Tormenta",
      "Senda de la Bestia",
      "Senda de la Magia Salvaje",
      "Senda del Gigante",
      "Senda del Arbol del Mundo"
    ],
    "atributosPrincipalesSiglas": [
      "fue"
    ],
    "salvacionesSiglas": [
      "fue",
      "con"
    ]
  },
  {
    "id": "bardo",
    "nombre": "Bardo",
    "nombre_en": "Bard",
    "descripcion": "Artistas, eruditos y narradores cuya musica y palabras tejen magia para inspirar aliados y confundir enemigos.",
    "fuentes": [
      "Manual del Jugador 2014",
      "Manual del Jugador 2024"
    ],
    "dado_golpe": "d8",
    "atributo_principal": [
      "Carisma"
    ],
    "salvaciones": [
      "Destreza",
      "Carisma"
    ],
    "aptitud_conjuro": "Carisma",
    "tipo_lanzador": "Completo",
    "nivel_subclase": 3,
    "competencias": {
      "armaduras": [
        "Armaduras ligeras"
      ],
      "armas": [
        "Armas sencillas",
        "Ballestas de mano",
        "Espadas largas",
        "Estoques",
        "Espadas cortas"
      ],
      "herramientas": [
        "Tres instrumentos musicales a eleccion"
      ],
      "habilidades_elegir": 3,
      "habilidades_disponibles": [
        "Cualquier habilidad"
      ]
    },
    "rasgos_clave": [
      "Lanzamiento de Conjuros",
      "Inspiracion Bardica",
      "Aprendiz de Todo",
      "Cancion de Descanso",
      "Pericia",
      "Secretos Mágicos"
    ],
    "subclases": [
      "Colegio del Conocimiento",
      "Colegio del Valor",
      "Colegio del Glamour",
      "Colegio de las Espadas",
      "Colegio de los Susurros",
      "Colegio de la Elocuencia",
      "Colegio de la Creación",
      "Colegio de los Espiritus",
      "Colegio de la Danza"
    ],
    "atributosPrincipalesSiglas": [
      "car"
    ],
    "salvacionesSiglas": [
      "des",
      "car"
    ]
  },
  {
    "id": "brujo",
    "nombre": "Brujo",
    "nombre_en": "Warlock",
    "descripcion": "Portadores de magia obtenida mediante un pacto con una entidad sobrenatural de inmenso poder.",
    "fuentes": [
      "Manual del Jugador 2014",
      "Manual del Jugador 2024"
    ],
    "dado_golpe": "d8",
    "atributo_principal": [
      "Carisma"
    ],
    "salvaciones": [
      "Sabiduria",
      "Carisma"
    ],
    "aptitud_conjuro": "Carisma",
    "tipo_lanzador": "Pacto",
    "nivel_subclase": 1,
    "competencias": {
      "armaduras": [
        "Armaduras ligeras"
      ],
      "armas": [
        "Armas sencillas"
      ],
      "herramientas": [],
      "habilidades_elegir": 2,
      "habilidades_disponibles": [
        "Arcanos",
        "Engano",
        "Historia",
        "Intimidacion",
        "Investigacion",
        "Naturaleza",
        "Religion"
      ]
    },
    "rasgos_clave": [
      "Patron Sobrenatural",
      "Magia de Pacto",
      "Invocaciones Sobrenaturales",
      "Beneficio de Pacto",
      "Arcano Mistico"
    ],
    "subclases": [
      "El Arquihada",
      "El Infernal",
      "El Gran Antiguo",
      "El Celestial",
      "El Filo Maldito",
      "El Genio",
      "El Insondable",
      "El Muerto Viviente"
    ],
    "atributosPrincipalesSiglas": [
      "car"
    ],
    "salvacionesSiglas": [
      "sab",
      "car"
    ]
  },
  {
    "id": "cazador_de_sangre",
    "nombre": "Cazador de Sangre",
    "nombre_en": "Blood Hunter",
    "descripcion": "Cazadores de monstruos que utilizan hemocraft y ritos de sangre para rastrear y destruir horrores.",
    "fuentes": [
      "Critical Role / D&D Beyond (Exandria)"
    ],
    "dado_golpe": "d10",
    "atributo_principal": [
      "Fuerza",
      "Destreza",
      "Inteligencia"
    ],
    "salvaciones": [
      "Destreza",
      "Inteligencia"
    ],
    "aptitud_conjuro": "Inteligencia",
    "tipo_lanzador": "Ninguno",
    "nivel_subclase": 3,
    "competencias": {
      "armaduras": [
        "Armaduras ligeras",
        "Armaduras medias",
        "Escudos"
      ],
      "armas": [
        "Armas sencillas",
        "Armas marciales"
      ],
      "herramientas": [
        "Suministros de alquimista"
      ],
      "habilidades_elegir": 3,
      "habilidades_disponibles": [
        "Acrobacias",
        "Arcanos",
        "Atletismo",
        "Historia",
        "Investigacion",
        "Perspicacia",
        "Religion",
        "Supervivencia"
      ]
    },
    "rasgos_clave": [
      "Perdicion del Cazador",
      "Maldicion de Sangre",
      "Estilo de Combate",
      "Rito Carmesi",
      "Ataque Extra"
    ],
    "subclases": [
      "Orden del Asesino de Fantasmas",
      "Orden del Alma Profana",
      "Orden del Mutante",
      "Orden del Licantropo"
    ],
    "atributosPrincipalesSiglas": [
      "fue",
      "des",
      "int"
    ],
    "salvacionesSiglas": [
      "des",
      "int"
    ]
  },
  {
    "id": "clerigo",
    "nombre": "Clerigo",
    "nombre_en": "Cleric",
    "descripcion": "Campeones sacerdotales que canalizan el poder divino de sus deidades para sanar, proteger o castigar.",
    "fuentes": [
      "Manual del Jugador 2014",
      "Manual del Jugador 2024"
    ],
    "dado_golpe": "d8",
    "atributo_principal": [
      "Sabiduria"
    ],
    "salvaciones": [
      "Sabiduria",
      "Carisma"
    ],
    "aptitud_conjuro": "Sabiduria",
    "tipo_lanzador": "Completo",
    "nivel_subclase": 1,
    "competencias": {
      "armaduras": [
        "Armaduras ligeras",
        "Armaduras medias",
        "Escudos"
      ],
      "armas": [
        "Armas sencillas"
      ],
      "herramientas": [],
      "habilidades_elegir": 2,
      "habilidades_disponibles": [
        "Historia",
        "Medicina",
        "Perspicacia",
        "Persuasion",
        "Religion"
      ]
    },
    "rasgos_clave": [
      "Lanzamiento de Conjuros",
      "Dominio Divino",
      "Canalizar Divinidad",
      "Destruir Muertos Vivientes",
      "Intervencion Divina"
    ],
    "subclases": [
      "Dominio de la Vida",
      "Dominio de la Luz",
      "Dominio de la Guerra",
      "Dominio de la Tempestad",
      "Dominio del Engaño",
      "Dominio del Conocimiento",
      "Dominio de la Naturaleza",
      "Dominio de la Forja",
      "Dominio de la Tumba",
      "Dominio del Orden",
      "Dominio de la Paz",
      "Dominio del Crepusculo",
      "Dominio de la Muerte",
      "Dominio Arcano"
    ],
    "atributosPrincipalesSiglas": [
      "sab"
    ],
    "salvacionesSiglas": [
      "sab",
      "car"
    ]
  },
  {
    "id": "druida",
    "nombre": "Druida",
    "nombre_en": "Druid",
    "descripcion": "Guardianes de la Antigua Fe que invocan las fuerzas de la naturaleza y adoptan formas animales.",
    "fuentes": [
      "Manual del Jugador 2014",
      "Manual del Jugador 2024"
    ],
    "dado_golpe": "d8",
    "atributo_principal": [
      "Sabiduria"
    ],
    "salvaciones": [
      "Inteligencia",
      "Sabiduria"
    ],
    "aptitud_conjuro": "Sabiduria",
    "tipo_lanzador": "Completo",
    "nivel_subclase": 2,
    "competencias": {
      "armaduras": [
        "Armaduras ligeras",
        "Armaduras medias (no metalicas)",
        "Escudos (no metalicos)"
      ],
      "armas": [
        "Clavas",
        "Dagas",
        "Dardos",
        "Jabalinas",
        "Mazas",
        "Bastones",
        "Cimitarras",
        "Hoces",
        "Hondas",
        "Lanzas"
      ],
      "herramientas": [
        "Kit de herboristeria"
      ],
      "habilidades_elegir": 2,
      "habilidades_disponibles": [
        "Arcanos",
        "Medicina",
        "Naturaleza",
        "Percepcion",
        "Perspicacia",
        "Religion",
        "Supervivencia",
        "Trato con Animales"
      ]
    },
    "rasgos_clave": [
      "Druidico",
      "Lanzamiento de Conjuros",
      "Forma Salvaje",
      "Círculo Druidico",
      "Cuerpo Atemporal",
      "Archidruida"
    ],
    "subclases": [
      "Círculo de la Tierra",
      "Círculo de la Luna",
      "Círculo de los Sueños",
      "Círculo del Pastor",
      "Círculo de las Esporas",
      "Círculo de las Estrellas",
      "Círculo del Fuego Salvaje",
      "Círculo del Mar"
    ],
    "atributosPrincipalesSiglas": [
      "sab"
    ],
    "salvacionesSiglas": [
      "int",
      "sab"
    ]
  },
  {
    "id": "explorador",
    "nombre": "Explorador",
    "nombre_en": "Ranger",
    "descripcion": "Rastreadores y combatientes de las tierras salvajes expertos en caza, sigilo y magia natural.",
    "fuentes": [
      "Manual del Jugador 2014",
      "Manual del Jugador 2024"
    ],
    "dado_golpe": "d10",
    "atributo_principal": [
      "Destreza",
      "Sabiduria"
    ],
    "salvaciones": [
      "Fuerza",
      "Destreza"
    ],
    "aptitud_conjuro": "Sabiduria",
    "tipo_lanzador": "Medio",
    "nivel_subclase": 3,
    "competencias": {
      "armaduras": [
        "Armaduras ligeras",
        "Armaduras medias",
        "Escudos"
      ],
      "armas": [
        "Armas sencillas",
        "Armas marciales"
      ],
      "herramientas": [],
      "habilidades_elegir": 3,
      "habilidades_disponibles": [
        "Atletismo",
        "Investigacion",
        "Naturaleza",
        "Percepcion",
        "Perspicacia",
        "Sigilo",
        "Supervivencia",
        "Trato con Animales"
      ]
    },
    "rasgos_clave": [
      "Enemigo Predilecto",
      "Explorador Nato",
      "Estilo de Combate",
      "Lanzamiento de Conjuros",
      "Ataque Extra",
      "Zancada Terrestre"
    ],
    "subclases": [
      "Cazador",
      "Senor de las Bestias",
      "Acechador de las Sombras",
      "Caminante del Horizonte",
      "Asesino de Monstruos",
      "Caminante Feerico",
      "Guardian del Enjambre",
      "Guardian de Dragones"
    ],
    "atributosPrincipalesSiglas": [
      "des",
      "sab"
    ],
    "salvacionesSiglas": [
      "fue",
      "des"
    ]
  },
  {
    "id": "guerrero",
    "nombre": "Guerrero",
    "nombre_en": "Fighter",
    "descripcion": "Maestros indiscutibles del combate marcial, versatiles con cualquier arma y tactica en el campo de batalla.",
    "fuentes": [
      "Manual del Jugador 2014",
      "Manual del Jugador 2024"
    ],
    "dado_golpe": "d10",
    "atributo_principal": [
      "Fuerza",
      "Destreza"
    ],
    "salvaciones": [
      "Fuerza",
      "Constitucion"
    ],
    "aptitud_conjuro": null,
    "tipo_lanzador": "Ninguno",
    "nivel_subclase": 3,
    "competencias": {
      "armaduras": [
        "Todas las armaduras",
        "Escudos"
      ],
      "armas": [
        "Armas sencillas",
        "Armas marciales"
      ],
      "herramientas": [],
      "habilidades_elegir": 2,
      "habilidades_disponibles": [
        "Acrobacias",
        "Atletismo",
        "Historia",
        "Intimidacion",
        "Percepcion",
        "Perspicacia",
        "Supervivencia",
        "Trato con Animales"
      ]
    },
    "rasgos_clave": [
      "Estilo de Combate",
      "Tomar Aliento",
      "Acción Subita",
      "Ataque Extra",
      "Indomable"
    ],
    "subclases": [
      "Campeon",
      "Maestro de Batalla",
      "Caballero Arcano",
      "Arquero Arcano",
      "Caballero de Caballeria",
      "Samurai",
      "Caballero Runico",
      "Guerrero Psionico",
      "Caballero del Eco"
    ],
    "atributosPrincipalesSiglas": [
      "fue",
      "des"
    ],
    "salvacionesSiglas": [
      "fue",
      "con"
    ]
  },
  {
    "id": "hechicero",
    "nombre": "Hechicero",
    "nombre_en": "Sorcerer",
    "descripcion": "Lanzadores innatos cuya magia fluye directamente de su linaje, un evento cosmico o un don sobrenatural.",
    "fuentes": [
      "Manual del Jugador 2014",
      "Manual del Jugador 2024"
    ],
    "dado_golpe": "d6",
    "atributo_principal": [
      "Carisma"
    ],
    "salvaciones": [
      "Constitucion",
      "Carisma"
    ],
    "aptitud_conjuro": "Carisma",
    "tipo_lanzador": "Completo",
    "nivel_subclase": 1,
    "competencias": {
      "armaduras": [],
      "armas": [
        "Dagas",
        "Dardos",
        "Hondas",
        "Bastones",
        "Ballestas ligeras"
      ],
      "herramientas": [],
      "habilidades_elegir": 2,
      "habilidades_disponibles": [
        "Arcanos",
        "Engano",
        "Intimidacion",
        "Perspicacia",
        "Persuasion",
        "Religion"
      ]
    },
    "rasgos_clave": [
      "Lanzamiento de Conjuros",
      "Origen Hechicero",
      "Fuente de Magia",
      "Metamagia",
      "Restauracion Hechicera"
    ],
    "subclases": [
      "Linaje Draconico",
      "Magia Salvaje",
      "Alma Divina",
      "Magia de las Sombras",
      "Hechiceria de la Tormenta",
      "Mente Aberrante",
      "Alma Mecanica",
      "Hechiceria Lunar"
    ],
    "atributosPrincipalesSiglas": [
      "car"
    ],
    "salvacionesSiglas": [
      "con",
      "car"
    ]
  },
  {
    "id": "mago",
    "nombre": "Mago",
    "nombre_en": "Wizard",
    "descripcion": "Estudiosos de lo arcano que dominan el repertorio de conjuros más amplio mediante disciplina y libros de conjuros.",
    "fuentes": [
      "Manual del Jugador 2014",
      "Manual del Jugador 2024"
    ],
    "dado_golpe": "d6",
    "atributo_principal": [
      "Inteligencia"
    ],
    "salvaciones": [
      "Inteligencia",
      "Sabiduria"
    ],
    "aptitud_conjuro": "Inteligencia",
    "tipo_lanzador": "Completo",
    "nivel_subclase": 2,
    "competencias": {
      "armaduras": [],
      "armas": [
        "Dagas",
        "Dardos",
        "Hondas",
        "Bastones",
        "Ballestas ligeras"
      ],
      "herramientas": [],
      "habilidades_elegir": 2,
      "habilidades_disponibles": [
        "Arcanos",
        "Historia",
        "Investigacion",
        "Medicina",
        "Perspicacia",
        "Religion"
      ]
    },
    "rasgos_clave": [
      "Lanzamiento de Conjuros",
      "Recuperacion Arcana",
      "Tradicion Arcana",
      "Maestria en Conjuros",
      "Conjuros Caracteristicos"
    ],
    "subclases": [
      "Escuela de Abjuración",
      "Escuela de Adivinación",
      "Escuela de Conjuración",
      "Escuela de Encantamiento",
      "Escuela de Evocación",
      "Escuela de Ilusión",
      "Escuela de Nigromancia",
      "Escuela de Transmutación",
      "Cantor de la Hoja",
      "Magia de Guerra",
      "Orden de los Escribas",
      "Magia de Cronurgia",
      "Magia de Graviturgia"
    ],
    "atributosPrincipalesSiglas": [
      "int"
    ],
    "salvacionesSiglas": [
      "int",
      "sab"
    ]
  },
  {
    "id": "monje",
    "nombre": "Monje",
    "nombre_en": "Monk",
    "descripcion": "Artistas marciales que canalizan la energia espiritual (Ki / Concentración) para lograr proezas fisicas extraordinarias.",
    "fuentes": [
      "Manual del Jugador 2014",
      "Manual del Jugador 2024"
    ],
    "dado_golpe": "d8",
    "atributo_principal": [
      "Destreza",
      "Sabiduria"
    ],
    "salvaciones": [
      "Fuerza",
      "Destreza"
    ],
    "aptitud_conjuro": null,
    "tipo_lanzador": "Ninguno",
    "nivel_subclase": 3,
    "competencias": {
      "armaduras": [],
      "armas": [
        "Armas sencillas",
        "Espadas cortas"
      ],
      "herramientas": [
        "Un tipo de herramientas de artesano o un instrumento musical"
      ],
      "habilidades_elegir": 2,
      "habilidades_disponibles": [
        "Acrobacias",
        "Atletismo",
        "Historia",
        "Perspicacia",
        "Religion",
        "Sigilo"
      ]
    },
    "rasgos_clave": [
      "Defensa sin Armadura",
      "Artes Marciales",
      "Ki",
      "Movimiento sin Armadura",
      "Golpe Aturdidor",
      "Evasion"
    ],
    "subclases": [
      "Camino de la Mano Abierta",
      "Camino de la Sombra",
      "Camino de los Cuatro Elementos",
      "Camino del Maestro Borracho",
      "Camino del Kensei",
      "Camino del Alma Solar",
      "Camino de la Misericordia",
      "Camino del Ser Astral",
      "Camino del Dragon Ascendente"
    ],
    "atributosPrincipalesSiglas": [
      "des",
      "sab"
    ],
    "salvacionesSiglas": [
      "fue",
      "des"
    ]
  },
  {
    "id": "paladin",
    "nombre": "Paladin",
    "nombre_en": "Paladin",
    "descripcion": "Guerreros sagrados unidos por un juramento solemne que combinan armadura pesada, auras protectoras y castigo divino.",
    "fuentes": [
      "Manual del Jugador 2014",
      "Manual del Jugador 2024"
    ],
    "dado_golpe": "d10",
    "atributo_principal": [
      "Fuerza",
      "Carisma"
    ],
    "salvaciones": [
      "Sabiduria",
      "Carisma"
    ],
    "aptitud_conjuro": "Carisma",
    "tipo_lanzador": "Medio",
    "nivel_subclase": 3,
    "competencias": {
      "armaduras": [
        "Todas las armaduras",
        "Escudos"
      ],
      "armas": [
        "Armas sencillas",
        "Armas marciales"
      ],
      "herramientas": [],
      "habilidades_elegir": 2,
      "habilidades_disponibles": [
        "Atletismo",
        "Intimidacion",
        "Medicina",
        "Perspicacia",
        "Persuasion",
        "Religion"
      ]
    },
    "rasgos_clave": [
      "Sentido Divino",
      "Imposicion de Manos",
      "Estilo de Combate",
      "Lanzamiento de Conjuros",
      "Castigo Divino",
      "Aura de Proteccion"
    ],
    "subclases": [
      "Juramento de Devocion",
      "Juramento de los Antiguos",
      "Juramento de Venganza",
      "Juramento de Conquista",
      "Juramento de Redencion",
      "Juramento de Gloria",
      "Juramento de los Vigilantes",
      "Juramento de la Corona",
      "Rompejuramentos"
    ],
    "atributosPrincipalesSiglas": [
      "fue",
      "car"
    ],
    "salvacionesSiglas": [
      "sab",
      "car"
    ]
  },
  {
    "id": "picaro",
    "nombre": "Picaro",
    "nombre_en": "Rogue",
    "descripcion": "Especialistas en sigilo, precision, trampas y habilidades que aprovechan cualquier debilidad de sus enemigos.",
    "fuentes": [
      "Manual del Jugador 2014",
      "Manual del Jugador 2024"
    ],
    "dado_golpe": "d8",
    "atributo_principal": [
      "Destreza"
    ],
    "salvaciones": [
      "Destreza",
      "Inteligencia"
    ],
    "aptitud_conjuro": null,
    "tipo_lanzador": "Ninguno",
    "nivel_subclase": 3,
    "competencias": {
      "armaduras": [
        "Armaduras ligeras"
      ],
      "armas": [
        "Armas sencillas",
        "Ballestas de mano",
        "Espadas largas",
        "Estoques",
        "Espadas cortas"
      ],
      "herramientas": [
        "Herramientas de ladron"
      ],
      "habilidades_elegir": 4,
      "habilidades_disponibles": [
        "Acrobacias",
        "Atletismo",
        "Engano",
        "Intimidacion",
        "Investigacion",
        "Juego de Manos",
        "Percepcion",
        "Perspicacia",
        "Persuasion",
        "Interpretacion",
        "Sigilo"
      ]
    },
    "rasgos_clave": [
      "Pericia",
      "Ataque Furtivo",
      "Jerga de Ladrones",
      "Acción Astuta",
      "Esquiva Asombrosa",
      "Evasion"
    ],
    "subclases": [
      "Ladron",
      "Asesino",
      "Embaucador Arcano",
      "Inquisitivo",
      "Mente Maestra",
      "Explorador Batidor",
      "Espadachin",
      "Fantasma",
      "Cuchilla del Alma"
    ],
    "atributosPrincipalesSiglas": [
      "des"
    ],
    "salvacionesSiglas": [
      "des",
      "int"
    ]
  }
],
};

export const CLASES_CATALOGO_POR_ID = Object.fromEntries(
  CATALOGO_CLASES_DND.clases.map((c) => [c.id, c]),
);

export default CATALOGO_CLASES_DND;
