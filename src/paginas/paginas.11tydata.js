// Todas las páginas de esta carpeta se generan una vez por idioma.
// El texto de cada página vive en src/_data/textos/{en,es,pt,it}.yml
export default {
  pagination: { data: "idiomas", size: 1, alias: "idioma", addAllPagesToCollections: true },
  layout: "layouts/pagina.njk",
  permalink: (data) => data.textos[data.idioma.code].rutas[data.clave],
  eleventyComputed: {
    title: (data) => data.textos[data.idioma.code][data.seccionTextos || data.clave].title,
    titular: (data) => data.textos[data.idioma.code][data.seccionTextos || data.clave].titular,
    entradilla: (data) => data.textos[data.idioma.code][data.seccionTextos || data.clave].entradilla,
    description: (data) => data.textos[data.idioma.code][data.seccionTextos || data.clave].descripcion,
  },
};
