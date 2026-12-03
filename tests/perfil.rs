use guild::modulos::perfil::{Perfil, RolPerfil};

#[test]
fn permite_crear_perfil_para_cada_rol() {
    let director = Perfil::nuevo(RolPerfil::DirectorJuego, "Aster");
    let jugador = Perfil::nuevo(RolPerfil::Jugador, "Nima");

    assert!(director.is_ok());
    assert!(jugador.is_ok());
}
