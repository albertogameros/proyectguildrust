use serde::{Deserialize, Serialize};
use std::fmt;

/// Estatus posibles de una campana.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize, Default)]
pub enum EstatusCampania {
    #[default]
    Inscripcion,
    CupoLleno,
    OnAir,
    EsperandoElLlamado,
}

impl EstatusCampania {
    pub fn as_str(&self) -> &'static str {
        match self {
            Self::Inscripcion => "Inscripcion",
            Self::CupoLleno => "Cupo lleno",
            Self::OnAir => "On air",
            Self::EsperandoElLlamado => "Esperando el llamado",
        }
    }
}

impl fmt::Display for EstatusCampania {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        f.write_str(self.as_str())
    }
}

fn default_activo() -> bool {
    true
}

/// Campana central gestionada por un DM con reglas, privacidad, monedas y advertencias.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct Campania {
    pub id: i64,
    pub dm_perfil_id: i64,
    pub expancion_id: i64,
    pub nombre: String,
    pub descripcion: String,
<<<<<<< HEAD
    /// Indica si la campana esta activa (se deshabilita si el DM deja de ser DM).
    #[serde(default = "default_activo")]
    pub activo: bool,
    /// Estatus automatico: "EN ESPERA" hasta que el DM inicia la partida ("INICIADA").
=======
    /// Estatus automatico: "Inscripcion" al crear, "Cupo lleno" al alcanzar cupo_maximo,
    /// "On air" al iniciar partida, "Esperando el llamado" al cerrar sesion.
>>>>>>> 6eed404be61ee51189796505754340a378ee6e5e
    pub estado: String,
    /// Numero de sesion actual de la campana (se incrementa +1 al cerrar sesion).
    pub sesion: i32,
    /// Dificultad de 0 (Principiantes) a 5 (Experto).
    pub dificultad: u8,
    pub reglamento: String,
    pub edicion: String,
    pub moneda_electro: bool,
    pub moneda_platino: bool,
    pub temas_sensibles: Vec<String>,
    pub tipo_campania: String,
    pub privacidad: String,
    pub usuarios_invitados: Vec<String>,
    pub horario: String,
    pub fecha_inicio_campania: Option<String>,
    pub fecha_inicio_inscripcion: Option<String>,
    pub fecha_fin_inscripcion: Option<String>,
    pub cupo_maximo: i32,
    pub nivel_minimo: i32,
    pub sistema_subida_nivel: String,
    pub material_permitido: Vec<String>,
    pub reglas_muerte_descanso: String,
    pub creada_en: String,
}

impl Campania {
    /// Estatus por defecto al crear una campana.
    pub fn estatus_por_defecto() -> String {
        EstatusCampania::Inscripcion.as_str().to_string()
    }

    /// Actualiza el estatus a "Cupo lleno" si se alcanza `cupo_maximo` antes de la fecha de inicio
    /// y sin haber realizado sesiones previas. Si el cupo vuelve a estar disponible, regresa a "Inscripcion".
    pub fn actualizar_estatus_por_cupo(&mut self, jugadores_inscritos: i32, fecha_actual: Option<&str>) {
        if self.sesion > 0 {
            return;
        }
        if let (Some(fecha_inicio), Some(ahora)) = (self.fecha_inicio_campania.as_deref(), fecha_actual) {
            if ahora > fecha_inicio {
                return;
            }
        }
        if self.cupo_maximo > 0
            && jugadores_inscritos >= self.cupo_maximo
            && self.estado == EstatusCampania::Inscripcion.as_str()
        {
            self.estado = EstatusCampania::CupoLleno.as_str().to_string();
        } else if jugadores_inscritos < self.cupo_maximo
            && self.estado == EstatusCampania::CupoLleno.as_str()
        {
            self.estado = EstatusCampania::Inscripcion.as_str().to_string();
        }
    }

    /// Cambia el estatus automaticamente a "On air" cuando el DM inicia la partida.
    pub fn iniciar_partida(&mut self) {
        self.estado = EstatusCampania::OnAir.as_str().to_string();
    }

    /// Al cerrar la sesion de juego (cuando el DM cierra o deja la sala), incrementa la sesion
    /// y cambia el estatus automaticamente a "Esperando el llamado".
    pub fn cerrar_sesion(&mut self) {
        self.sesion += 1;
        self.estado = EstatusCampania::EsperandoElLlamado.as_str().to_string();
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn campania_base() -> Campania {
        Campania {
            id: 1,
            dm_perfil_id: 1,
            expancion_id: 1,
            nombre: "Prueba".to_string(),
            descripcion: String::new(),
            estado: Campania::estatus_por_defecto(),
            sesion: 0,
            dificultad: 1,
            reglamento: "5e".to_string(),
            edicion: "2024".to_string(),
            moneda_electro: false,
            moneda_platino: true,
            temas_sensibles: vec![],
            tipo_campania: "Larga".to_string(),
            privacidad: "Publica".to_string(),
            usuarios_invitados: vec![],
            horario: "Viernes".to_string(),
            fecha_inicio_campania: Some("2026-12-20".to_string()),
            fecha_inicio_inscripcion: None,
            fecha_fin_inscripcion: None,
            cupo_maximo: 4,
            nivel_minimo: 1,
            sistema_subida_nivel: "Hitos".to_string(),
            material_permitido: vec![],
            reglas_muerte_descanso: String::new(),
            creada_en: "2026-12-08".to_string(),
        }
    }

    #[test]
    fn estatus_por_defecto_es_inscripcion() {
        let campania = campania_base();
        assert_eq!(campania.estado, "Inscripcion");
    }

    #[test]
    fn cupo_lleno_antes_de_inicio_y_sin_sesiones() {
        let mut campania = campania_base();
        campania.actualizar_estatus_por_cupo(4, Some("2026-12-10"));
        assert_eq!(campania.estado, "Cupo lleno");

        campania.actualizar_estatus_por_cupo(3, Some("2026-12-10"));
        assert_eq!(campania.estado, "Inscripcion");
    }

    #[test]
    fn no_cambia_a_cupo_lleno_si_paso_fecha_inicio_o_hay_sesion() {
        let mut campania = campania_base();
        campania.actualizar_estatus_por_cupo(4, Some("2026-12-25"));
        assert_eq!(campania.estado, "Inscripcion");

        campania.sesion = 1;
        campania.actualizar_estatus_por_cupo(4, Some("2026-12-10"));
        assert_eq!(campania.estado, "Inscripcion");
    }

    #[test]
    fn iniciar_y_cerrar_sesion_actualizan_estatus() {
        let mut campania = campania_base();
        campania.iniciar_partida();
        assert_eq!(campania.estado, "On air");

        campania.cerrar_sesion();
        assert_eq!(campania.estado, "Esperando el llamado");
        assert_eq!(campania.sesion, 1);
    }
}
