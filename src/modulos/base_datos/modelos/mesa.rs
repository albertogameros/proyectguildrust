use serde::{Deserialize, Serialize};
use std::fmt;

/// Estatus posibles de una mesa de juego dentro de una campana.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize, Default)]
pub enum EstatusMesa {
    #[default]
    Activa,
    Terminada,
    Abandonada,
}

impl EstatusMesa {
    pub fn as_str(&self) -> &'static str {
        match self {
            Self::Activa => "Activa",
            Self::Terminada => "Terminada",
            Self::Abandonada => "Abandonada",
        }
    }
}

impl fmt::Display for EstatusMesa {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        f.write_str(self.as_str())
    }
}

/// Mesa de juego perteneciente a una campana, con sus jugadores asignados y sesion individual.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct Mesa {
    pub id: i64,
    pub numero_mesa: i32,
    pub campania_id: i64,
    pub jugadores: Vec<String>,
    pub sesion_actual: i32,
    pub estatus: EstatusMesa,
    pub anotaciones_extras: String,
}

impl Mesa {
    /// Crea una nueva mesa activa en la sesion 1.
    pub fn nueva(id: i64, numero_mesa: i32, campania_id: i64) -> Self {
        Self {
            id,
            numero_mesa,
            campania_id,
            jugadores: Vec::new(),
            sesion_actual: 1,
            estatus: EstatusMesa::Activa,
            anotaciones_extras: String::new(),
        }
    }

    /// Asigna un jugador a la mesa si no esta ya incluido.
    pub fn asignar_jugador(&mut self, jugador: String) {
        if !self.jugadores.contains(&jugador) {
            self.jugadores.push(jugador);
        }
    }

    /// Desasigna un jugador de la mesa.
    pub fn desasignar_jugador(&mut self, jugador: &str) {
        self.jugadores.retain(|j| j != jugador);
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn nueva_mesa_tiene_valores_por_defecto() {
        let mesa = Mesa::nueva(1, 1, 10);
        assert_eq!(mesa.numero_mesa, 1);
        assert_eq!(mesa.campania_id, 10);
        assert_eq!(mesa.sesion_actual, 1);
        assert_eq!(mesa.estatus, EstatusMesa::Activa);
        assert!(mesa.jugadores.is_empty());
        assert!(mesa.anotaciones_extras.is_empty());
    }

    #[test]
    fn asignar_y_desasignar_jugadores() {
        let mut mesa = Mesa::nueva(1, 2, 10);
        mesa.asignar_jugador("jugador_1".to_string());
        mesa.asignar_jugador("jugador_1".to_string());
        mesa.asignar_jugador("jugador_2".to_string());
        assert_eq!(mesa.jugadores, vec!["jugador_1", "jugador_2"]);

        mesa.desasignar_jugador("jugador_1");
        assert_eq!(mesa.jugadores, vec!["jugador_2"]);
    }
}
