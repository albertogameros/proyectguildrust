use serde::{Deserialize, Serialize};

/// Personaje creado por un usuario para participar en campanas.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct PersonajesJugador {
    pub id: i64,
    pub usuario_id: i64,
    pub campania_id: Option<i64>,
    pub nombre: String,
    pub raza_id: i64,
    pub clase_id: i64,
    pub tipo_criatura_id: i64,
    pub nivel: i32,
    pub experiencia: i32,
    pub trasfondo: String,
}
