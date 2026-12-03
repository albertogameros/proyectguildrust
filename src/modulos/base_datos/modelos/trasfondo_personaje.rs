use serde::{Deserialize, Serialize};

use super::ProficienciasHabilidades;

/// Trasfondo del personaje con sus proficiencias booleanas en habilidades.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct TrasfondoPersonaje {
    pub id: i64,
    pub nombre: String,
    pub descripcion: String,
    pub proficiencias_habilidades: ProficienciasHabilidades,
}
