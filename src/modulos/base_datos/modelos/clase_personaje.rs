use serde::{Deserialize, Serialize};

use super::ProficienciasHabilidades;

/// Clases de personaje con restricciones por edicion.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct ClasePersonaje {
    pub id: i64,
    pub expancion_id: i64,
    pub nombre: String,
    pub descripcion: String,
    pub dado_golpe: String,
    pub restricciones_uso: Option<String>,
    pub proficiencias_habilidades: ProficienciasHabilidades,
}
