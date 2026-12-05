// Interacciones del sitio: menú móvil, filtros de publicaciones, copiar referencias e imprimir.
(() => {
  const boton = document.querySelector('[data-menu]');
  const menu = document.getElementById('menu-principal');
  if (boton && menu) {
    const cerrar = () => { menu.classList.remove('abierto'); boton.setAttribute('aria-expanded', 'false'); };
    boton.addEventListener('click', () => {
      const abierto = boton.getAttribute('aria-expanded') === 'true';
      boton.setAttribute('aria-expanded', String(!abierto));
      menu.classList.toggle('abierto', !abierto);
    });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu.classList.contains('abierto')) { cerrar(); boton.focus(); } });
  }

  const normal = (s) => s.toLocaleLowerCase('es').normalize('NFD').replace(/[̀-ͯ]/g, '');
  document.querySelectorAll('[data-filtro]').forEach((grupo) => {
    const botones = [...grupo.querySelectorAll('[data-f]')];
    const items = [...grupo.querySelectorAll('[data-estado]')];
    const entrada = grupo.querySelector('[data-buscar]');
    const conteo = grupo.querySelector('[data-conteo]');
    const vacio = grupo.querySelector('[data-vacio]');
    let estado = 'todos';
    const refrescar = () => {
      const termino = normal(entrada ? entrada.value.trim() : '');
      let n = 0;
      items.forEach((it) => {
        const ver = (estado === 'todos' || it.dataset.estado === estado) && normal(it.textContent).includes(termino);
        it.hidden = !ver; if (ver) n++;
      });
      if (conteo) conteo.textContent = `${n} ${n === 1 ? (grupo.dataset.uno || 'item') : (grupo.dataset.varios || 'items')}`;
      if (vacio) vacio.hidden = n > 0;
    };
    botones.forEach((b) => b.addEventListener('click', () => {
      estado = b.dataset.f;
      botones.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      refrescar();
    }));
    if (entrada) entrada.addEventListener('input', refrescar);
    refrescar();
  });

  const copiar = async (texto, b) => {
    const aviso = b.nextElementSibling;
    try { await navigator.clipboard.writeText(texto); if (aviso) aviso.textContent = b.dataset.ok || '✓'; }
    catch { if (aviso) aviso.textContent = b.dataset.error || ''; }
  };
  document.querySelectorAll('[data-copiar]').forEach((b) => b.addEventListener('click', () => {
    copiar(document.getElementById(b.dataset.copiar).textContent.trim(), b);
  }));
  document.querySelectorAll('[data-copiar-url]').forEach((b) => b.addEventListener('click', () => {
    copiar(location.href.split('#')[0], b);
  }));
  document.querySelectorAll('[data-imprimir]').forEach((b) => b.addEventListener('click', () => window.print()));
})();
