// Red neuro-social: comunidades densas (personas y grupos) unidas por puentes (vínculos débiles),
// dibujadas con trazos orgánicos de tipo dendrítico. Siempre igual a partir de la misma semilla.

function generador(semilla) {
  let s = semilla >>> 0;
  return () => { s += 0x6d2b79f5; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

const VARIANTES = {
  // Portada: rodea el retrato (cabeza y hombros ocupan el centro inferior).
  heroe: {
    W: 720, H: 800, origen: [360, 90],
    grupos: [
      { c: [150, 175], r: 95, n: 30 }, { c: [365, 92], r: 105, n: 34 }, { c: [585, 180], r: 92, n: 28 },
      { c: [70, 440], r: 70, n: 16 }, { c: [660, 450], r: 66, n: 15 }, { c: [95, 690], r: 55, n: 10 }, { c: [685, 700], r: 50, n: 9 },
    ],
    puentes: [[0, 1], [1, 2], [0, 3], [2, 4]],
    fibras: [[0, 1, 3], [1, 2, 3], [0, 3, 2], [2, 4, 2], [3, 5, 2], [4, 6, 2], [0, 2, 2]],
    sueltos: 18,
  },
  // Lámina libre (sin retrato), para páginas interiores.
  lamina: {
    W: 720, H: 520, origen: [360, 260],
    grupos: [
      { c: [150, 170], r: 95, n: 28 }, { c: [385, 260], r: 110, n: 34 }, { c: [600, 150], r: 85, n: 24 },
      { c: [200, 420], r: 70, n: 15 }, { c: [590, 410], r: 75, n: 17 },
    ],
    puentes: [[0, 1], [1, 2], [1, 4]],
    fibras: [[0, 1, 3], [1, 2, 3], [1, 3, 2], [1, 4, 2], [0, 3, 2], [2, 4, 2]],
    sueltos: 14,
  },
};

export function redSocial(semilla = 5, variante = "heroe", titulo = "") {
  const v = VARIANTES[variante] || VARIANTES.heroe;
  const r = generador(semilla);
  const gauss = () => { let u = 0, w = 0; while (!u) u = r(); while (!w) w = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * w); };
  const nodos = [];
  const lejos = (x, y, min) => nodos.every((n) => Math.hypot(n.x - x, n.y - y) >= min);

  v.grupos.forEach((g, gi) => {
    let intentos = 0, k = 0;
    while (k < g.n && intentos++ < 400) {
      const x = g.c[0] + gauss() * g.r * 0.62, y = g.c[1] + gauss() * g.r * 0.55;
      if (x < 8 || x > v.W - 8 || y < 8 || y > v.H - 8 || !lejos(x, y, 12)) continue;
      nodos.push({ x, y, g: gi, rad: 1.3 + r() * r() * 3.4, hub: false });
      k++;
    }
  });
  // Un nodo central (el más cercano al centro) por comunidad.
  v.grupos.forEach((g, gi) => {
    const miembros = nodos.filter((n) => n.g === gi);
    const hub = miembros.reduce((a, b) => (Math.hypot(a.x - g.c[0], a.y - g.c[1]) < Math.hypot(b.x - g.c[0], b.y - g.c[1]) ? a : b));
    hub.hub = true; hub.rad = 4.6;
  });
  for (let i = 0; i < v.sueltos; i++) {
    const x = 20 + r() * (v.W - 40), y = 20 + r() * (v.H - 40);
    if (lejos(x, y, 40)) nodos.push({ x, y, g: -1, rad: 1.4 + r() * 1.2, hub: false });
  }

  const aristas = [], clave = new Set();
  const unir = (a, b, tipo) => { const k = a < b ? `${a}-${b}` : `${b}-${a}`; if (!clave.has(k)) { clave.add(k); aristas.push({ a, b, tipo }); } };
  nodos.forEach((n, i) => {
    const cand = nodos.map((m, j) => ({ j, d: Math.hypot(m.x - n.x, m.y - n.y) }))
      .filter((o) => o.j !== i && (n.g === -1 || nodos[o.j].g === n.g)).sort((a, b) => a.d - b.d);
    const k = n.g === -1 ? 1 : 2 + Math.floor(r() * 2.4);
    cand.slice(0, k).forEach((o) => unir(i, o.j, n.g === -1 ? "tenue" : "interna"));
  });
  v.puentes.forEach(([ga, gb]) => {
    const i = nodos.findIndex((n) => n.g === ga && n.hub), j = nodos.findIndex((n) => n.g === gb && n.hub);
    if (i >= 0 && j >= 0) { unir(i, j, "puente"); nodos[i].puente = nodos[j].puente = true; }
  });
  (v.fibras || []).forEach(([ga, gb, cuantas]) => {
    const A = nodos.map((n, i) => i).filter((i) => nodos[i].g === ga), B = nodos.map((n, i) => i).filter((i) => nodos[i].g === gb);
    for (let k = 0; k < cuantas; k++) unir(A[Math.floor(r() * A.length)], B[Math.floor(r() * B.length)], "fibra");
  });
  const [ox, oy] = v.origen;
  const orden = (x, y) => Math.round(Math.hypot(x - ox, y - oy) / 9);
  const curva = (a, b, f) => {
    const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, dx = b.x - a.x, dy = b.y - a.y;
    const cx = mx - dy * f, cy = my + dx * f;
    return `M${a.x.toFixed(1)} ${a.y.toFixed(1)}Q${cx.toFixed(1)} ${cy.toFixed(1)} ${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
  };

  let capaAristas = "", capaPuentes = "", capaPulsos = "", capaDendritas = "", capaNodos = "";
  aristas.forEach((e) => {
    const a = nodos[e.a], b = nodos[e.b];
    const d = curva(a, b, e.tipo === "puente" ? (r() < 0.5 ? -1 : 1) * (0.12 + r() * 0.1) : (r() - 0.5) * 0.5);
    const i = orden((a.x + b.x) / 2, (a.y + b.y) / 2);
    if (e.tipo === "puente") {
      capaPuentes += `<path class="rp" pathLength="1" style="--i:${i}" d="${d}"/>`;
      capaPulsos += `<path class="rpulso" pathLength="1" style="--i:${i};--p:${(r() * 4).toFixed(2)}s" d="${d}"/>`;
    } else {
      if (e.tipo === "fibra") {
        const d2 = curva(a, b, (r() < 0.5 ? -1 : 1) * (0.18 + r() * 0.22));
        capaAristas += `<path class="re re-f" pathLength="1" style="--i:${i}" d="${d2}"/>`;
        return;
      }
      const w = e.tipo === "tenue" ? 0.6 : (0.55 + r() * r() * 1.4).toFixed(2);
      capaAristas += `<path class="${e.tipo === "tenue" ? "re re-t" : "re"}" pathLength="1" style="--i:${i};stroke-width:${w}" d="${d}"/>`;
    }
  });
  nodos.forEach((n) => {
    if (n.g !== -1 && r() < 0.42) {
      const ramas = 1 + Math.floor(r() * 2.2);
      for (let k = 0; k < ramas; k++) {
        const ang = r() * Math.PI * 2, len = 9 + r() * 16;
        const ex = n.x + Math.cos(ang) * len, ey = n.y + Math.sin(ang) * len;
        const cx = n.x + Math.cos(ang + 0.6) * len * 0.55, cy = n.y + Math.sin(ang + 0.6) * len * 0.55;
        capaDendritas += `<path class="rd" pathLength="1" style="--i:${orden(n.x, n.y) + 6}" d="M${n.x.toFixed(1)} ${n.y.toFixed(1)}Q${cx.toFixed(1)} ${cy.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}"/>`;
      }
    }
    const cls = n.puente ? "rn rn-p" : n.g === -1 ? "rn rn-t" : "rn";
    const i = orden(n.x, n.y) + 4;
    if (n.hub) capaNodos += `<circle class="${n.puente ? "rh rh-p" : "rh"}" style="--i:${i}" cx="${n.x.toFixed(1)}" cy="${n.y.toFixed(1)}" r="9"/>`;
    capaNodos += `<circle class="${cls}" style="--i:${i}" cx="${n.x.toFixed(1)}" cy="${n.y.toFixed(1)}" r="${n.rad.toFixed(1)}"/>`;
  });

  const id = `red-${variante}-${semilla}`;
  const tejido = v.grupos.map((g) => `<ellipse class="rt" cx="${g.c[0]}" cy="${g.c[1]}" rx="${(g.r * 1.25).toFixed(0)}" ry="${(g.r * 1.1).toFixed(0)}" fill="url(#${id}-t)"/>`).join("");
  const t = titulo || "Red de comunidades unidas por vínculos que las conectan, dibujada como una red neuronal";
  return `<svg class="red red-${variante}" viewBox="0 0 ${v.W} ${v.H}" role="img" aria-labelledby="${id}"><title id="${id}">${t}</title>`
    + `<defs><radialGradient id="${id}-t"><stop offset="0" stop-color="#e4e8e3" stop-opacity=".95"/><stop offset=".6" stop-color="#eceeea" stop-opacity=".55"/><stop offset="1" stop-color="#eceeea" stop-opacity="0"/></radialGradient></defs>`
    + `<g class="capa-tejido">${tejido}</g><g class="capa-dendritas">${capaDendritas}</g><g class="capa-aristas">${capaAristas}</g><g class="capa-puentes">${capaPuentes}</g><g class="capa-pulsos">${capaPulsos}</g><g class="capa-nodos">${capaNodos}</g></svg>`;
}

// Signo pequeño para la marca y el favicon.
export const signo = `<svg class="marca-signo" viewBox="0 0 40 40" aria-hidden="true"><path d="M9 13Q13 22 11 29"/><path d="M9 13Q17 10 20 16"/><path d="M11 29Q16 23 20 16"/><path class="hi" d="M20 16Q27 12 32 24"/><circle cx="9" cy="13" r="3"/><circle cx="11" cy="29" r="2.6"/><circle cx="20" cy="16" r="3.4"/><circle class="hi" cx="32" cy="24" r="3.6"/></svg>`;
