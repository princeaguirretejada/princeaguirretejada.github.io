# Sitio académico de Prince Aguirre Tejada

Sitio personal de investigación construido con [Eleventy](https://www.11ty.dev/) y publicado en GitHub Pages. GitHub lo reconstruye solo cada vez que guardas un cambio: no necesitas instalar nada en tu computadora.

## Idiomas

El sitio se publica en cuatro idiomas, en este orden de prioridad:

| Idioma | Dirección | Textos |
| --- | --- | --- |
| Inglés (versión principal) | `/` | `src/_data/textos/en.yml` |
| Español | `/es/` | `src/_data/textos/es.yml` |
| Portugués | `/pt/` | `src/_data/textos/pt.yml` |
| Italiano | `/it/` | `src/_data/textos/it.yml` |

Los cuatro archivos tienen la misma estructura. Si cambias un texto en uno, cambia el mismo bloque en los otros tres. Los escritos del blog y las fichas metodológicas se publican en español; en las demás versiones aparecen señalados como «En español».

## Qué se edita y dónde

| Contenido | Archivo |
| --- | --- |
| Nombre, perfiles académicos, correo, foto, CV | `src/_data/site.yml` |
| Textos de todas las páginas, agenda y trayectoria | `src/_data/textos/*.yml` |
| Publicaciones (con resúmenes en cada idioma) | `src/_data/publicaciones.yml` |
| Actividades (con campos `_en`, `_pt`, `_it`) | `src/_data/actividades.yml` |
| Escritos del blog | un archivo `.md` por texto en `src/escritos/` |
| Fichas metodológicas | `src/docencia/recursos/*.md` |
| Diseño | `src/assets/css/site.css` |
| Red neuro-social (imagen de marca) | `lib/red.js` |

Además genera, sin que tengas que hacer nada: etiquetas `hreflang` para que Google muestre a cada visitante su idioma, mapa del sitio multilingüe (`sitemap.xml`), `robots.txt`, canal RSS (`feed.xml`), datos estructurados (Person con tus variantes de nombre y perfiles, ScholarlyArticle, Thesis, Report, BlogPosting), tarjeta para LinkedIn y otras redes, y una página 404 en los cuatro idiomas.

## Publicar por primera vez (≈ 20 minutos)

1. **Crea el repositorio.** En GitHub, con tu cuenta `paguirre-neural`, pulsa **New repository**. Nómbralo exactamente `paguirre-neural.github.io`. Déjalo **Public** y créalo vacío. Tu web quedará en `https://paguirre-neural.github.io/`.
2. **Sube los archivos.** En el repositorio vacío, usa **uploading an existing file**. Arrastra todo el contenido de esta carpeta, excepto la carpeta `.github` (en muchos sistemas está oculta). Pulsa **Commit changes**.
3. **Crea el archivo de publicación.** Pulsa **Add file → Create new file**. Como nombre escribe exactamente `.github/workflows/publicar.yml`. Copia dentro el contenido del archivo del mismo nombre incluido en el paquete y pulsa **Commit changes**.
4. **Activa Pages.** Ve a **Settings → Pages**. En **Build and deployment → Source**, elige **GitHub Actions**.
5. **Espera la primera publicación.** En la pestaña **Actions** verás «Publicar sitio». Cuando aparezca un círculo verde, tu web estará en línea.

Si el círculo aparece en rojo, abre la ejecución y vuelve a lanzarla con **Re-run jobs**. Si sigue fallando, copia el mensaje de error y compártelo.

## Tareas frecuentes

### Publicar un escrito nuevo

1. Abre `src/escritos/` y entra en `plantilla-nuevo-escrito.md`.
2. Copia su contenido. Vuelve a la carpeta y pulsa **Add file → Create new file**.
3. Nombra el archivo con palabras clave separadas por guiones, por ejemplo `esquemas-de-posibilidad.md`. Ese nombre será su dirección web.
4. Pega el contenido, cambia título, descripción, fecha y categoría, escribe tu texto y borra la línea `borrador: true`.
5. Pulsa **Commit changes**. En unos dos minutos estará publicado.

Formato del texto: `## Subtítulo`, `**negrita**`, `*cursiva*`, `[texto del enlace](https://...)`, `> cita`.

### Añadir una actividad o una publicación

Abre `src/_data/actividades.yml` o `src/_data/publicaciones.yml`, pulsa el lápiz (**Edit**), copia un bloque existente, pégalo debajo y cambia los datos. Respeta los dos espacios de sangría. Las actividades con fecha futura aparecen como «Próximas» y pasan solas al archivo cuando llega la fecha.

Para las otras versiones, añade los campos traducidos con el sufijo del idioma: `titulo_en`, `titulo_pt`, `titulo_it`, `descripcion_en`, etc. Si falta una traducción, se muestra el texto en español.

### Añadir tu CV

Entra en `src/assets/documentos/`, sube tu CV en PDF y completa en `src/_data/site.yml` la línea `cv: /assets/documentos/cv-prince-aguirre-tejada.pdf`. Aparecerá un botón de descarga en «Sobre mí» en los cuatro idiomas.

### Cambiar la fotografía

El retrato está recortado sin fondo en `src/assets/img/prince-aguirre-tejada.webp`. Para cambiarlo, sube una nueva foto con fondo transparente (formato WebP o PNG) con el mismo nombre.

### Conectar Google Search Console

1. En [Google Search Console](https://search.google.com/search-console) añade una propiedad de tipo **Prefijo de URL** con tu dirección.
2. Elige el método **Etiqueta HTML** y copia solo el código que aparece en `content="..."`.
3. Pégalo en `google_verificacion` dentro de `src/_data/site.yml`, guarda, espera la publicación y pulsa **Verificar**.
4. En **Sitemaps**, envía `sitemap.xml`.

### Usar un dominio propio (fase 2)

Compra el dominio (por ejemplo `princeaguirre.com`). Crea el archivo `src/CNAME` con el dominio como única línea y configúralo en **Settings → Pages → Custom domain**. Sigue la guía oficial de GitHub para los registros DNS y activa **Enforce HTTPS**.

## Trabajar en tu computadora (opcional)

Con Node.js 20 o superior:

```text
npm install
npm start
```

Abre `http://localhost:8080`. Los escritos marcados como borrador se ven en local, pero no se publican.

## Estructura técnica

```text
.github/workflows/publicar.yml   Publicación automática en GitHub Pages
eleventy.config.js               Configuración (no necesitas tocarla)
lib/red.js                       Generador de la red neuro-social
src/_data/site.yml               Identidad y perfiles
src/_data/textos/                Textos en inglés, español, portugués e italiano
src/_data/publicaciones.yml      Producción académica
src/_data/actividades.yml        Agenda
src/paginas/                     Páginas generadas en los cuatro idiomas
src/_includes/                   Plantillas del diseño
src/escritos/                    Blog (en español)
src/docencia/recursos/           Fichas metodológicas (en español)
src/assets/                      Estilos, tipografías, imágenes, documentos
```

Tipografías Newsreader e Instrument Sans (licencia SIL Open Font License), alojadas en el propio sitio: no se envían datos de visitantes a servicios externos.
