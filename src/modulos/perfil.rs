use serde::Serialize;

const NOMBRE_MINIMO: usize = 2;
const NOMBRE_MAXIMO: usize = 24;

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize)]
#[serde(rename_all = "snake_case")]
pub enum RolPerfil {
    DirectorJuego,
    Jugador,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize)]
pub struct Perfil {
    pub rol: RolPerfil,
    pub nombre_usuario: String,
}

impl Perfil {
    pub fn nuevo(rol: RolPerfil, nombre_usuario: &str) -> Result<Self, String> {
        let nombre_limpio = nombre_usuario.trim();
        let cantidad_caracteres = nombre_limpio.chars().count();

        if !(NOMBRE_MINIMO..=NOMBRE_MAXIMO).contains(&cantidad_caracteres) {
            return Err(format!(
                "El nombre debe tener entre {NOMBRE_MINIMO} y {NOMBRE_MAXIMO} caracteres."
            ));
        }

        let nombre_valido = nombre_limpio
            .chars()
            .all(|caracter| caracter.is_alphanumeric() || matches!(caracter, ' ' | '_' | '-'));

        if !nombre_valido {
            return Err(
                "Usa letras, numeros, espacios, guiones o guiones bajos en el nombre.".to_string(),
            );
        }

        Ok(Self {
            rol,
            nombre_usuario: nombre_limpio.to_string(),
        })
    }
}

#[cfg(test)]
mod pruebas {
    use super::{Perfil, RolPerfil};

    #[test]
    fn crea_perfil_con_nombre_limpio() {
        let perfil = Perfil::nuevo(RolPerfil::Jugador, "  Lira  ").unwrap();

        assert_eq!(perfil.nombre_usuario, "Lira");
        assert_eq!(perfil.rol, RolPerfil::Jugador);
    }

    #[test]
    fn rechaza_nombre_fuera_del_limite() {
        assert!(Perfil::nuevo(RolPerfil::DirectorJuego, "A").is_err());
        assert!(
            Perfil::nuevo(RolPerfil::DirectorJuego, "NombreDemasiadoLargoParaElPerfil").is_err()
        );
    }

    #[test]
    fn rechaza_simbolos_no_permitidos() {
        assert!(Perfil::nuevo(RolPerfil::Jugador, "Lira!").is_err());
    }
}
