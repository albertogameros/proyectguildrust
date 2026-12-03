# Arquitectura inicial

La aplicacion separa la interfaz de la validacion del perfil. React controla el flujo visual y envia el rol y el nombre a un comando Tauri. El nucleo Rust valida ambos datos antes de devolver un perfil temporal.

## Flujo de entrada

1. La persona elige Director de juego o Jugador.
2. Escribe un nombre de 2 a 24 caracteres.
3. Rust valida el nombre y crea el perfil solo en memoria.
4. La interfaz muestra el perfil listo para la sesion actual.

No se implementa registro ni persistencia en esta etapa.
