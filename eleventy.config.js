// Configuración del sitio. No necesitas editar este archivo para añadir contenido.
import { load as cargarYaml } from "js-yaml";
import { feedPlugin } from "@11ty/eleventy-plugin-rss";
import { HtmlBasePlugin } from "@11ty/eleventy";
import { redSocial, signo } from "./lib/red.js";

const SITE_URL = (process.env.SITE_URL || "http://localhost:8080").replace(/\/$/, "");
const PATH_PREFIX = process.env.PATH_PREFIX || "/";
const meses = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
const mesesLargos = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];

const aFecha = (v) => (v instanceof Date ? v : new Date(String(v).length === 10 ? `${v}T12:00:00Z` : v));

// Genera la figura de trayectorias (siempre la misma, a partir de una semilla).
function trayectorias(semilla = 7, total = 34) {
  let s = semilla >>> 0;
  const r = () => { s += 0x6d2b79f5; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const ox = 34, oy = 300, W = 640, H = 600;
  const destacadas = new Set([5, 17, 28]);
  let paths = "", dots = "";
  for (let i = 0; i < total; i++) {
    const t = i / (total - 1);
    const ey = 34 + t * (H - 68) + (r() - 0.5) * 14;
    const corta = !destacadas.has(i) && r() < 0.45;
    const ex = corta ? 170 + r() * 220 : 470 + r() * 150;
    const c1x = ox + 110 + r() * 60, c1y = oy + (ey - oy) * (0.05 + r() * 0.12);
    const c2x = ex - (120 + r() * 80), c2y = ey + (r() - 0.5) * 30;
    const d = `M${ox} ${oy}C${c1x.toFixed(1)} ${c1y.toFixed(1)} ${c2x.toFixed(1)} ${c2y.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`;
    const cls = destacadas.has(i) ? "t t-hi" : corta ? "t t-short" : "t";
    paths += `<path class="${cls}" style="--i:${i}" pathLength="1" d="${d}"/>`;
    dots += `<circle class="${destacadas.has(i) ? "d d-hi" : "d"}" style="--i:${i}" cx="${ex.toFixed(1)}" cy="${ey.toFixed(1)}" r="${destacadas.has(i) ? 4 : 2.4}"/>`;
  }
  return `<svg class="trayectorias" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="tray-t"><title id="tray-t">Trayectorias que parten de un mismo punto y alcanzan distancias desiguales</title>${paths}${dots}<circle class="o" cx="${ox}" cy="${oy}" r="6"/></svg>`;
}

export default function (eleventyConfig) {
  eleventyConfig.addDataExtension("yml,yaml", (contenido) => cargarYaml(contenido));
  eleventyConfig.ignores.add("src/assets/**");
  eleventyConfig.addPassthroughCopy({ "src/assets": "assets" });
  eleventyConfig.addPassthroughCopy({ "src/CNAME": "CNAME" });
  eleventyConfig.addPlugin(HtmlBasePlugin);

  // Borradores: un escrito con «borrador: true» se ve en la vista local, pero no se publica.
  eleventyConfig.addPreprocessor("borradores", "*", (data) => {
    if (data.borrador && process.env.ELEVENTY_RUN_MODE === "build") return false;
  });

  eleventyConfig.addCollection("escritos", (api) =>
    api.getFilteredByGlob("src/escritos/*.md").sort((a, b) => b.date - a.date));
  eleventyConfig.addCollection("recursos", (api) =>
    api.getFilteredByGlob("src/docencia/recursos/*.md").sort((a, b) => (a.data.orden || 0) - (b.data.orden || 0)));

  // Fechas según el idioma: pasa el objeto de textos (T) como segundo argumento.
  const M = (T, k) => (T && T[k]) || (k === "meses" ? meses : mesesLargos);
  eleventyConfig.addFilter("fecha", (v, T) => { const d = aFecha(v); return `${d.getUTCDate()} ${M(T, "meses")[d.getUTCMonth()]} ${d.getUTCFullYear()}`; });
  eleventyConfig.addFilter("fechaLarga", (v, T) => { const d = aFecha(v); const m = M(T, "meses_largos")[d.getUTCMonth()]; return T && T.meses[0] === "Jan" ? `${m} ${d.getUTCDate()}, ${d.getUTCFullYear()}` : `${d.getUTCDate()} ${T && T.meses[0] === "gen" ? "" : "de "}${m}${T && T.meses[0] === "gen" ? "" : " de"} ${d.getUTCFullYear()}`; });
  eleventyConfig.addFilter("mesAnio", (v, T) => { const d = aFecha(v); const m = M(T, "meses_largos")[d.getUTCMonth()]; return T && T.meses[0] === "Jan" ? `${m} ${d.getUTCFullYear()}` : T && T.meses[0] === "gen" ? `${m} ${d.getUTCFullYear()}` : `${m} de ${d.getUTCFullYear()}`; });
  // Campo traducido: usa campo_en / campo_it si existe; si no, el original.
  eleventyConfig.addFilter("loc", (obj, campo, lang) => (obj ? (lang && lang !== "es" && obj[`${campo}_${lang}`]) || obj[campo] : ""));
  // Enlace interno por clave de ruta ("publicaciones#ancla") o externo tal cual.
  eleventyConfig.addFilter("ruta", (destino = "", T) => {
    if (/^(https?:|mailto:)/.test(destino) || destino.startsWith("/")) return destino;
    const [clave, ancla] = destino.split("#");
    return (T.rutas[clave] || "/") + (ancla ? `#${ancla}` : "");
  });
  eleventyConfig.addFilter("diaMes", (v) => { const d = aFecha(v); return `${d.getUTCDate()} de ${mesesLargos[d.getUTCMonth()]}`; });
  eleventyConfig.addFilter("iso", (v) => aFecha(v).toISOString().slice(0, 10));
  eleventyConfig.addFilter("anio", (v) => aFecha(v).getUTCFullYear());
  eleventyConfig.addFilter("absoluta", (ruta = "/") => /^https?:/.test(ruta) ? ruta : SITE_URL + (ruta.startsWith("/") ? ruta : "/" + ruta));
  eleventyConfig.addFilter("limite", (arr = [], n) => arr.slice(0, n));
  eleventyConfig.addFilter("pluck", (arr = [], k) => arr.map((o) => o[k]));
  eleventyConfig.addFilter("compacto", (arr = []) => arr.filter(Boolean));
  eleventyConfig.addFilter("json", (v) => JSON.stringify(v));
  eleventyConfig.addFilter("minutos", (texto = "") => Math.max(1, Math.round(String(texto).replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length / 200)));
  eleventyConfig.addFilter("proximas", (lista = [], hoy) => lista.filter((a) => aFecha(a.fecha) >= aFecha(hoy)).sort((a, b) => aFecha(a.fecha) - aFecha(b.fecha)));
  eleventyConfig.addFilter("pasadas", (lista = [], hoy) => lista.filter((a) => aFecha(a.fecha) < aFecha(hoy)).sort((a, b) => aFecha(b.fecha) - aFecha(a.fecha)));
  // Resalta el nombre del autor en la lista de autores.
  eleventyConfig.addFilter("resaltarAutor", (autores = "") => autores.replace(/(Prince Luis Aguirre[- ]Tejada|Aguirre[- ]Tejada, P\.(?: L\.)?|Prince Aguirre[- ]Tejada)/g, "<strong>$1</strong>"));
  eleventyConfig.addFilter("porTipo", (lista = [], tipos = []) => lista.filter((p) => tipos.includes(p.tipo)));
  eleventyConfig.addShortcode("trayectorias", trayectorias);
  eleventyConfig.addShortcode("red", redSocial);
  eleventyConfig.addShortcode("signo", () => signo);
  eleventyConfig.addWatchTarget("./lib/");

  eleventyConfig.addPlugin(feedPlugin, {
    type: "atom",
    outputPath: "/feed.xml",
    collection: { name: "escritos", limit: 20 },
    metadata: {
      language: "es",
      title: "Escritos de Prince Aguirre Tejada",
      subtitle: "Notas de investigación, ensayos y apuntes de método sobre desigualdad, educación y movilidad humana.",
      base: SITE_URL + "/",
      author: { name: "Prince Luis Aguirre Tejada" },
    },
  });

  return {
    dir: { input: "src", includes: "_includes", data: "_data", output: "_site" },
    templateFormats: ["njk", "md", "html"],
    markdownTemplateEngine: "njk",
    htmlTemplateEngine: "njk",
    pathPrefix: PATH_PREFIX,
  };
}
