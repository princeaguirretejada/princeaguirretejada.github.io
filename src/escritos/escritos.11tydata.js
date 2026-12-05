// Valores por defecto para todos los escritos de esta carpeta.
// Los escritos se publican en español bajo /es/escritos/. Para un texto en otro idioma,
// añade en su cabecera «idiomaTexto: en» (o pt, it).
export default {
  layout: "layouts/escrito.njk",
  tipoOG: "article",
  categoria: "Nota",
  seccion: "escritos",
  permalink: (data) => `/es/escritos/${data.page.fileSlug}/`,
};
