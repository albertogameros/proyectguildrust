use serde::{Deserialize, Serialize};

/// Mapa booleano de las 18 habilidades de D&D 5e para calcular proficiencias
/// sin acumulacion entre raza, clase y trasfondo.
#[derive(Debug, Clone, Default, PartialEq, Eq, Serialize, Deserialize)]
pub struct ProficienciasHabilidades {
    pub acrobacias: bool,
    pub arcanos: bool,
    pub atletismo: bool,
    pub engano: bool,
    pub historia: bool,
    pub interpretacion: bool,
    pub intimidacion: bool,
    pub investigacion: bool,
    pub juego_manos: bool,
    pub medicina: bool,
    pub naturaleza: bool,
    pub percepcion: bool,
    pub perspicacia: bool,
    pub persuasion: bool,
    pub religion: bool,
    pub sigilo: bool,
    pub supervivencia: bool,
    pub trato_animales: bool,
}

impl ProficienciasHabilidades {
    /// Combina proficiencias de raza, clase y trasfondo usando OR logico:
    /// si una habilidad aparece en mas de una fuente, no se acumula.
    pub fn combinar_sin_acumular(
        raza: &Self,
        clase: &Self,
        trasfondo: &Self,
    ) -> Self {
        Self {
            acrobacias: raza.acrobacias || clase.acrobacias || trasfondo.acrobacias,
            arcanos: raza.arcanos || clase.arcanos || trasfondo.arcanos,
            atletismo: raza.atletismo || clase.atletismo || trasfondo.atletismo,
            engano: raza.engano || clase.engano || trasfondo.engano,
            historia: raza.historia || clase.historia || trasfondo.historia,
            interpretacion: raza.interpretacion || clase.interpretacion || trasfondo.interpretacion,
            intimidacion: raza.intimidacion || clase.intimidacion || trasfondo.intimidacion,
            investigacion: raza.investigacion || clase.investigacion || trasfondo.investigacion,
            juego_manos: raza.juego_manos || clase.juego_manos || trasfondo.juego_manos,
            medicina: raza.medicina || clase.medicina || trasfondo.medicina,
            naturaleza: raza.naturaleza || clase.naturaleza || trasfondo.naturaleza,
            percepcion: raza.percepcion || clase.percepcion || trasfondo.percepcion,
            perspicacia: raza.perspicacia || clase.perspicacia || trasfondo.perspicacia,
            persuasion: raza.persuasion || clase.persuasion || trasfondo.persuasion,
            religion: raza.religion || clase.religion || trasfondo.religion,
            sigilo: raza.sigilo || clase.sigilo || trasfondo.sigilo,
            supervivencia: raza.supervivencia || clase.supervivencia || trasfondo.supervivencia,
            trato_animales: raza.trato_animales || clase.trato_animales || trasfondo.trato_animales,
        }
    }

    /// Calcula el bonificador final de una habilidad segun D&D 5e:
    /// modificador de atributo + bonificador de competencia (solo una vez si tiene proficiencia).
    pub fn calcular_bonificador(
        modificador_atributo: i32,
        tiene_proficiencia: bool,
        bonificador_competencia: i32,
    ) -> i32 {
        if tiene_proficiencia {
            modificador_atributo + bonificador_competencia
        } else {
            modificador_atributo
        }
    }
}
