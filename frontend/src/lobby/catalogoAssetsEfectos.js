const modulosFxs = import.meta.glob("/assets/FXs/*.{png,jpg,jpeg,webp}", {
  query: "?url",
  import: "default",
});

const modulosSonidos = import.meta.glob("/assets/sounds/**/*.{ogg,mp3,wav}", {
  query: "?url",
  import: "default",
});

const ETIQUETAS_GRUPO_SONIDO = {
  bgm: "Musica de fondo (BGM)",
  bgs: "Sonido ambiental (BGS)",
  me: "Eventos / Fanfarrias (ME)",
  se: "Efectos de sonido (SE)",
};

export const LISTA_FXS_PREDETERMINADOS = Object.entries(modulosFxs)
  .map(([ruta, cargarUrl]) => {
    const archivo = ruta.split("/").pop() || ruta;
    const nombre = archivo.replace(/\.[^.]+$/, "");
    return {
      ruta,
      archivo,
      nombre,
      cargarUrl,
    };
  })
  .sort((a, b) => a.nombre.localeCompare(b.nombre, "es", { numeric: true }));

export const LISTA_SONIDOS_PREDETERMINADOS = Object.entries(modulosSonidos)
  .map(([ruta, cargarUrl]) => {
    const partes = ruta.split("/");
    const archivo = partes.pop() || ruta;
    const grupo = partes[partes.length - 1] || "otros";
    const nombre = archivo.replace(/\.[^.]+$/, "");
    return {
      ruta,
      archivo,
      nombre,
      grupo,
      etiquetaGrupo: ETIQUETAS_GRUPO_SONIDO[grupo] || grupo.toUpperCase(),
      cargarUrl,
    };
  })
  .sort((a, b) => {
    const cmpGrupo = a.grupo.localeCompare(b.grupo);
    if (cmpGrupo !== 0) return cmpGrupo;
    return a.nombre.localeCompare(b.nombre, "es", { numeric: true });
  });

export const GRUPOS_SONIDOS_PREDETERMINADOS = Array.from(
  LISTA_SONIDOS_PREDETERMINADOS.reduce((mapa, item) => {
    if (!mapa.has(item.grupo)) {
      mapa.set(item.grupo, {
        grupo: item.grupo,
        etiqueta: item.etiquetaGrupo,
        items: [],
      });
    }
    mapa.get(item.grupo).items.push(item);
    return mapa;
  }, new Map()).values()
);
