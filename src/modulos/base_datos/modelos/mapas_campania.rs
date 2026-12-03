use serde::{Deserialize, Serialize};

/// Posicion y visibilidad de un NPC precargado dentro de un mapa.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct NpcEnMapa {
    pub npc_id: String,
    pub nombre: String,
    pub x_porcentaje: f32,
    pub y_porcentaje: f32,
    /// Si es true, el NPC queda oculto para los jugadores (emboscada).
    pub oculto: bool,
}

/// Mapas vinculados a una campana con imagen en alta resolucion, ambiente y NPCs.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct MapasCampania {
    pub id: i64,
    pub campania_id: i64,
    pub nombre: String,
    pub tipo_mapa: String,
    pub imagen_url: String,
    pub descripcion: String,
    pub efectos_ambientales: Vec<String>,
    pub habilitar_panel_sonido: bool,
    pub sonidos_ambientales: Vec<String>,
    pub npcs_en_mapa: Vec<NpcEnMapa>,
    pub orden: i32,
}
