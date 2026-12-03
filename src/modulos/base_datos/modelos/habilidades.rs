use serde::{Deserialize, Serialize};

/// Habilidades y hechizos generales para personajes y NPCs enemigos.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct Habilidades {
    pub id: i64,
    pub expancion_id: Option<i64>,
    pub nombre: String,
    pub tipo: String,
    pub nivel_requerido: i32,
    pub descripcion: String,
    pub efecto_json: String,
}
