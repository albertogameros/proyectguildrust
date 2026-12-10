use serde::{Deserialize, Serialize};

fn default_activo() -> bool {
    true
}

/// Mesa asignada a una campana para organizar jugadores, sesion actual y notas del DM.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct MesaCampania {
    pub identificador: String,
    pub campania: String,
    pub numero_mesa: i32,
    pub lista_jugadores: Vec<String>,
    pub sesion_actual: i32,
    pub anotacion_mesa_dm: String,
    #[serde(default = "default_activo")]
    pub activo: bool,
}
