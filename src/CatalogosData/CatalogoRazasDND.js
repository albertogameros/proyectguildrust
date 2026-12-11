/**
 * CatalogoRazasDND.js
 * Catalogo oficial de 56 razas jugables de D&D 5e / 5.5e.
 * Atributos estandarizados con siglas: fue, des, con, int, sab, car.
 */

export const CATALOGO_RAZAS_DND = {
  razas: [
  {
    "id": "aarakocra",
    "nombre": "Aarakocra",
    "descripcion": "Humanoides aviares originarios del Plano Elemental del Aire, ágiles y amantes de la libertad.",
    "campanas": [
      "Elemental Evil",
      "Monsters of the Multiverse",
      "Reinos Olvidados"
    ],
    "atributos": {
      "clasico": {
        "des": 2,
        "sab": 1
      },
      "moderno": "Flexible (+2/+1 o +1/+1/+1)",
      "siglas": {
        "fue": 0,
        "des": 2,
        "con": 0,
        "int": 0,
        "sab": 1,
        "car": 0
      }
    },
    "estadisticas": {
      "tamano": "Mediano",
      "velocidad_pies": 30,
      "vuelo_pies": 30,
      "vision_oscuridad_pies": 0,
      "rasgos_clave": [
        "Vuelo (sin armadura media/pesada)",
        "Garras (1d6)",
        "Llamavientos (conjuro Ráfaga de viento)"
      ]
    }
  },
  {
    "id": "aasimar",
    "nombre": "Aasimar",
    "descripcion": "Mortales que llevan una chispa de los Planos Superiores y energía celestial en su alma.",
    "campanas": [
      "Guía de Volo",
      "Monsters of the Multiverse",
      "Manual del Jugador 2024"
    ],
    "atributos": {
      "clasico": {
        "car": 2
      },
      "moderno": "Flexible (+2/+1 o +1/+1/+1)",
      "siglas": {
        "fue": 0,
        "des": 0,
        "con": 0,
        "int": 0,
        "sab": 0,
        "car": 2
      }
    },
    "estadisticas": {
      "tamano": "Mediano o Pequeño",
      "velocidad_pies": 30,
      "vision_oscuridad_pies": 60,
      "rasgos_clave": [
        "Resistencia celestial (necrótico y radiante)",
        "Manos sanadoras",
        "Portador de luz",
        "Revelación celestial (transformación)"
      ]
    }
  },
  {
    "id": "autognomo",
    "nombre": "Autognomo",
    "descripcion": "Constructos mecánicos creados por gnomos de las rocas, dotados de libre albedrío.",
    "campanas": [
      "Spelljammer: Aventuras en el Espacio"
    ],
    "atributos": {
      "clasico": {},
      "moderno": "Flexible (+2/+1 o +1/+1/+1)",
      "siglas": {
        "fue": 0,
        "des": 0,
        "con": 0,
        "int": 0,
        "sab": 0,
        "car": 0
      }
    },
    "estadisticas": {
      "tamano": "Pequeño",
      "velocidad_pies": 30,
      "vision_oscuridad_pies": 0,
      "rasgos_clave": [
        "Tipo Constructo",
        "Carcasa blindada (CA base 13 + Des)",
        "Construido para el éxito (+1d4 a tiradas)",
        "Descanso de centinela"
      ]
    }
  },
  {
    "id": "bugbear",
    "nombre": "Bugbear (Osgo)",
    "descripcion": "Trasgos grandes y musculosos con herencia feérica, sorprendentemente sigilosos.",
    "campanas": [
      "Guía de Volo",
      "Monsters of the Multiverse"
    ],
    "atributos": {
      "clasico": {
        "fue": 2,
        "des": 1
      },
      "moderno": "Flexible (+2/+1 o +1/+1/+1)",
      "siglas": {
        "fue": 2,
        "des": 1,
        "con": 0,
        "int": 0,
        "sab": 0,
        "car": 0
      }
    },
    "estadisticas": {
      "tamano": "Mediano",
      "velocidad_pies": 30,
      "vision_oscuridad_pies": 60,
      "rasgos_clave": [
        "Extremidades largas (+5 pies alcance cuerpo a cuerpo)",
        "Ataque sorpresa (+2d6 daño)",
        "Constitución fornida"
      ]
    }
  },
  {
    "id": "cambiante",
    "nombre": "Cambiante (Changeling)",
    "descripcion": "Seres feéricos capaces de alterar su apariencia física y voz a voluntad.",
    "campanas": [
      "Eberron: El Resurgir de la Última Guerra",
      "Monsters of the Multiverse"
    ],
    "atributos": {
      "clasico": {
        "car": 2
      },
      "moderno": "Flexible (+2/+1 o +1/+1/+1)",
      "siglas": {
        "fue": 0,
        "des": 0,
        "con": 0,
        "int": 0,
        "sab": 0,
        "car": 2
      }
    },
    "estadisticas": {
      "tamano": "Mediano o Pequeño",
      "velocidad_pies": 30,
      "vision_oscuridad_pies": 0,
      "rasgos_clave": [
        "Cambiaformas (acción para cambiar aspecto)",
        "Instintos cambiantes (2 competencias de habilidad)"
      ]
    }
  },
  {
    "id": "centauro",
    "nombre": "Centauro",
    "descripcion": "Criaturas feéricas con torso humanoide y cuerpo de caballo, veloces y conectadas con la naturaleza.",
    "campanas": [
      "Ravnica",
      "Theros",
      "Monsters of the Multiverse"
    ],
    "atributos": {
      "clasico": {
        "fue": 2,
        "sab": 1
      },
      "moderno": "Flexible (+2/+1 o +1/+1/+1)",
      "siglas": {
        "fue": 2,
        "des": 0,
        "con": 0,
        "int": 0,
        "sab": 1,
        "car": 0
      }
    },
    "estadisticas": {
      "tamano": "Mediano",
      "velocidad_pies": 40,
      "vision_oscuridad_pies": 0,
      "rasgos_clave": [
        "Tipo Feérico",
        "Carga (ataque adicional con pezuñas)",
        "Constitución equina"
      ]
    }
  },
  {
    "id": "draconido",
    "nombre": "Dracónido (Dragonborn)",
    "descripcion": "Humanoides orgullosos con escamas y linaje elemental heredado de los dragones.",
    "campanas": [
      "Manual del Jugador 2014",
      "Tesoro de Dragones de Fizban",
      "Manual del Jugador 2024"
    ],
    "atributos": {
      "clasico": {
        "fue": 2,
        "car": 1
      },
      "moderno": "Flexible (+2/+1 o +1/+1/+1)",
      "siglas": {
        "fue": 2,
        "des": 0,
        "con": 0,
        "int": 0,
        "sab": 0,
        "car": 1
      }
    },
    "estadisticas": {
      "tamano": "Mediano",
      "velocidad_pies": 30,
      "vision_oscuridad_pies": 0,
      "rasgos_clave": [
        "Linaje dracónico",
        "Arma de aliento elemental",
        "Resistencia al daño elemental"
      ]
    }
  },
  {
    "id": "elfo",
    "nombre": "Elfo",
    "descripcion": "Seres mágicos y longevos de gracia sobrenatural, ligados al Feywild y a los bosques o la magia.",
    "campanas": [
      "Manual del Jugador 2014",
      "Manual del Jugador 2024",
      "Todos los escenarios"
    ],
    "atributos": {
      "clasico": {
        "des": 2
      },
      "moderno": "Flexible (+2/+1 o +1/+1/+1)",
      "siglas": {
        "fue": 0,
        "des": 2,
        "con": 0,
        "int": 0,
        "sab": 0,
        "car": 0
      }
    },
    "estadisticas": {
      "tamano": "Mediano",
      "velocidad_pies": 30,
      "vision_oscuridad_pies": 60,
      "subrazas_principales": [
        "Alto Elfo",
        "Elfo de los Bosques",
        "Drow",
        "Eladrin",
        "Shadar-kai",
        "Elfo Marino"
      ],
      "rasgos_clave": [
        "Ascendencia feérica (ventaja contra hechizos)",
        "Trance (descanso largo en 4 horas)",
        "Sentidos agudos (Percepción)"
      ]
    }
  },
  {
    "id": "enano",
    "nombre": "Enano",
    "descripcion": "Artesanos y guerreros resistentes esculpidos en la roca, famosos por su tenacidad.",
    "campanas": [
      "Manual del Jugador 2014",
      "Manual del Jugador 2024",
      "Todos los escenarios"
    ],
    "atributos": {
      "clasico": {
        "con": 2
      },
      "moderno": "Flexible (+2/+1 o +1/+1/+1)",
      "siglas": {
        "fue": 0,
        "des": 0,
        "con": 2,
        "int": 0,
        "sab": 0,
        "car": 0
      }
    },
    "estadisticas": {
      "tamano": "Mediano",
      "velocidad_pies": 25,
      "vision_oscuridad_pies": 60,
      "subrazas_principales": [
        "Enano de las Colinas",
        "Enano de las Montañas",
        "Duergar"
      ],
      "rasgos_clave": [
        "Resistencia enana (veneno)",
        "Afinidad con la piedra",
        "No pierde velocidad por armadura pesada"
      ]
    }
  },
  {
    "id": "firbolg",
    "nombre": "Firbolg",
    "descripcion": "Parientes pacíficos y sigilosos de los gigantes que custodian los bosques antiguos.",
    "campanas": [
      "Guía de Volo",
      "Monsters of the Multiverse"
    ],
    "atributos": {
      "clasico": {
        "sab": 2,
        "fue": 1
      },
      "moderno": "Flexible (+2/+1 o +1/+1/+1)",
      "siglas": {
        "fue": 1,
        "des": 0,
        "con": 0,
        "int": 0,
        "sab": 2,
        "car": 0
      }
    },
    "estadisticas": {
      "tamano": "Mediano",
      "velocidad_pies": 30,
      "vision_oscuridad_pies": 0,
      "rasgos_clave": [
        "Paso oculto (invisibilidad breve)",
        "Magia firbolg (Detectar magia, Disfrazarse)",
        "Habla de bestias y hojas"
      ]
    }
  },
  {
    "id": "forjado_de_guerra",
    "nombre": "Forjado de Guerra (Warforged)",
    "descripcion": "Humanoides mecánicos construidos originalmente como soldados para la Última Guerra de Eberron.",
    "campanas": [
      "Eberron: El Resurgir de la Última Guerra"
    ],
    "atributos": {
      "clasico": {
        "con": 2
      },
      "moderno": "Flexible (+2/+1 o +1/+1/+1)",
      "siglas": {
        "fue": 0,
        "des": 0,
        "con": 2,
        "int": 0,
        "sab": 0,
        "car": 0
      }
    },
    "estadisticas": {
      "tamano": "Mediano",
      "velocidad_pies": 30,
      "vision_oscuridad_pies": 0,
      "rasgos_clave": [
        "Resistencia construida (inmune a enfermedades, no necesita comer/respirar)",
        "Protección integrada (+1 CA)",
        "Descanso de centinela"
      ]
    }
  },
  {
    "id": "genasi",
    "nombre": "Genasi",
    "descripcion": "Descendientes de genios elementales que canalizan el poder del aire, tierra, fuego o agua.",
    "campanas": [
      "Elemental Evil",
      "Monsters of the Multiverse"
    ],
    "atributos": {
      "clasico": {
        "con": 2
      },
      "moderno": "Flexible (+2/+1 o +1/+1/+1)",
      "siglas": {
        "fue": 0,
        "des": 0,
        "con": 2,
        "int": 0,
        "sab": 0,
        "car": 0
      }
    },
    "estadisticas": {
      "tamano": "Mediano o Pequeño",
      "velocidad_pies": 30,
      "vision_oscuridad_pies": 60,
      "subrazas_principales": [
        "Aire",
        "Tierra",
        "Fuego",
        "Agua"
      ],
      "rasgos_clave": [
        "Resistencia elemental según linaje",
        "Conjuros innatos elementales"
      ]
    }
  },
  {
    "id": "gith",
    "nombre": "Gith (Githyanki / Githzerai)",
    "descripcion": "Pueblo guerrero y psiónico liberado de la esclavitud de los azotamentes en el Plano Astral.",
    "campanas": [
      "Tomo de Enemigos de Mordenkainen",
      "Monsters of the Multiverse",
      "Spelljammer"
    ],
    "atributos": {
      "clasico": {
        "int": 1
      },
      "moderno": "Flexible (+2/+1 o +1/+1/+1)",
      "siglas": {
        "fue": 0,
        "des": 0,
        "con": 0,
        "int": 1,
        "sab": 0,
        "car": 0
      }
    },
    "estadisticas": {
      "tamano": "Mediano",
      "velocidad_pies": 30,
      "vision_oscuridad_pies": 0,
      "subrazas_principales": [
        "Githyanki",
        "Githzerai"
      ],
      "rasgos_clave": [
        "Psiónica innata (Mano de mago invisible, Salto, Paso brumoso / Escudo)",
        "Resistencia psíquica"
      ]
    }
  },
  {
    "id": "gnomo",
    "nombre": "Gnomo",
    "descripcion": "Humanoides diminutos, ingeniosos y curiosos con afinidad natural por la magia y la invención.",
    "campanas": [
      "Manual del Jugador 2014",
      "Manual del Jugador 2024",
      "Todos los escenarios"
    ],
    "atributos": {
      "clasico": {
        "int": 2
      },
      "moderno": "Flexible (+2/+1 o +1/+1/+1)",
      "siglas": {
        "fue": 0,
        "des": 0,
        "con": 0,
        "int": 2,
        "sab": 0,
        "car": 0
      }
    },
    "estadisticas": {
      "tamano": "Pequeño",
      "velocidad_pies": 25,
      "vision_oscuridad_pies": 60,
      "subrazas_principales": [
        "Gnomo de los Bosques",
        "Gnomo de las Rocas",
        "Gnomo de las Profundidades (Svirfneblin)"
      ],
      "rasgos_clave": [
        "Astucia gnoma (ventaja en salvaciones de Int, Sab y Car contra magia)"
      ]
    }
  },
  {
    "id": "goblin",
    "nombre": "Goblin",
    "descripcion": "Pequeños trasgos astutos y ágiles con raíces feéricas, expertos en emboscadas y supervivencia.",
    "campanas": [
      "Guía de Volo",
      "Ravnica",
      "Monsters of the Multiverse"
    ],
    "atributos": {
      "clasico": {
        "des": 2,
        "con": 1
      },
      "moderno": "Flexible (+2/+1 o +1/+1/+1)",
      "siglas": {
        "fue": 0,
        "des": 2,
        "con": 1,
        "int": 0,
        "sab": 0,
        "car": 0
      }
    },
    "estadisticas": {
      "tamano": "Pequeño",
      "velocidad_pies": 30,
      "vision_oscuridad_pies": 60,
      "rasgos_clave": [
        "Escape ágil (Destrabarse o Esconderse como acción adicional)",
        "Furia de los pequeños (daño extra)"
      ]
    }
  },
  {
    "id": "goliat",
    "nombre": "Goliat",
    "descripcion": "Nómadas imponentes de las altas montañas con sangre de gigantes y espíritu competitivo.",
    "campanas": [
      "Elemental Evil",
      "Monsters of the Multiverse",
      "Manual del Jugador 2024"
    ],
    "atributos": {
      "clasico": {
        "fue": 2,
        "con": 1
      },
      "moderno": "Flexible (+2/+1 o +1/+1/+1)",
      "siglas": {
        "fue": 2,
        "des": 0,
        "con": 1,
        "int": 0,
        "sab": 0,
        "car": 0
      }
    },
    "estadisticas": {
      "tamano": "Mediano",
      "velocidad_pies": 30,
      "vision_oscuridad_pies": 0,
      "rasgos_clave": [
        "Resistencia de piedra (reducir daño recibido)",
        "Nacido en las montañas (resistencia al frío)",
        "Atleta natural"
      ]
    }
  },
  {
    "id": "hada",
    "nombre": "Hada (Fairy)",
    "descripcion": "Pequeñas criaturas aladas originarias del Feywild, cargadas de magia caprichosa.",
    "campanas": [
      "Más allá de Brujaluz (Wild Beyond the Witchlight)",
      "Monsters of the Multiverse"
    ],
    "atributos": {
      "clasico": {},
      "moderno": "Flexible (+2/+1 o +1/+1/+1)",
      "siglas": {
        "fue": 0,
        "des": 0,
        "con": 0,
        "int": 0,
        "sab": 0,
        "car": 0
      }
    },
    "estadisticas": {
      "tamano": "Pequeño",
      "velocidad_pies": 30,
      "vuelo_pies": 30,
      "vision_oscuridad_pies": 0,
      "rasgos_clave": [
        "Tipo Feérico",
        "Vuelo",
        "Magia de hada (Fuego feérico, Agrandar/Reducir)"
      ]
    }
  },
  {
    "id": "humano",
    "nombre": "Humano",
    "descripcion": "La raza más adaptable, ambiciosa y diversa de los mundos de D&D.",
    "campanas": [
      "Manual del Jugador 2014",
      "Manual del Jugador 2024",
      "Todos los escenarios"
    ],
    "atributos": {
      "clasico": {
        "todos": 1
      },
      "moderno": "Flexible + Dote de origen adicional (2024)",
      "siglas": {
        "fue": 1,
        "des": 1,
        "con": 1,
        "int": 1,
        "sab": 1,
        "car": 1
      }
    },
    "estadisticas": {
      "tamano": "Mediano o Pequeño (2024)",
      "velocidad_pies": 30,
      "vision_oscuridad_pies": 0,
      "rasgos_clave": [
        "Versatilidad (competencia en habilidad extra y dote inicial en Variante/2024)",
        "Ingenioso (Inspiración heroica tras descanso largo en 2024)"
      ]
    }
  },
  {
    "id": "kenku",
    "nombre": "Kenku",
    "descripcion": "Humanoides con aspecto de cuervo que carecen de alas pero dominan la imitación de sonidos y voces.",
    "campanas": [
      "Guía de Volo",
      "Monsters of the Multiverse"
    ],
    "atributos": {
      "clasico": {
        "des": 2,
        "sab": 1
      },
      "moderno": "Flexible (+2/+1 o +1/+1/+1)",
      "siglas": {
        "fue": 0,
        "des": 2,
        "con": 0,
        "int": 0,
        "sab": 1,
        "car": 0
      }
    },
    "estadisticas": {
      "tamano": "Mediano o Pequeño",
      "velocidad_pies": 30,
      "vision_oscuridad_pies": 0,
      "rasgos_clave": [
        "Imitación perfecta",
        "Duplicación experta (falsificaciones y copias)",
        "Recuerdo kenku (ventaja en pruebas de habilidad)"
      ]
    }
  },
  {
    "id": "kobold",
    "nombre": "Kobold",
    "descripcion": "Pequeños reptilianos astutos que veneran a los dragones y compensan su tamaño con trabajo en equipo.",
    "campanas": [
      "Guía de Volo",
      "Monsters of the Multiverse"
    ],
    "atributos": {
      "clasico": {
        "des": 2
      },
      "moderno": "Flexible (+2/+1 o +1/+1/+1)",
      "siglas": {
        "fue": 0,
        "des": 2,
        "con": 0,
        "int": 0,
        "sab": 0,
        "car": 0
      }
    },
    "estadisticas": {
      "tamano": "Pequeño",
      "velocidad_pies": 30,
      "vision_oscuridad_pies": 60,
      "rasgos_clave": [
        "Grito dracónico (otorga ventaja a aliados)",
        "Legado kobold (truco de hechicero o resistencia al miedo)"
      ]
    }
  },
  {
    "id": "mediano",
    "nombre": "Mediano (Halfling)",
    "descripcion": "Pueblo pequeño, alegre y afable que confía en su suerte y agilidad para salir de problemas.",
    "campanas": [
      "Manual del Jugador 2014",
      "Manual del Jugador 2024",
      "Todos los escenarios"
    ],
    "atributos": {
      "clasico": {
        "des": 2
      },
      "moderno": "Flexible (+2/+1 o +1/+1/+1)",
      "siglas": {
        "fue": 0,
        "des": 2,
        "con": 0,
        "int": 0,
        "sab": 0,
        "car": 0
      }
    },
    "estadisticas": {
      "tamano": "Pequeño",
      "velocidad_pies": 25,
      "vision_oscuridad_pies": 0,
      "subrazas_principales": [
        "Pies Ligeros",
        "Fornido",
        "Fantasmal"
      ],
      "rasgos_clave": [
        "Afortunado (repetir 1 en d20)",
        "Valiente (ventaja contra miedo)",
        "Agilidad mediana (moverse entre criaturas más grandes)"
      ]
    }
  },
  {
    "id": "orco",
    "nombre": "Orco",
    "descripcion": "Guerreros incansables y resistentes capaces de realizar arremetidas imparables en combate.",
    "campanas": [
      "Eberron",
      "Monsters of the Multiverse",
      "Manual del Jugador 2024"
    ],
    "atributos": {
      "clasico": {
        "fue": 2,
        "con": 1
      },
      "moderno": "Flexible (+2/+1 o +1/+1/+1)",
      "siglas": {
        "fue": 2,
        "des": 0,
        "con": 1,
        "int": 0,
        "sab": 0,
        "car": 0
      }
    },
    "estadisticas": {
      "tamano": "Mediano",
      "velocidad_pies": 30,
      "vision_oscuridad_pies": 60,
      "rasgos_clave": [
        "Subidón de adrenalina (Correr como acción adicional + PG temporales)",
        "Aguante implacable (quedar a 1 PG en lugar de caer a 0)"
      ]
    }
  },
  {
    "id": "semielfo",
    "nombre": "Semielfo",
    "descripcion": "Individuos que combinan la curiosidad humana con la gracia y longevidad élfica.",
    "campanas": [
      "Manual del Jugador 2014",
      "Guía del Aventurero de la Costa de la Espada"
    ],
    "atributos": {
      "clasico": {
        "car": 2
      },
      "moderno": "Integrado en reglas de trasfondo/linaje en 2024",
      "siglas": {
        "fue": 0,
        "des": 0,
        "con": 0,
        "int": 0,
        "sab": 0,
        "car": 2
      }
    },
    "estadisticas": {
      "tamano": "Mediano",
      "velocidad_pies": 30,
      "vision_oscuridad_pies": 60,
      "rasgos_clave": [
        "Ascendencia feérica",
        "Versatilidad con habilidades (2 habilidades extras a elección)"
      ]
    }
  },
  {
    "id": "semiorco",
    "nombre": "Semiorco",
    "descripcion": "Guerreros feroces de gran fuerza física que canalizan su furia en golpes devastadores.",
    "campanas": [
      "Manual del Jugador 2014"
    ],
    "atributos": {
      "clasico": {
        "fue": 2,
        "con": 1
      },
      "moderno": "Reemplazado por Orco en 2024",
      "siglas": {
        "fue": 2,
        "des": 0,
        "con": 1,
        "int": 0,
        "sab": 0,
        "car": 0
      }
    },
    "estadisticas": {
      "tamano": "Mediano",
      "velocidad_pies": 30,
      "vision_oscuridad_pies": 60,
      "rasgos_clave": [
        "Aguante implacable",
        "Ataques salvajes (dado extra en golpes críticos cuerpo a cuerpo)",
        "Amenazador (Intimidación)"
      ]
    }
  },
  {
    "id": "tabaxi",
    "nombre": "Tabaxi",
    "descripcion": "Humanoides felinos nómadas impulsados por una curiosidad insaciable por artefactos e historias.",
    "campanas": [
      "Guía de Volo",
      "Monsters of the Multiverse"
    ],
    "atributos": {
      "clasico": {
        "des": 2,
        "car": 1
      },
      "moderno": "Flexible (+2/+1 o +1/+1/+1)",
      "siglas": {
        "fue": 0,
        "des": 2,
        "con": 0,
        "int": 0,
        "sab": 0,
        "car": 1
      }
    },
    "estadisticas": {
      "tamano": "Mediano o Pequeño",
      "velocidad_pies": 30,
      "trepar_pies": 30,
      "vision_oscuridad_pies": 60,
      "rasgos_clave": [
        "Agilidad felina (duplicar velocidad por un turno)",
        "Garras de gato",
        "Talento felino (Percepción y Sigilo)"
      ]
    }
  },
  {
    "id": "tiefling",
    "nombre": "Tiefling",
    "descripcion": "Humanoides marcados por un antiguo pacto infernal, con cuernos, cola y afinidad por la magia oscura.",
    "campanas": [
      "Manual del Jugador 2014",
      "Tomo de Enemigos de Mordenkainen",
      "Manual del Jugador 2024"
    ],
    "atributos": {
      "clasico": {
        "car": 2,
        "int": 1
      },
      "moderno": "Flexible (+2/+1 o +1/+1/+1)",
      "siglas": {
        "fue": 0,
        "des": 0,
        "con": 0,
        "int": 1,
        "sab": 0,
        "car": 2
      }
    },
    "estadisticas": {
      "tamano": "Mediano o Pequeño (2024)",
      "velocidad_pies": 30,
      "vision_oscuridad_pies": 60,
      "rasgos_clave": [
        "Resistencia infernal (fuego)",
        "Legado infernal (Taumaturgia, Reprensión infernal, Oscuridad)"
      ]
    }
  },
  {
    "id": "tortuga",
    "nombre": "Tortuga (Tortle)",
    "descripcion": "Humanoides quelonios nómadas que cargan su hogar a cuestas en forma de un pesado caparazón.",
    "campanas": [
      "The Tortle Package",
      "Monsters of the Multiverse"
    ],
    "atributos": {
      "clasico": {
        "fue": 2,
        "sab": 1
      },
      "moderno": "Flexible (+2/+1 o +1/+1/+1)",
      "siglas": {
        "fue": 2,
        "des": 0,
        "con": 0,
        "int": 0,
        "sab": 1,
        "car": 0
      }
    },
    "estadisticas": {
      "tamano": "Mediano",
      "velocidad_pies": 30,
      "vision_oscuridad_pies": 0,
      "rasgos_clave": [
        "Armadura natural (CA fija de 17)",
        "Defensa de caparazón (+4 CA en suelo)",
        "Aguantar la respiración 1 hora"
      ]
    }
  },
  {
    "id": "triton",
    "nombre": "Tritón",
    "descripcion": "Guardianes nobles de las profundidades oceánicas encargados de proteger los planos de amenazas marinas.",
    "campanas": [
      "Guía de Volo",
      "Theros",
      "Monsters of the Multiverse"
    ],
    "atributos": {
      "clasico": {
        "fue": 1,
        "con": 1,
        "car": 1
      },
      "moderno": "Flexible (+2/+1 o +1/+1/+1)",
      "siglas": {
        "fue": 1,
        "des": 0,
        "con": 1,
        "int": 0,
        "sab": 0,
        "car": 1
      }
    },
    "estadisticas": {
      "tamano": "Mediano",
      "velocidad_pies": 30,
      "nadar_pies": 30,
      "vision_oscuridad_pies": 60,
      "rasgos_clave": [
        "Anfibio",
        "Controlar aire y agua (conjuros)",
        "Resistencia al frío y profundidades"
      ]
    }
  },
  {
    "id": "yuan_ti",
    "nombre": "Yuan-ti",
    "descripcion": "Descendientes serpentinos de antiguos imperios humanos con sangre fría y gran resistencia mágica.",
    "campanas": [
      "Guía de Volo",
      "Monsters of the Multiverse"
    ],
    "atributos": {
      "clasico": {
        "car": 2,
        "int": 1
      },
      "moderno": "Flexible (+2/+1 o +1/+1/+1)",
      "siglas": {
        "fue": 0,
        "des": 0,
        "con": 0,
        "int": 1,
        "sab": 0,
        "car": 2
      }
    },
    "estadisticas": {
      "tamano": "Mediano o Pequeño",
      "velocidad_pies": 30,
      "vision_oscuridad_pies": 60,
      "rasgos_clave": [
        "Resistencia mágica (ventaja en salvaciones contra conjuros)",
        "Resistencia al veneno",
        "Conjuros serpentinos (Sugestión, Amistad animal)"
      ]
    }
  },
  {
    "id": "astral_elf",
    "nombre": "Astral Elf (Elfo Astral)",
    "descripcion": "Elfos que habitaron el Plano Astral durante eones, absorbiendo su luz estelar y agemporalidad.",
    "campanas": [
      "Spelljammer: Aventuras en el Espacio"
    ],
    "atributos": {
      "clasico": {},
      "moderno": "Flexible (+2/+1 o +1/+1/+1)",
      "siglas": {
        "fue": 0,
        "des": 0,
        "con": 0,
        "int": 0,
        "sab": 0,
        "car": 0
      }
    },
    "estadisticas": {
      "tamano": "Mediano",
      "velocidad_pies": 30,
      "vision_oscuridad_pies": 60,
      "rasgos_clave": [
        "Fuego astral (truco de luz/llama)",
        "Paso estelar (teletransporte como acción adicional)",
        "Trance astral (cambiar competencia de arma/herramienta tras descanso)"
      ]
    }
  },
  {
    "id": "buhonido",
    "nombre": "Búhonido (Owlin)",
    "descripcion": "Parientes silenciosos de los búhos gigantes procedentes del Feywild, con plumas adaptadas al sigilo.",
    "campanas": [
      "Strixhaven: Un Currículo del Caos"
    ],
    "atributos": {
      "clasico": {},
      "moderno": "Flexible (+2/+1 o +1/+1/+1)",
      "siglas": {
        "fue": 0,
        "des": 0,
        "con": 0,
        "int": 0,
        "sab": 0,
        "car": 0
      }
    },
    "estadisticas": {
      "tamano": "Mediano o Pequeño",
      "velocidad_pies": 30,
      "vuelo_pies": 30,
      "vision_oscuridad_pies": 120,
      "rasgos_clave": [
        "Visión en la oscuridad superior (120 pies)",
        "Vuelo silencioso (sin armadura media/pesada)",
        "Plumas sigilosas (competencia en Sigilo)"
      ]
    }
  },
  {
    "id": "dhampir",
    "nombre": "Dhampir",
    "descripcion": "Linaje situado entre la vida y la muerte, con hambre sobrenatural y habilidades vampíricas.",
    "campanas": [
      "Guía de Van Richten para Ravenloft"
    ],
    "atributos": {
      "clasico": {},
      "moderno": "Flexible (+2/+1 o +1/+1/+1)",
      "siglas": {
        "fue": 0,
        "des": 0,
        "con": 0,
        "int": 0,
        "sab": 0,
        "car": 0
      }
    },
    "estadisticas": {
      "tamano": "Mediano o Pequeño",
      "velocidad_pies": 35,
      "trepar_pies": 35,
      "vision_oscuridad_pies": 60,
      "rasgos_clave": [
        "Naturaleza inmortal (no necesita respirar)",
        "Trepar como araña (incluyendo techos)",
        "Mordisco vampírico (recupera PG o bonifica tiradas)"
      ]
    }
  },
  {
    "id": "elfo_marino",
    "nombre": "Elfo Marino (Sea Elf)",
    "descripcion": "Elfos adaptados a las profundidades oceánicas con branquias y afinidad con la fauna marina.",
    "campanas": [
      "Tomo de Enemigos de Mordenkainen",
      "Monsters of the Multiverse"
    ],
    "atributos": {
      "clasico": {
        "des": 2,
        "con": 1
      },
      "moderno": "Flexible (+2/+1 o +1/+1/+1)",
      "siglas": {
        "fue": 0,
        "des": 2,
        "con": 1,
        "int": 0,
        "sab": 0,
        "car": 0
      }
    },
    "estadisticas": {
      "tamano": "Mediano",
      "velocidad_pies": 30,
      "nadar_pies": 30,
      "vision_oscuridad_pies": 60,
      "rasgos_clave": [
        "Hijo del mar (respirar aire y agua)",
        "Resistencia al frío",
        "Amigo del mar (comunicación con bestias acuáticas)"
      ]
    }
  },
  {
    "id": "eladrin",
    "nombre": "Eladrin",
    "descripcion": "Elfos del Feywild profundamente ligados a las emociones y las cuatro estaciones del año.",
    "campanas": [
      "Tomo de Enemigos de Mordenkainen",
      "Monsters of the Multiverse"
    ],
    "atributos": {
      "clasico": {
        "des": 2,
        "car": 1
      },
      "moderno": "Flexible (+2/+1 o +1/+1/+1)",
      "siglas": {
        "fue": 0,
        "des": 2,
        "con": 0,
        "int": 0,
        "sab": 0,
        "car": 1
      }
    },
    "estadisticas": {
      "tamano": "Mediano",
      "velocidad_pies": 30,
      "vision_oscuridad_pies": 60,
      "rasgos_clave": [
        "Paso feérico (teletransporte con efecto según estación: otoño, invierno, primavera, verano)",
        "Ascendencia feérica"
      ]
    }
  },
  {
    "id": "giff",
    "nombre": "Giff",
    "descripcion": "Humanoides altos con rasgos de hipopótamo, conocidos en el espacio salvaje por su disciplina militar y uso de armas de fuego.",
    "campanas": [
      "Spelljammer: Aventuras en el Espacio"
    ],
    "atributos": {
      "clasico": {},
      "moderno": "Flexible (+2/+1 o +1/+1/+1)",
      "siglas": {
        "fue": 0,
        "des": 0,
        "con": 0,
        "int": 0,
        "sab": 0,
        "car": 0
      }
    },
    "estadisticas": {
      "tamano": "Mediano",
      "velocidad_pies": 30,
      "nadar_pies": 30,
      "vision_oscuridad_pies": 0,
      "rasgos_clave": [
        "Maestría con armas de fuego (ignora propiedad de recarga)",
        "Chispa astral (daño de fuerza extra en ataques)",
        "Complexión de hipopótamo (ventaja en Fuerza)"
      ]
    }
  },
  {
    "id": "grung",
    "nombre": "Grung",
    "descripcion": "Pequeños humanoides rana arborícolas de piel tóxica y colores brillantes.",
    "campanas": [
      "One Grung Above (Suplemento oficial Extra Life)",
      "Tumba de la Aniquilación"
    ],
    "atributos": {
      "clasico": {
        "des": 2,
        "con": 1
      },
      "moderno": null,
      "siglas": {
        "fue": 0,
        "des": 2,
        "con": 1,
        "int": 0,
        "sab": 0,
        "car": 0
      }
    },
    "estadisticas": {
      "tamano": "Pequeño",
      "velocidad_pies": 25,
      "trepar_pies": 25,
      "vision_oscuridad_pies": 0,
      "rasgos_clave": [
        "Anfibio",
        "Piel venenosa (envenena al contacto y armas perforantes)",
        "Salto prodigioso",
        "Dependencia del agua (inmersión 1h al día)"
      ]
    }
  },
  {
    "id": "hadozee",
    "nombre": "Hadozee",
    "descripcion": "Humanoides simiescos con membranas deslizantes bajo los brazos, ágiles en aparejos de naves espaciales.",
    "campanas": [
      "Spelljammer: Aventuras en el Espacio"
    ],
    "atributos": {
      "clasico": {},
      "moderno": "Flexible (+2/+1 o +1/+1/+1)",
      "siglas": {
        "fue": 0,
        "des": 0,
        "con": 0,
        "int": 0,
        "sab": 0,
        "car": 0
      }
    },
    "estadisticas": {
      "tamano": "Mediano o Pequeño",
      "velocidad_pies": 30,
      "trepar_pies": 30,
      "vision_oscuridad_pies": 0,
      "rasgos_clave": [
        "Deslizamiento (planear al caer)",
        "Pies diestros (usar objetos como acción adicional)",
        "Resistencia hadozee (reacción para reducir daño)"
      ]
    }
  },
  {
    "id": "harengon",
    "nombre": "Harengon (Conejoide)",
    "descripcion": "Humanoides con rasgos de liebre originarios del Feywild, dotados de reflejos rápidos y gran capacidad de salto.",
    "campanas": [
      "Más allá de Brujaluz",
      "Monsters of the Multiverse"
    ],
    "atributos": {
      "clasico": {},
      "moderno": "Flexible (+2/+1 o +1/+1/+1)",
      "siglas": {
        "fue": 0,
        "des": 0,
        "con": 0,
        "int": 0,
        "sab": 0,
        "car": 0
      }
    },
    "estadisticas": {
      "tamano": "Mediano o Pequeño",
      "velocidad_pies": 30,
      "vision_oscuridad_pies": 0,
      "rasgos_clave": [
        "Disparador de liebre (suma competencia a Iniciativa)",
        "Salto de conejo (salto como acción adicional sin provocar ataques de oportunidad)",
        "Juego de pies afortunado (+1d4 a salvaciones de Des)"
      ]
    }
  },
  {
    "id": "hexblood",
    "nombre": "Hexblood (Sangrehechizo)",
    "descripcion": "Linaje infundido con magia feérica oscura de las brujas (hags), marcados por una corona viviente.",
    "campanas": [
      "Guía de Van Richten para Ravenloft"
    ],
    "atributos": {
      "clasico": {},
      "moderno": "Flexible (+2/+1 o +1/+1/+1)",
      "siglas": {
        "fue": 0,
        "des": 0,
        "con": 0,
        "int": 0,
        "sab": 0,
        "car": 0
      }
    },
    "estadisticas": {
      "tamano": "Mediano o Pequeño",
      "velocidad_pies": 30,
      "vision_oscuridad_pies": 60,
      "rasgos_clave": [
        "Tipo Feérico",
        "Ficha misteriosa (crear talismán para ver/hablar a distancia)",
        "Magia de bruja (Disfrazarse, Maleficio)"
      ]
    }
  },
  {
    "id": "hobgoblin",
    "nombre": "Hobgoblin",
    "descripcion": "Trasgos altos y disciplinados con herencia feérica centrados en el honor, la táctica y la camaradería.",
    "campanas": [
      "Guía de Volo",
      "Monsters of the Multiverse"
    ],
    "atributos": {
      "clasico": {
        "con": 2,
        "int": 1
      },
      "moderno": "Flexible (+2/+1 o +1/+1/+1)",
      "siglas": {
        "fue": 0,
        "des": 0,
        "con": 2,
        "int": 1,
        "sab": 0,
        "car": 0
      }
    },
    "estadisticas": {
      "tamano": "Mediano",
      "velocidad_pies": 30,
      "vision_oscuridad_pies": 60,
      "rasgos_clave": [
        "Regalo feérico (Ayuda como acción adicional con efectos extra)",
        "Fortuna de los muchos (bonificador a tiradas fallidas según aliados cercanos)"
      ]
    }
  },
  {
    "id": "hibrido_simic",
    "nombre": "Híbrido Simic",
    "descripcion": "Humanos, elfos o vedalken modificados mágicamente por el Gremio Simic con rasgos animales.",
    "campanas": [
      "Guía del Gremio para Ravnica"
    ],
    "atributos": {
      "clasico": {
        "con": 2
      },
      "moderno": null,
      "siglas": {
        "fue": 0,
        "des": 0,
        "con": 2,
        "int": 0,
        "sab": 0,
        "car": 0
      }
    },
    "estadisticas": {
      "tamano": "Mediano",
      "velocidad_pies": 30,
      "vision_oscuridad_pies": 60,
      "rasgos_clave": [
        "Mejora animal (elegir adaptaciones en nivel 1 y 5: planeo, trepar, respiración acuática, caparazón o tentáculos)"
      ]
    }
  },
  {
    "id": "hombre_lagarto",
    "nombre": "Hombre Lagarto (Lizardfolk)",
    "descripcion": "Reptilianos pragmáticos y supervivencia pura que ven el mundo en términos de utilidad y depredación.",
    "campanas": [
      "Guía de Volo",
      "Monsters of the Multiverse"
    ],
    "atributos": {
      "clasico": {
        "con": 2,
        "sab": 1
      },
      "moderno": "Flexible (+2/+1 o +1/+1/+1)",
      "siglas": {
        "fue": 0,
        "des": 0,
        "con": 2,
        "int": 0,
        "sab": 1,
        "car": 0
      }
    },
    "estadisticas": {
      "tamano": "Mediano",
      "velocidad_pies": 30,
      "nadar_pies": 30,
      "vision_oscuridad_pies": 0,
      "rasgos_clave": [
        "Mordisco hambriento (ataque + PG temporales)",
        "Armadura natural (CA 13 + Des)",
        "Aguantar la respiración 15 min"
      ]
    }
  },
  {
    "id": "kalashtar",
    "nombre": "Kalashtar",
    "descripcion": "Humanos vinculados simbióticamente con espíritus incorpóreos del plano de los sueños (Dal Quor).",
    "campanas": [
      "Eberron: El Resurgir de la Última Guerra"
    ],
    "atributos": {
      "clasico": {
        "sab": 2,
        "car": 1
      },
      "moderno": null,
      "siglas": {
        "fue": 0,
        "des": 0,
        "con": 0,
        "int": 0,
        "sab": 2,
        "car": 1
      }
    },
    "estadisticas": {
      "tamano": "Mediano",
      "velocidad_pies": 30,
      "vision_oscuridad_pies": 0,
      "rasgos_clave": [
        "Disciplina mental (resistencia al daño psíquico)",
        "Enlace mental (telepatía)",
        "Severado de los sueños (inmune a efectos de sueño mágico)"
      ]
    }
  },
  {
    "id": "kender",
    "nombre": "Kender",
    "descripcion": "Pueblo pequeño, curioso e intrépido originario de Krynn, completamente inmune al miedo.",
    "campanas": [
      "Dragonlance: La Sombra de la Reina de los Dragones"
    ],
    "atributos": {
      "clasico": {},
      "moderno": "Flexible (+2/+1 o +1/+1/+1)",
      "siglas": {
        "fue": 0,
        "des": 0,
        "con": 0,
        "int": 0,
        "sab": 0,
        "car": 0
      }
    },
    "estadisticas": {
      "tamano": "Pequeño",
      "velocidad_pies": 30,
      "vision_oscuridad_pies": 0,
      "rasgos_clave": [
        "Intrépido (inmune al estado asustado)",
        "Burla (provocar desventaja a enemigos)",
        "Aptitud kender"
      ]
    }
  },
  {
    "id": "leonin",
    "nombre": "Leonin",
    "descripcion": "Guerreros nómadas orgullosos con aspecto de león que rechazan la tutela de los dioses.",
    "campanas": [
      "Odiseas Míticas de Theros"
    ],
    "atributos": {
      "clasico": {
        "con": 2,
        "fue": 1
      },
      "moderno": null,
      "siglas": {
        "fue": 1,
        "des": 0,
        "con": 2,
        "int": 0,
        "sab": 0,
        "car": 0
      }
    },
    "estadisticas": {
      "tamano": "Mediano",
      "velocidad_pies": 35,
      "vision_oscuridad_pies": 60,
      "rasgos_clave": [
        "Rugido aterrador (asusta enemigos cercanos como acción adicional)",
        "Garras (1d4)",
        "Instintos de cazador"
      ]
    }
  },
  {
    "id": "locathah",
    "nombre": "Locathah",
    "descripcion": "Humanoides anfibios con aspecto de pez que requieren inmersión frecuente en el agua.",
    "campanas": [
      "Locathah Rising (Suplemento oficial Extra Life)"
    ],
    "atributos": {
      "clasico": {
        "fue": 2,
        "des": 1
      },
      "moderno": null,
      "siglas": {
        "fue": 2,
        "des": 1,
        "con": 0,
        "int": 0,
        "sab": 0,
        "car": 0
      }
    },
    "estadisticas": {
      "tamano": "Mediano",
      "velocidad_pies": 30,
      "nadar_pies": 30,
      "vision_oscuridad_pies": 0,
      "rasgos_clave": [
        "Armadura natural (CA 12 + Des)",
        "Voluntad leviatán (ventaja contra múltiples estados)",
        "Anfibio limitado (debe sumergirse cada 4 horas)"
      ]
    }
  },
  {
    "id": "loxodon",
    "nombre": "Loxodon",
    "descripcion": "Humanoides elefantinos serenos, sabios y de gran fortaleza física e espiritual.",
    "campanas": [
      "Guía del Gremio para Ravnica"
    ],
    "atributos": {
      "clasico": {
        "con": 2,
        "sab": 1
      },
      "moderno": null,
      "siglas": {
        "fue": 0,
        "des": 0,
        "con": 2,
        "int": 0,
        "sab": 1,
        "car": 0
      }
    },
    "estadisticas": {
      "tamano": "Mediano",
      "velocidad_pies": 30,
      "vision_oscuridad_pies": 0,
      "rasgos_clave": [
        "Armadura natural (CA 12 + Con)",
        "Trompa prensil (agarrar objetos, respirar, levantar peso)",
        "Serenidad loxodon (ventaja contra hechizos y miedo)"
      ]
    }
  },
  {
    "id": "minotauro",
    "nombre": "Minotauro",
    "descripcion": "Humanoides con cabeza de toro de fuerza descomunal y temperamento guerrero.",
    "campanas": [
      "Ravnica",
      "Theros",
      "Monsters of the Multiverse"
    ],
    "atributos": {
      "clasico": {
        "fue": 2,
        "con": 1
      },
      "moderno": "Flexible (+2/+1 o +1/+1/+1)",
      "siglas": {
        "fue": 2,
        "des": 0,
        "con": 1,
        "int": 0,
        "sab": 0,
        "car": 0
      }
    },
    "estadisticas": {
      "tamano": "Mediano",
      "velocidad_pies": 30,
      "vision_oscuridad_pies": 0,
      "rasgos_clave": [
        "Cuernos (1d6)",
        "Embestida cornuda (ataque extra tras Correr)",
        "Empujón martilleante (empujar tras golpear)",
        "Memoria laberíntica"
      ]
    }
  },
  {
    "id": "plasmoide",
    "nombre": "Plasmoide",
    "descripcion": "Seres amorfos compuestos de cieno inteligente capaces de moldear su cuerpo y colarse por rendijas.",
    "campanas": [
      "Spelljammer: Aventuras en el Espacio"
    ],
    "atributos": {
      "clasico": {},
      "moderno": "Flexible (+2/+1 o +1/+1/+1)",
      "siglas": {
        "fue": 0,
        "des": 0,
        "con": 0,
        "int": 0,
        "sab": 0,
        "car": 0
      }
    },
    "estadisticas": {
      "tamano": "Mediano o Pequeño",
      "velocidad_pies": 30,
      "vision_oscuridad_pies": 60,
      "rasgos_clave": [
        "Tipo Cieno (Ooze)",
        "Amorfo (pasar por huecos de 1 pulgada sin equipo)",
        "Pseudópodo (extremidad extensible)",
        "Resistencia al ácido y veneno"
      ]
    }
  },
  {
    "id": "renacido",
    "nombre": "Renacido (Reborn)",
    "descripcion": "Linaje de quienes regresaron de la muerte conservando recuerdos fragmentados y una resistencia sobrenatural.",
    "campanas": [
      "Guía de Van Richten para Ravenloft"
    ],
    "atributos": {
      "clasico": {},
      "moderno": "Flexible (+2/+1 o +1/+1/+1)",
      "siglas": {
        "fue": 0,
        "des": 0,
        "con": 0,
        "int": 0,
        "sab": 0,
        "car": 0
      }
    },
    "estadisticas": {
      "tamano": "Mediano o Pequeño",
      "velocidad_pies": 30,
      "vision_oscuridad_pies": 60,
      "rasgos_clave": [
        "Naturaleza inmortal (no necesita comer, beber, respirar ni dormir)",
        "Conocimiento de una vida pasada (+1d6 a pruebas de habilidad)",
        "Resistencia al veneno y salvaciones contra muerte"
      ]
    }
  },
  {
    "id": "satiro",
    "nombre": "Sátiro",
    "descripcion": "Seres feéricos festivos con torso humano y patas de cabra, amantes de la música y la libertad.",
    "campanas": [
      "Odiseas Míticas de Theros",
      "Monsters of the Multiverse"
    ],
    "atributos": {
      "clasico": {
        "car": 2,
        "des": 1
      },
      "moderno": "Flexible (+2/+1 o +1/+1/+1)",
      "siglas": {
        "fue": 0,
        "des": 1,
        "con": 0,
        "int": 0,
        "sab": 0,
        "car": 2
      }
    },
    "estadisticas": {
      "tamano": "Mediano",
      "velocidad_pies": 35,
      "vision_oscuridad_pies": 0,
      "rasgos_clave": [
        "Tipo Feérico",
        "Resistencia mágica (ventaja contra conjuros)",
        "Saltos alegres (+1d8 a saltos)",
        "Juerguista (Interpretación y Persuasión)"
      ]
    }
  },
  {
    "id": "shadar_kai",
    "nombre": "Shadar-kai",
    "descripcion": "Elfos del Páramo Sombrío (Shadowfell) marcados por una existencia melancólica y conexión con la muerte.",
    "campanas": [
      "Tomo de Enemigos de Mordenkainen",
      "Monsters of the Multiverse"
    ],
    "atributos": {
      "clasico": {
        "des": 2,
        "con": 1
      },
      "moderno": "Flexible (+2/+1 o +1/+1/+1)",
      "siglas": {
        "fue": 0,
        "des": 2,
        "con": 1,
        "int": 0,
        "sab": 0,
        "car": 0
      }
    },
    "estadisticas": {
      "tamano": "Mediano",
      "velocidad_pies": 30,
      "vision_oscuridad_pies": 60,
      "rasgos_clave": [
        "Bendición de la Reina Cuervo (teletransporte + resistencia a todo el daño por 1 turno)",
        "Resistencia necrótica"
      ]
    }
  },
  {
    "id": "shifter",
    "nombre": "Shifter (Cambiaformas / Licántropo menor)",
    "descripcion": "Humanoides con sangre licántropa capaces de manifestar temporalmente rasgos bestiales.",
    "campanas": [
      "Eberron: El Resurgir de la Última Guerra",
      "Monsters of the Multiverse"
    ],
    "atributos": {
      "clasico": {},
      "moderno": "Flexible (+2/+1 o +1/+1/+1)",
      "siglas": {
        "fue": 0,
        "des": 0,
        "con": 0,
        "int": 0,
        "sab": 0,
        "car": 0
      }
    },
    "estadisticas": {
      "tamano": "Mediano",
      "velocidad_pies": 30,
      "vision_oscuridad_pies": 60,
      "subrazas_principales": [
        "Beasthide",
        "Longtooth",
        "Swiftstride",
        "Wildhunt"
      ],
      "rasgos_clave": [
        "Cambio (acción adicional para ganar PG temporales y habilidad bestial por 1 minuto)"
      ]
    }
  },
  {
    "id": "thri_kreen",
    "nombre": "Thri-kreen",
    "descripcion": "Humanoides insectoides telepáticos de cuatro brazos y caparazón camaleónico.",
    "campanas": [
      "Spelljammer: Aventuras en el Espacio"
    ],
    "atributos": {
      "clasico": {},
      "moderno": "Flexible (+2/+1 o +1/+1/+1)",
      "siglas": {
        "fue": 0,
        "des": 0,
        "con": 0,
        "int": 0,
        "sab": 0,
        "car": 0
      }
    },
    "estadisticas": {
      "tamano": "Mediano o Pequeño",
      "velocidad_pies": 30,
      "vision_oscuridad_pies": 60,
      "rasgos_clave": [
        "Tipo Monstruosidad",
        "Caparazón camaleónico (CA 13 + Des + ventaja en Sigilo)",
        "Brazos secundarios (manipular objetos ligeros)",
        "Telepatía thri-kreen",
        "Insomne"
      ]
    }
  },
  {
    "id": "vedalken",
    "nombre": "Vedalken",
    "descripcion": "Humanoides altos de piel azul, racionales, perfeccionistas y analíticos.",
    "campanas": [
      "Guía del Gremio para Ravnica"
    ],
    "atributos": {
      "clasico": {
        "int": 2,
        "sab": 1
      },
      "moderno": null,
      "siglas": {
        "fue": 0,
        "des": 0,
        "con": 0,
        "int": 2,
        "sab": 1,
        "car": 0
      }
    },
    "estadisticas": {
      "tamano": "Mediano",
      "velocidad_pies": 30,
      "vision_oscuridad_pies": 0,
      "rasgos_clave": [
        "Desapasionamiento vedalken (ventaja en salvaciones de Int, Sab y Car)",
        "Precisión incansable (+1d4 a una habilidad y herramienta elegidas)",
        "Parcialmente anfibio"
      ]
    }
  },
  {
    "id": "verdan",
    "nombre": "Verdan",
    "descripcion": "Trasgos mutados por energía caótica que crecen de tamaño pequeño a mediano al alcanzar nivel 5.",
    "campanas": [
      "Acquisitions Incorporated"
    ],
    "atributos": {
      "clasico": {
        "car": 2,
        "con": 1
      },
      "moderno": null,
      "siglas": {
        "fue": 0,
        "des": 0,
        "con": 1,
        "int": 0,
        "sab": 0,
        "car": 2
      }
    },
    "estadisticas": {
      "tamano": "Pequeño (nivel 1-4) / Mediano (nivel 5+)",
      "velocidad_pies": 30,
      "vision_oscuridad_pies": 0,
      "rasgos_clave": [
        "Curación de sangre negra (repetir 1 y 2 en dados de golpe)",
        "Telepatía limitada",
        "Persuasivo"
      ]
    }
  }
],
};

export const RAZAS_CATALOGO_POR_ID = Object.fromEntries(
  CATALOGO_RAZAS_DND.razas.map((r) => [r.id, r]),
);

export default CATALOGO_RAZAS_DND;
