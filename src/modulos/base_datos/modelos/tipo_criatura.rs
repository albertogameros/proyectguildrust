use serde::{Deserialize, Serialize};

/// Tipos de criatura asignables a personajes o NPCs.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct TipoCriatura {
    pub id: i64,
    pub nombre: String,
    pub descripcion: String,
}
