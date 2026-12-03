use serde::{Deserialize, Serialize};

use super::ProficienciasHabilidades;

/// Razas disponibles para personajes de jugador o NPCs.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct RazasPersonaje {
    pub id: i64,
    pub expancion_id: i64,
    pub nombre: String,
    pub descripcion: String,
    pub bonificadores_atributos_json: String,
    pub velocidad_base: i32,
    pub proficiencias_habilidades: ProficienciasHabilidades,
}
