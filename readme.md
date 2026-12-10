<em> Proyect Guild: D&D campaing mannager </em>

![Badge en Desarollo](https://img.shields.io/badge/STATUS-EN%20DESARROLLO-yellow)   

##Descripcion general del proyecto
El proyecto Guild es una aplicación web diseñada para ayudar a los jugadores y maestros de Dungeons & Dragons a gestionar sus campañas de manera más eficiente. La aplicación permite a los usuarios crear y administrar personajes, completamente personalizable para poder adaptarse a las necesidades de cada partida. Con enfoque a la experiencia de usuario para llevar las campañas en manera virtual, fisica o híbrida (online y presencial) permitiendo una mejor interacción entre los jugadores y los maestros.

DM's: El enfoque es que los Dungeon Masters puedan personalizar la experiencia a campañas usando herramientas de creación de personajes no jugables o NPCs, mapas, y eventos dentro de la campaña. Además, podrán llevar un registro de la historia y el progreso de los jugadores, recreando la experiencia de ser un director de juego en un entorno digital. Ademas de poder crear y administrar campañas, los DM's podrán generar encuentros, gestionar la economía del juego, y mantener un registro de los logros y decisiones de los jugadores, Los objetos y recursos de la campaña estarán disponibles para todos los jugadores, permitiendo una experiencia más inmersiva y colaborativa.

Jugadores: Los jugadores podrán crear y personalizar sus personajes, gestionar su inventario, habilidades y estadísticas, y participar en las campañas creadas por los DM's. La aplicación permitirá a los jugadores interactuar con otros miembros del grupo, compartir información y colaborar en la toma de decisiones durante la partida. Además, podrán llevar un registro de sus progresos, logros y decisiones dentro de la campaña, fomentando una experiencia más rica y envolvente. 

El concepto es crear una plataforma que sirva como un espacio centralizado para la gestión de campañas de Dungeons & Dragons, facilitando la comunicación y colaboración entre los jugadores y los DM's, permitir de una manera visual el entender conceptos complejos del juego desde la creación de personaje, asignación de roles y como estos influyen en las estadisticas. 

Lenguajes y herramientas utilizadas:
- RUST: Lenguaje de programación principal para el desarrollo del backend y la lógica de la aplicación.
- React: Biblioteca de JavaScript para construir la interfaz de usuario y la experiencia del usuario en el frontend.
- SQLite: Sistema de gestión de bases de datos relacional para almacenar la información de manera local, no se busca un sistema de base de datos en la nube para mantener la privacidad y seguridad de los datos de los usuarios. Cada DM es responsable de su propia base de datos y puede exportarla o importarla según sus necesidades.
-  SCSS: Lenguaje de hojas de estilo para diseñar y personalizar la apariencia de la aplicación, permitiendo una experiencia visual atractiva y coherente con el tema de Dungeons & Dragons.
- 

Objetivo: Proyecto GUILD tiene como objetivo principal el ofrecer una plataforma optimizada y facil de usar, Con una interfaz de juego llena de experiencias enriquecedoras y  efectos visuales que planteen una experiencia inmersiva, con un enfoque narrativo tomado de novelas visuales para mostrar npcs en la historia, control de eventos del mundo como tiempos, climas, atmosfera, estado de animo de NPCs.

## Base de escritorio

Esta base incorpora una ventana local para elegir Director de juego o Jugador y definir un nombre de perfil sin registro. El perfil existe solo en memoria durante la sesion y no escribe datos personales en disco.

La interfaz usa React y SCSS; el inicio de escritorio y la validacion del perfil usan Rust y Tauri. La logica Rust se organiza en modulos independientes y cuenta con pruebas unitarias y de integracion.

### Requisitos y desarrollo

- Rust y Cargo mediante rustup.
- Node.js y npm.
- Dependencias nativas de Tauri 2 para Linux, segun la guia oficial de Tauri.

Instala las dependencias de interfaz con `npm install`. Para desarrollo web en Bazzite, abre la consola administrativa de MariaDB/MySQL con `sudo mariadb` y ejecuta una vez:

```sql
CREATE DATABASE ProyectoGUILD CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'guild_app'@'localhost' IDENTIFIED BY 'elige_una_clave_larga';
CREATE USER 'guild_app'@'127.0.0.1' IDENTIFIED BY 'elige_una_clave_larga';
GRANT ALL PRIVILEGES ON ProyectoGUILD.* TO 'guild_app'@'localhost';
GRANT ALL PRIVILEGES ON ProyectoGUILD.* TO 'guild_app'@'127.0.0.1';
```

Despues copia la plantilla y configura en `.env` el usuario y clave que acabas de crear:

```sh
cp .env.example .env
```

Usa una clave alfanumerica para evitar tener que codificar caracteres especiales en la URL. `npm run dev` lee `.env`, inicia la API HTTP Rust en `127.0.0.1:1421` y luego Vite en `127.0.0.1:1420`. Vite reenvia `/api` al servidor Rust; la interfaz usa MySQL mientras la API responde y guarda cambios localmente cuando no puede conectarse. La app crea sus tablas dentro de `ProyectoGUILD` al conectarse. Personajes, campanias, mapas, NPCs, objetos y efectos de sonido tienen tablas separadas: cada campo raiz se guarda en su propia columna escalar y los arreglos u objetos anidados se guardan compactos en columnas JSON. Las columnas de cada modelo se crean al guardar sus campos. Los registros anteriores de `datos_json` y `entidades_guild` se migran a las columnas antes de retirar el JSON monolitico de las tablas dedicadas. No usa la cuenta `root`.

Para escritorio ejecuta `npm run tauri -- dev --features desktop`. Para generar la interfaz ejecuta `npm run build`. El servidor HTTP escucha solo en localhost y sirve el API de desarrollo; aun no esta configurado para acceso LAN ni WAN.

### Archivos de imagen

Las imagenes se guardan en `assets/imagenes/` dentro del proyecto. MariaDB/MySQL conserva solo rutas relativas, por ejemplo `assets/imagenes/<nombre>.<extension>`. Antes de guardar cualquier modelo, Rust extrae del JSON las imagenes incrustadas y las escribe como archivos; tambien migra Base64 de registros antiguos al iniciar la primera conexion y al consultar registros. La base de datos no debe guardar archivos de imagen en Base64.

La aplicacion no respalda ni sincroniza `assets/imagenes/`. Cada usuario es responsable de conservar esa carpeta junto con sus respaldos de la base de datos. Si un archivo se pierde, el registro mantiene la ruta, pero la imagen no podra mostrarse.

### Estructura inicial

- `src/modulos/`: logica Rust independiente por modulo.
- `src-tauri/`: comandos de escritorio.
- `frontend/src/`: interfaz React y estilos SCSS.
- `tests/`: pruebas de integracion Rust.
- `docs/`: documentacion del proyecto.
- `assets/`: recursos locales de la aplicacion.
- `config/`: configuracion local complementaria; Tauri se configura en `tauri.conf.json`.
- `build/`: destino previsto para artefactos generados.

### Licencias de dependencias

React, Vite, Sass y Tauri se distribuyen bajo licencias MIT o Apache-2.0 en sus componentes principales. El arbol transitivo puede contener licencias adicionales; revisalo antes de distribuir paquetes. Aun no se ha instalado ninguna dependencia.

## Reglas InGame

- **Gestion de partidas:** El modulo InGame representa el espacio central para dirigir y jugar las sesiones de campana.
- **Sincronizacion en tiempo real:** Todo lo que se realice dentro de una sesion InGame estara sincronizado en tiempo real entre el DM y todos los jugadores conectados.
- **Herramientas narrativas para el DM:** El objetivo principal es brindarle al DM herramientas narrativas flexibles para contar y dirigir su historia a su manera (mapas, escenas, NPCs, efectos, dados y control de mesa).
- **Chat de voz integrado:** Dentro de InGame existira un chat de voz que permitira a los usuarios comunicarse entre si durante la partida.
- **Efectos de voz para el DM (futuro):** La arquitectura del chat de voz contemplara la integracion futura de un panel de efectos de voz exclusivo para el DM.

## Pendientes (Arquitectura de servidor privado del DM)

- [ ] **Servidor HTTP y WebSocket embebido en Rust:** levantar un mini servicio en `0.0.0.0:<puerto>` al iniciar el alojamiento desde la app del DM para servir la interfaz compilada (`dist/`) y los recursos de campana (`assets/`) a navegadores web, junto con un canal WebSocket para sincronizar en tiempo real tiradas de dados, mapas, fichas, dialogos de NPCs y eventos de sesion.
- [ ] **Persistencia autocontenida en el host (SQLite vs. MySQL):** conectar `BaseDatosHost` (SQLite3 en `src/modulos/base_datos/`) con el flujo principal de la aplicacion para que cada DM aloje sus campanas de forma local sin depender obligatoriamente de un servidor MySQL o SMTP externo (o definir MySQL unicamente como servicio central opcional para cuentas).
- [ ] **Desacoplar el frontend de `invoke()` y `localStorage`:** reemplazar la persistencia local aislada (`localStorage` / `sessionStorage`) y las llamadas exclusivas de Tauri por peticiones HTTP y WebSocket contra el servidor del DM, de modo que la app de escritorio y los navegadores externos compartan exactamente el mismo estado y los enlaces de invitacion resuelvan la direccion real del anfitrion.
- [ ] **Conectividad LAN y acceso remoto WAN:** detectar y mostrar la IP local del DM junto con un codigo QR (`qrcode`) para conexiones en red local (LAN), e integrar o documentar la estrategia de acceso remoto (WAN) mediante VPN mesh (Tailscale/ZeroTier), redireccion de puertos (Port Forwarding / DDNS) o tunel inverso / relay.
