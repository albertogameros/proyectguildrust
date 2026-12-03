use serde::{Deserialize, Serialize};

/// Hoja de atributos separada para facilitar lectura y control del personaje.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct HojaDeJugador {
    pub id: i64,
    pub personaje_id: i64,
    pub fuerza: i32,
    pub destreza: i32,
    pub constitucion: i32,
    pub inteligencia: i32,
    pub sabiduria: i32,
    pub carisma: i32,
    pub puntos_vida_max: i32,
    pub puntos_vida_actual: i32,
    pub clase_armadura: i32,
    pub iniciativa: i32,
    pub velocidad: i32,
    pub bonificador_competencia: i32,
    pub notas_json: String,
}
