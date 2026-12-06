pub mod esquema;
pub mod modelos;

use std::path::Path;

use rusqlite::{params, Connection, Result};

use crate::modulos::base_datos::esquema::ESQUEMA_INICIAL_SQL;
use crate::modulos::base_datos::modelos::{PerfilUsuario, Usuario};

/// Gestor de la base de datos SQLite3 alojada en el servidor del host.
pub struct BaseDatosHost {
    conexion: Connection,
}

impl BaseDatosHost {
    /// Abre o crea la base de datos SQLite3 en la ruta indicada e inicializa el esquema.
    pub fn abrir<P: AsRef<Path>>(ruta: P) -> Result<Self> {
        let conexion = Connection::open(ruta)?;
        let instancia = Self { conexion };
        instancia.inicializar_esquema()?;
        Ok(instancia)
    }

    /// Crea una base de datos SQLite3 en memoria, util para pruebas unitarias.
    pub fn en_memoria() -> Result<Self> {
        let conexion = Connection::open_in_memory()?;
        let instancia = Self { conexion };
        instancia.inicializar_esquema()?;
        Ok(instancia)
    }

    /// Ejecuta el esquema inicial asegurando claves foraneas activas.
    pub fn inicializar_esquema(&self) -> Result<()> {
        self.conexion.execute_batch(ESQUEMA_INICIAL_SQL)
    }

    /// Acceso de solo lectura a la conexion subyacente para consultas especializadas.
    pub fn conexion(&self) -> &Connection {
        &self.conexion
    }

    /// Crea un nuevo usuario local en el host.
    pub fn crear_usuario(
        &self,
        nombre_usuario: &str,
        email: &str,
        contrasena_hash: &str,
        rol: &str,
    ) -> Result<Usuario> {
        self.conexion.execute(
            "INSERT INTO usuarios (nombre_usuario, email, contrasena_hash, rol)
             VALUES (?1, ?2, ?3, ?4)",
            params![nombre_usuario, email, contrasena_hash, rol],
        )?;
        let id = self.conexion.last_insert_rowid();
        self.obtener_usuario_por_id(id)
    }

    /// Obtiene un usuario por su identificador.
    pub fn obtener_usuario_por_id(&self, id: i64) -> Result<Usuario> {
        self.conexion.query_row(
            "SELECT id, nombre_usuario, email, contrasena_hash, rol, activo, creado_en
             FROM usuarios WHERE id = ?1",
            params![id],
            |fila| {
                Ok(Usuario {
                    id: fila.get(0)?,
                    nombre_usuario: fila.get(1)?,
                    email: fila.get(2)?,
                    contrasena_hash: fila.get(3)?,
                    rol: fila.get(4)?,
                    activo: fila.get::<_, i32>(5)? != 0,
                    creado_en: fila.get(6)?,
                })
            },
        )
    }

    /// Crea un perfil (director_juego o jugador) vinculado a un usuario local.
    pub fn crear_perfil_usuario(
        &self,
        usuario_id: i64,
        rol: &str,
        alias_visible: &str,
        tema_interfaz: &str,
    ) -> Result<PerfilUsuario> {
        self.conexion.execute(
            "INSERT INTO perfiles_usuario (usuario_id, rol, alias_visible, tema_interfaz)
             VALUES (?1, ?2, ?3, ?4)",
            params![usuario_id, rol, alias_visible, tema_interfaz],
        )?;
        let id = self.conexion.last_insert_rowid();
        self.conexion.query_row(
            "SELECT id, usuario_id, rol, alias_visible, avatar_url, tema_interfaz
             FROM perfiles_usuario WHERE id = ?1",
            params![id],
            |fila| {
                Ok(PerfilUsuario {
                    id: fila.get(0)?,
                    usuario_id: fila.get(1)?,
                    rol: fila.get(2)?,
                    alias_visible: fila.get(3)?,
                    avatar_url: fila.get(4)?,
                    tema_interfaz: fila.get(5)?,
                })
            },
        )
    }
}

#[cfg(test)]
mod pruebas {
    use super::BaseDatosHost;

    #[test]
    fn inicializa_las_14_tablas_principales() {
        let bd = BaseDatosHost::en_memoria().expect("Debe crear la base de datos en memoria");
        let tablas_esperadas = [
            "usuarios",
            "perfiles_usuario",
            "expanciones_ddd",
            "razas_personaje",
            "clases_personaje",
            "tipos_criatura",
            "habilidades",
            "campanias",
            "mapas_campania",
            "objetos",
            "personajes_jugador",
            "hojas_de_jugador",
            "personajes_no_jugador",
            "inventario_jugador",
        ];

        for tabla in tablas_esperadas {
            let existe: i64 = bd
                .conexion()
                .query_row(
                    "SELECT COUNT(1) FROM sqlite_master WHERE type = 'table' AND name = ?1",
                    [tabla],
                    |fila| fila.get(0),
                )
                .expect("Debe consultar sqlite_master");
            assert_eq!(existe, 1, "Falta la tabla {tabla}");
        }
    }

    #[test]
    fn crea_usuario_y_perfil_local() {
        let bd = BaseDatosHost::en_memoria().expect("Debe crear la base de datos en memoria");
        let usuario = bd
            .crear_usuario(
                "GrimDarkman",
                "grimdarkman@ejemplo.local",
                "hash_argon2_de_prueba",
                "director_juego",
            )
            .expect("Debe crear el usuario");
        let perfil = bd
            .crear_perfil_usuario(usuario.id, "director_juego", "GrimDarkman", "taberna_gremio")
            .expect("Debe crear el perfil de usuario");

        assert_eq!(usuario.nombre_usuario, "GrimDarkman");
        assert_eq!(usuario.email, "grimdarkman@ejemplo.local");
        assert_eq!(usuario.rol, "director_juego");
        assert!(usuario.activo);
        assert_eq!(perfil.usuario_id, usuario.id);
        assert_eq!(perfil.rol, "director_juego");
    }
}
