(() => {
  'use strict';

  const STORAGE_THEME = 'ao_noticias_tema';
  const STORAGE_SAVED = 'ao_noticias_guardadas';

  const state = {
    data: null,
    categoria: 'Todas',
    busqueda: '',
    soloGuardadas: false,
    guardadas: new Set(JSON.parse(localStorage.getItem(STORAGE_SAVED) || '[]')),
    tickerIndex: 0,
    tickerTimer: null,
    articuloActivoId: null
  };

  const els = {
    fechaActual: document.getElementById('fecha-actual'),
    edicionSitio: document.getElementById('edicion-sitio'),
    lemaSitio: document.getElementById('lema-sitio'),
    footerLema: document.getElementById('footer-lema'),
    anioActual: document.getElementById('anio-actual'),
    enlaceCorreo: document.getElementById('enlace-correo'),
    listaCategorias: document.getElementById('lista-categorias'),
    navCategorias: document.getElementById('nav-categorias'),
    btnMenuMovil: document.getElementById('btn-menu-movil'),
    buscador: document.getElementById('buscador'),
    btnLimpiarBusqueda: document.getElementById('btn-limpiar-busqueda'),
    tickerTexto: document.getElementById('ticker-texto'),
    tickerPrev: document.getElementById('ticker-prev'),
    tickerNext: document.getElementById('ticker-next'),
    gridAccesos: document.getElementById('grid-accesos'),
    seccionPortada: document.getElementById('seccion-portada'),
    heroDestacada: document.getElementById('hero-destacada'),
    listaMasLeidas: document.getElementById('lista-mas-leidas'),
    tituloSeccion: document.getElementById('titulo-seccion'),
    contadorResultados: document.getElementById('contador-resultados'),
    btnResetFiltros: document.getElementById('btn-reset-filtros'),
    btnVaciarFiltros: document.getElementById('btn-vaciar-filtros'),
    gridNoticias: document.getElementById('grid-noticias'),
    estadoVacio: document.getElementById('estado-vacio'),
    btnGuardadasTop: document.getElementById('btn-guardadas-top'),
    contadorGuardadas: document.getElementById('contador-guardadas'),
    btnTema: document.getElementById('btn-tema'),
    textoTema: document.getElementById('texto-tema'),
    logoInicio: document.getElementById('logo-inicio'),
    modal: document.getElementById('modal-articulo'),
    modalCategoria: document.getElementById('modal-categoria'),
    modalCover: document.getElementById('modal-cover'),
    modalTitulo: document.getElementById('modal-titulo'),
    modalBajada: document.getElementById('modal-bajada'),
    modalMeta: document.getElementById('modal-meta'),
    modalContenido: document.getElementById('modal-contenido'),
    modalEtiquetas: document.getElementById('modal-etiquetas'),
    modalGuardar: document.getElementById('modal-guardar'),
    modalGuardarTexto: document.getElementById('modal-guardar-texto'),
    modalCompartir: document.getElementById('modal-compartir'),
    modalCerrar: document.getElementById('modal-cerrar'),
    toast: document.getElementById('toast')
  };

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatearFecha(isoDate) {
    if (!isoDate) return '';
    const [y, m, d] = isoDate.split('-').map(Number);
    const fecha = new Date(y, (m || 1) - 1, d || 1);
    return new Intl.DateTimeFormat('es-AR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    }).format(fecha);
  }

  function actualizarFechaCabecera() {
    const hoy = new Date();
    els.fechaActual.textContent = new Intl.DateTimeFormat('es-AR', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    }).format(hoy);
    els.anioActual.textContent = String(hoy.getFullYear());
  }

  function mostrarToast(mensaje) {
    els.toast.textContent = mensaje;
    els.toast.hidden = false;
    clearTimeout(mostrarToast._timer);
    mostrarToast._timer = setTimeout(() => {
      els.toast.hidden = true;
    }, 2600);
  }

  /* Tema claro / oscuro */
  function aplicarTema(tema) {
    document.documentElement.setAttribute('data-theme', tema);
    localStorage.setItem(STORAGE_THEME, tema);
    els.textoTema.textContent = tema === 'dark' ? 'Modo claro' : 'Modo oscuro';
  }

  function inicializarTema() {
    const guardado = localStorage.getItem(STORAGE_THEME);
    if (guardado === 'dark' || guardado === 'light') {
      aplicarTema(guardado);
    } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      aplicarTema('dark');
    } else {
      aplicarTema('light');
    }
  }

  /* Guardadas */
  function persistirGuardadas() {
    localStorage.setItem(STORAGE_SAVED, JSON.stringify([...state.guardadas]));
    els.contadorGuardadas.textContent = String(state.guardadas.size);
  }

  function alternarGuardada(id) {
    if (state.guardadas.has(id)) {
      state.guardadas.delete(id);
      mostrarToast('Artículo quitado de Guardadas');
    } else {
      state.guardadas.add(id);
      mostrarToast('Artículo guardado para leer después');
    }
    persistirGuardadas();
    renderTodo();
    if (state.articuloActivoId === id) {
      actualizarBotonGuardarModal(id);
    }
  }

  function iconoAcceso(nombre) {
    const icons = {
      bolt: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>',
      map: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>',
      chart: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>',
      bookmark: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>',
      link: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>'
    };
    return icons[nombre] || icons.link;
  }

  function coverStyleAttr(noticia) {
    if (noticia.imagen) {
      return `style="background-image:url('${escapeHtml(noticia.imagen)}')"`;
    }
    return '';
  }

  function coverClass(noticia) {
    return `visual-cover theme-${escapeHtml(noticia.temaVisual || 'editorial-navy')}`;
  }

  function bookmarkSvg(isSaved) {
    return `<svg width="15" height="15" viewBox="0 0 24 24" fill="${isSaved ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>`;
  }

  /* Ticker */
  function renderTicker() {
    const items = state.data.ultimoMomento || [];
    if (!items.length) return;
    els.tickerTexto.textContent = items[state.tickerIndex % items.length];
  }

  function avanzarTicker(delta = 1) {
    const items = state.data.ultimoMomento || [];
    if (!items.length) return;
    state.tickerIndex = (state.tickerIndex + delta + items.length) % items.length;
    renderTicker();
  }

  function iniciarTicker() {
    clearInterval(state.tickerTimer);
    state.tickerTimer = setInterval(() => avanzarTicker(1), 6000);
  }

  /* Categorías */
  function renderCategorias() {
    const categoriasSet = new Set(['Todas']);
    state.data.noticias.forEach((n) => categoriasSet.add(n.categoria));
    const categorias = [...categoriasSet];

    els.listaCategorias.innerHTML = categorias
      .map((cat) => {
        const active = !state.soloGuardadas && state.categoria === cat;
        return `<button class="cat-pill ${active ? 'active' : ''}" type="button" data-cat="${escapeHtml(cat)}">${escapeHtml(cat)}</button>`;
      })
      .join('');
  }

  /* Accesos rápidos */
  function renderAccesosRapidos() {
    const accesos = state.data.accesosRapidos || [];
    els.gridAccesos.innerHTML = accesos
      .map((item, idx) => {
        if (item.accion === 'url' && item.valor) {
          return `
            <a class="quick-card" href="${escapeHtml(item.valor)}" target="_blank" rel="noopener noreferrer">
              <span class="quick-icon" aria-hidden="true">${iconoAcceso(item.icono)}</span>
              <span>
                <span class="quick-title">${escapeHtml(item.titulo)}</span>
                <span class="quick-desc">${escapeHtml(item.descripcion)}</span>
              </span>
            </a>`;
        }
        return `
          <button class="quick-card" type="button" data-quick-idx="${idx}">
            <span class="quick-icon" aria-hidden="true">${iconoAcceso(item.icono)}</span>
            <span>
              <span class="quick-title">${escapeHtml(item.titulo)}</span>
              <span class="quick-desc">${escapeHtml(item.descripcion)}</span>
            </span>
          </button>`;
      })
      .join('');
  }

  /* Portada y Más leídas */
  function renderPortada() {
    const filtrando = state.soloGuardadas || state.categoria !== 'Todas' || state.busqueda.trim() !== '';
    els.seccionPortada.hidden = filtrando;
    if (filtrando) return;

    const destacada = state.data.noticias.find((n) => n.destacada) || state.data.noticias[0];
    if (destacada) {
      const saved = state.guardadas.has(destacada.id);
      els.heroDestacada.innerHTML = `
        <article class="hero-card" data-open-id="${escapeHtml(destacada.id)}" tabindex="0" role="button" aria-label="Leer noticia destacada: ${escapeHtml(destacada.titulo)}">
          <div class="hero-cover ${coverClass(destacada)}" ${coverStyleAttr(destacada)}>
            <span class="cat-badge">${escapeHtml(destacada.categoria)}</span>
            <button class="bookmark-chip ${saved ? 'saved' : ''}" type="button" data-bookmark-id="${escapeHtml(destacada.id)}" aria-label="${saved ? 'Quitar de guardadas' : 'Guardar noticia'}" style="margin-left:auto">
              ${bookmarkSvg(saved)}
            </button>
          </div>
          <div class="hero-body">
            <h1 class="hero-title">${escapeHtml(destacada.titulo)}</h1>
            <p class="hero-lead">${escapeHtml(destacada.bajada)}</p>
            <div class="card-footer">
              <span>${escapeHtml(destacada.autor)} • ${formatearFecha(destacada.fecha)}</span>
              <span>Lectura: ${escapeHtml(destacada.lectura)}</span>
            </div>
          </div>
        </article>`;
    }

    const masLeidas = state.data.noticias.filter((n) => n.masLeida).slice(0, 5);
    els.listaMasLeidas.innerHTML = masLeidas
      .map(
        (n, i) => `
          <li class="trending-item">
            <button class="trending-btn" type="button" data-open-id="${escapeHtml(n.id)}">
              <span class="trending-num">${i + 1}</span>
              <span>
                <span class="trending-title">${escapeHtml(n.titulo)}</span>
                <span class="trending-meta">${escapeHtml(n.categoria)} • ${escapeHtml(n.lectura)}</span>
              </span>
            </button>
          </li>`
      )
      .join('');
  }

  /* Listado principal */
  function obtenerNoticiasFiltradas() {
    const q = state.busqueda.trim().toLowerCase();
    return state.data.noticias.filter((n) => {
      if (state.soloGuardadas && !state.guardadas.has(n.id)) return false;
      if (!state.soloGuardadas && state.categoria !== 'Todas' && n.categoria !== state.categoria) return false;
      if (q) {
        const haystack = [
          n.titulo,
          n.bajada,
          n.categoria,
          n.autor,
          ...(n.etiquetas || []),
          ...(n.contenido || [])
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }

  function renderListado() {
    const filtrando = state.soloGuardadas || state.categoria !== 'Todas' || state.busqueda.trim() !== '';
    let lista = obtenerNoticiasFiltradas();

    if (!filtrando && state.data.noticias.length > 1) {
      const destacada = state.data.noticias.find((n) => n.destacada) || state.data.noticias[0];
      lista = lista.filter((n) => n.id !== destacada.id);
    }

    if (state.soloGuardadas) {
      els.tituloSeccion.textContent = 'Noticias guardadas';
    } else if (state.busqueda.trim()) {
      els.tituloSeccion.textContent = `Resultados para "${state.busqueda.trim()}"`;
    } else if (state.categoria !== 'Todas') {
      els.tituloSeccion.textContent = `Sección: ${state.categoria}`;
    } else {
      els.tituloSeccion.textContent = 'Más noticias del día';
    }

    els.contadorResultados.textContent = `${lista.length} ${lista.length === 1 ? 'artículo' : 'artículos'}`;
    els.btnResetFiltros.hidden = !filtrando;

    if (!lista.length) {
      els.gridNoticias.innerHTML = '';
      els.estadoVacio.hidden = false;
      return;
    }

    els.estadoVacio.hidden = true;
    els.gridNoticias.innerHTML = lista
      .map((n) => {
        const saved = state.guardadas.has(n.id);
        return `
          <article class="news-card" data-open-id="${escapeHtml(n.id)}" tabindex="0" role="button" aria-label="Leer artículo: ${escapeHtml(n.titulo)}">
            <div class="card-cover ${coverClass(n)}" ${coverStyleAttr(n)}>
              <span class="cat-badge">${escapeHtml(n.categoria)}</span>
              <button class="bookmark-chip ${saved ? 'saved' : ''}" type="button" data-bookmark-id="${escapeHtml(n.id)}" aria-label="${saved ? 'Quitar de guardadas' : 'Guardar noticia'}">
                ${bookmarkSvg(saved)}
              </button>
            </div>
            <div class="card-body">
              <h3 class="card-title">${escapeHtml(n.titulo)}</h3>
              <p class="card-excerpt">${escapeHtml(n.bajada)}</p>
              <div class="card-footer">
                <span>${formatearFecha(n.fecha)}</span>
                <span>${escapeHtml(n.lectura)}</span>
              </div>
            </div>
          </article>`;
      })
      .join('');
  }

  function renderTodo() {
    renderCategorias();
    renderPortada();
    renderListado();
  }

  /* Modal de artículo */
  function actualizarBotonGuardarModal(id) {
    const isSaved = state.guardadas.has(id);
    els.modalGuardarTexto.textContent = isSaved ? 'Guardado' : 'Guardar';
    els.modalGuardar.setAttribute('aria-pressed', String(isSaved));
  }

  function abrirArticulo(id, actualizarHash = true) {
    const articulo = state.data.noticias.find((n) => n.id === id);
    if (!articulo) return;

    state.articuloActivoId = id;
    els.modalCategoria.textContent = articulo.categoria;
    els.modalCover.className = `modal-cover ${coverClass(articulo)}`;
    if (articulo.imagen) {
      els.modalCover.style.backgroundImage = `url('${articulo.imagen}')`;
    } else {
      els.modalCover.style.backgroundImage = '';
    }
    els.modalTitulo.textContent = articulo.titulo;
    els.modalBajada.textContent = articulo.bajada;
    els.modalMeta.innerHTML = `
      <span>Por <strong>${escapeHtml(articulo.autor)}</strong></span>
      <span>•</span>
      <span>${formatearFecha(articulo.fecha)}</span>
      <span>•</span>
      <span>Lectura estimada: ${escapeHtml(articulo.lectura)}</span>`;
    els.modalContenido.innerHTML = (articulo.contenido || [])
      .map((p) => `<p>${escapeHtml(p)}</p>`)
      .join('');
    els.modalEtiquetas.innerHTML = (articulo.etiquetas || [])
      .map((t) => `<span class="tag-chip">#${escapeHtml(t)}</span>`)
      .join('');

    actualizarBotonGuardarModal(id);
    els.modal.hidden = false;
    document.body.style.overflow = 'hidden';

    if (actualizarHash) {
      history.replaceState(null, '', `#noticia/${encodeURIComponent(id)}`);
    }
  }

  function cerrarModal() {
    els.modal.hidden = true;
    state.articuloActivoId = null;
    document.body.style.overflow = '';
    if (location.hash.startsWith('#noticia/')) {
      history.replaceState(null, '', location.pathname + location.search);
    }
  }

  function resetearFiltros() {
    state.categoria = 'Todas';
    state.busqueda = '';
    state.soloGuardadas = false;
    els.buscador.value = '';
    els.btnLimpiarBusqueda.hidden = true;
    renderTodo();
  }

  function vincularEventos() {
    els.btnTema.addEventListener('click', () => {
      const actual = document.documentElement.getAttribute('data-theme');
      aplicarTema(actual === 'dark' ? 'light' : 'dark');
    });

    els.btnMenuMovil.addEventListener('click', () => {
      const open = els.navCategorias.classList.toggle('open');
      els.btnMenuMovil.setAttribute('aria-expanded', String(open));
    });

    els.listaCategorias.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-cat]');
      if (!btn) return;
      state.soloGuardadas = false;
      state.categoria = btn.dataset.cat;
      els.navCategorias.classList.remove('open');
      els.btnMenuMovil.setAttribute('aria-expanded', 'false');
      renderTodo();
    });

    els.gridAccesos.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-quick-idx]');
      if (!btn) return;
      const item = state.data.accesosRapidos[Number(btn.dataset.quickIdx)];
      if (!item) return;
      if (item.accion === 'guardadas') {
        state.soloGuardadas = true;
      } else if (item.accion === 'categoria') {
        state.soloGuardadas = false;
        state.categoria = item.valor || 'Todas';
      }
      renderTodo();
      document.querySelector('.news-section').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    els.btnGuardadasTop.addEventListener('click', () => {
      state.soloGuardadas = !state.soloGuardadas;
      renderTodo();
    });

    els.logoInicio.addEventListener('click', (e) => {
      e.preventDefault();
      resetearFiltros();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    els.buscador.addEventListener('input', () => {
      state.busqueda = els.buscador.value;
      els.btnLimpiarBusqueda.hidden = !state.busqueda;
      renderTodo();
    });

    els.btnLimpiarBusqueda.addEventListener('click', () => {
      state.busqueda = '';
      els.buscador.value = '';
      els.btnLimpiarBusqueda.hidden = true;
      renderTodo();
      els.buscador.focus();
    });

    els.btnResetFiltros.addEventListener('click', resetearFiltros);
    els.btnVaciarFiltros.addEventListener('click', resetearFiltros);

    els.tickerPrev.addEventListener('click', () => {
      avanzarTicker(-1);
      iniciarTicker();
    });

    els.tickerNext.addEventListener('click', () => {
      avanzarTicker(1);
      iniciarTicker();
    });

    document.addEventListener('click', (e) => {
      const bmBtn = e.target.closest('[data-bookmark-id]');
      if (bmBtn) {
        e.stopPropagation();
        alternarGuardada(bmBtn.dataset.bookmarkId);
        return;
      }
      const openEl = e.target.closest('[data-open-id]');
      if (openEl) {
        abrirArticulo(openEl.dataset.openId);
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !els.modal.hidden) {
        cerrarModal();
        return;
      }
      if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[data-open-id]')) {
        e.preventDefault();
        abrirArticulo(e.target.dataset.openId);
      }
    });

    els.modalCerrar.addEventListener('click', cerrarModal);
    els.modal.addEventListener('click', (e) => {
      if (e.target === els.modal) cerrarModal();
    });

    els.modalGuardar.addEventListener('click', () => {
      if (state.articuloActivoId) alternarGuardada(state.articuloActivoId);
    });

    els.modalCompartir.addEventListener('click', async () => {
      const url = window.location.href;
      try {
        if (navigator.share) {
          await navigator.share({ title: els.modalTitulo.textContent, url });
        } else if (navigator.clipboard) {
          await navigator.clipboard.writeText(url);
          mostrarToast('Enlace copiado al portapapeles');
        }
      } catch {
        mostrarToast('No se pudo compartir el enlace');
      }
    });

    window.addEventListener('hashchange', () => {
      if (location.hash.startsWith('#noticia/')) {
        const id = decodeURIComponent(location.hash.replace('#noticia/', ''));
        abrirArticulo(id, false);
      } else if (!els.modal.hidden) {
        cerrarModal();
      }
    });
  }

  async function iniciar() {
    actualizarFechaCabecera();
    inicializarTema();
    persistirGuardadas();
    vincularEventos();

    try {
      const resp = await fetch('./data/noticias.json', { cache: 'no-store' });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      state.data = await resp.json();
    } catch (err) {
      els.gridNoticias.innerHTML =
        '<p style="grid-column:1/-1;color:var(--text-muted)">No se pudo cargar el archivo de noticias. Verificá que el sitio esté servido por HTTP o GitHub Pages.</p>';
      console.error(err);
      return;
    }

    if (state.data.sitio) {
      if (state.data.sitio.edicion) els.edicionSitio.textContent = state.data.sitio.edicion;
      if (state.data.sitio.lema) {
        els.lemaSitio.textContent = state.data.sitio.lema;
        els.footerLema.textContent = state.data.sitio.lema;
      }
      if (state.data.sitio.correo) {
        els.enlaceCorreo.href = `mailto:${state.data.sitio.correo}`;
      }
    }

    renderAccesosRapidos();
    renderTicker();
    iniciarTicker();
    renderTodo();

    if (location.hash.startsWith('#noticia/')) {
      const id = decodeURIComponent(location.hash.replace('#noticia/', ''));
      abrirArticulo(id, false);
    }
  }

  document.addEventListener('DOMContentLoaded', iniciar);
})();
