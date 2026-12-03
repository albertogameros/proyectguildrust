use serde::{Deserialize, Serialize};

/// Inventario y monedero de un personaje de jugador.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct InventarioJugador {
    pub id: i64,
    pub personaje_id: i64,
    pub objeto_id: Option<i64>,
    pub cantidad: i32,
    pub equipado: bool,
    pub monedas_cobre: i32,
    pub monedas_plata: i32,
    pub monedas_oro: i32,
    pub monedas_platino: i32,
    pub notas: Option<String>,
}
