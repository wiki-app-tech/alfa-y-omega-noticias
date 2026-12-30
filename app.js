(() => {
  'use strict';

  /* ========================================================================
     Constantes y claves de persistencia local
     ======================================================================== */
  const KEYS = {
    theme: 'ao_tdf_theme',
    fontScale: 'ao_tdf_font_scale',
    city: 'ao_tdf_city',
    category: 'ao_tdf_category',
    saved: 'ao_tdf_saved_articles',
    folders: 'ao_tdf_user_folders',
    editorial: 'ao_tdf_editorial_decisions',
    push: 'ao_tdf_push_prefs',
    newsletter: 'ao_tdf_newsletter',
  };

  const CITY_LABELS = {
    all: 'Toda TDF',
    ushuaia: 'Ushuaia',
    rio_grande: 'Río Grande',
    tolhuin: 'Tolhuin',
  };

  // TTL configurable por tipo de alerta (Fase 1 #6)
  const ALERT_TTL_CONFIG = {
    wind: { mode: 'hours', hours: 6, label: 'TTL 6 h' },
    road_cut: { mode: 'until_update', hours: null, label: 'Hasta nueva actualización' },
    road_caution: { mode: 'hours', hours: 12, label: 'TTL 12 h' },
    weather: { mode: 'hours', hours: 6, label: 'TTL 6 h' },
    general: { mode: 'hours', hours: 8, label: 'TTL 8 h' },
  };

  const ARTICLE_ARCHIVE_DAYS = 30;
  const PUSH_COOLDOWN_MS = 30 * 60 * 1000;
  const LATEST_PAGE_SIZE = 6;
  const SOCIAL_PAGE_SIZE = 6;

  // Set consistente de íconos lineales (outline, 1.5px, sin emojis)
  const ICONS = {
    all: '<svg class="icon icon-sm" viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>',
    locales: '<svg class="icon icon-sm" viewBox="0 0 24 24"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>',
    economia: '<svg class="icon icon-sm" viewBox="0 0 24 24"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>',
    policial: '<svg class="icon icon-sm" viewBox="0 0 24 24"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>',
    turismo: '<svg class="icon icon-sm" viewBox="0 0 24 24"><path d="m8 3 4 8 5-5 5 15H2L8 3z"/></svg>',
    gremiales: '<svg class="icon icon-sm" viewBox="0 0 24 24"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>',
    institucional: '<svg class="icon icon-sm" viewBox="0 0 24 24"><line x1="3" y1="22" x2="21" y2="22"/><line x1="6" y1="18" x2="6" y2="11"/><line x1="10" y1="18" x2="10" y2="11"/><line x1="14" y1="18" x2="14" y2="11"/><line x1="18" y1="18" x2="18" y2="11"/><polygon points="12 2 20 7 4 7"/></svg>',
    nacionales: '<svg class="icon icon-sm" viewBox="0 0 24 24"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/></svg>',
    internacionales: '<svg class="icon icon-sm" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>',
    tecnologia: '<svg class="icon icon-sm" viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><line x1="9" y1="1" x2="9" y2="4"/><line x1="15" y1="1" x2="15" y2="4"/><line x1="9" y1="20" x2="9" y2="23"/><line x1="15" y1="20" x2="15" y2="23"/></svg>',
    deportes: '<svg class="icon icon-sm" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>',
    folder: '<svg class="icon icon-sm" viewBox="0 0 24 24"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>',
    bookmark: '<svg class="icon icon-sm" viewBox="0 0 24 24"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>',
    bookmarkFill: '<svg class="icon icon-sm" style="fill:currentColor;" viewBox="0 0 24 24"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>',
    alert: '<svg class="icon" viewBox="0 0 24 24"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>',
    info: '<svg class="icon" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>',
    check: '<svg class="icon icon-sm" viewBox="0 0 24 24"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>',
    layers: '<svg class="icon icon-sm" viewBox="0 0 24 24"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>',
    ext: '<svg class="icon icon-sm" viewBox="0 0 24 24"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>',
    bell: '<svg class="icon icon-sm" viewBox="0 0 24 24"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>',
    refresh: '<svg class="icon icon-sm" viewBox="0 0 24 24"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>',
  };

  const CATEGORIES = [
    { id: 'all', label: 'Todas' },
    { id: 'locales', label: 'Locales TDF' },
    { id: 'economia', label: 'Economía' },
    { id: 'policial', label: 'Policiales' },
    { id: 'turismo', label: 'Turismo' },
    { id: 'gremiales', label: 'Gremiales' },
    { id: 'institucional', label: 'Institucional' },
    { id: 'nacionales', label: 'Nacionales' },
    { id: 'tecnologia', label: 'Tecnología' },
    { id: 'deportes', label: 'Deportes' },
  ];

  const MIN_FOLDERS = 3;
  const DEFAULT_FOLDERS = [
    { id: 'f-barrio', name: 'Mi barrio', keywords: ['barrio', 'calle', 'agua', 'luz', 'luminarias', 'obras'], articleIds: [] },
    { id: 'f-trabajo', name: 'Trabajo', keywords: ['empleo', 'paritaria', 'salarial', 'gremios', 'pymes'], articleIds: [] },
    { id: 'f-seguridad', name: 'Seguridad', keywords: ['seguridad', 'estafas', 'policía', 'alerta', 'defensa civil'], articleIds: [] },
  ];

  /* ========================================================================
     Estado global
     ======================================================================== */
  const state = {
    view: 'dashboard', // dashboard | feed | weather-alerts | saved | directory
    sidebarOpen: false,
    foldersSubmenuOpen: true,
    city: 'all',
    locationSource: 'default', // auto | manual | default
    category: 'all',
    activeFolderId: null,
    statusDrawer: 'none', // none | alerts | pharmacy
    otherNewsOpen: false,
    roadsExpanded: true,
    summaryOpen: true,
    showOfficialSync: false,
    latestPage: 1,
    latestCat: 'all',
    socialAccount: 'all',
    socialPage: 1,
    directoryGroupBy: 'city',
    directoryQuery: '',
    tapasCategory: 'all', // all | provinciales | nacionales | internacionales
    tapasDayOffset: 0, // 0 = hoy, 1 = ayer, 2 = anteayer
    revistasCategory: 'all',
    revistasQuery: '',
    transportTab: 'all', // all | vuelos | cruceros
    flightAirport: 'all', // all | USH | RGA
    flightType: 'all', // all | arribo | partida
    mediosFormat: 'all', // all | radio | tv | portal | diario
    mediosQuery: '',
    nowMs: Date.now(),

    // Datos cargados
    rawArticles: [],
    roads: { status: 'loading', segments: [], error: null, syncedAt: null, isMockTodo: true },
    pharmacies: { status: 'loading', data: null, error: null, syncedAt: null, isFallbackTodo: true },
    baseAlerts: { status: 'loading', list: [], syncedAt: null, isMockTodo: true },
    weather: { status: 'loading', byCity: {}, syncedAt: null },
    social: { cuentas: [], publicaciones: [] },
    directory: [],
    tapas: [],
    revistas: [],
    vuelosCruceros: { vuelos: [], cruceros: [], enlacesOficiales: [], isMockTodo: true },
    medios: [],
    officialSync: {
      vialidad_nacional: { name: 'Vialidad Nacional (RN 3)', status: 'syncing', lastSuccessAt: null, detail: 'Consultando...' },
      vialidad_provincial: { name: 'Vialidad Provincial TDF', status: 'syncing', lastSuccessAt: null, detail: 'Consultando...' },
      farmacias: { name: 'Farmacias de Turno', status: 'syncing', lastSuccessAt: null, detail: 'Consultando...' },
      clima: { name: 'Clima TDF (Open-Meteo)', status: 'syncing', lastSuccessAt: null, detail: 'Consultando...' },
    },

    // Preferencias persistentes
    savedIds: new Set(),
    folders: [],
    editorialDecisions: {},
    pushEnabled: false,
    newsletter: null,
    activeReaderId: null,
  };

  /* ========================================================================
     Utilidades de texto, clasificación, deduplicación y TTL
     ======================================================================== */
  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function cleanText(raw = '') {
    return String(raw)
      .replace(/<[^>]*>?/gm, ' ')
      .replace(/#[a-zA-Z0-9_áéíóúÁÉÍÓÚñÑ]+/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function toSentenceCase(raw = '') {
    const c = cleanText(raw);
    if (!c) return '';
    return c.charAt(0).toUpperCase() + c.slice(1);
  }

  function formatHour(dateInput) {
    if (!dateInput) return 'En vivo';
    const d = new Date(dateInput);
    if (Number.isNaN(d.getTime())) return 'En vivo';
    return d.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit', hour12: false }) + ' hs';
  }

  function formatCompactTime(iso) {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return 'Reciente';
    const diffMs = state.nowMs - d.getTime();
    if (diffMs >= 0 && diffMs < 60 * 60 * 1000) return `${Math.max(1, Math.floor(diffMs / 60000))}m`;
    if (diffMs >= 0 && diffMs < 24 * 3600 * 1000) return formatHour(d).replace(' hs', '');
    return d.toLocaleDateString('es-AR', { day: '2-digit', month: '2-digit' });
  }

  function formatRemainingTtl(alert) {
    if (alert.ttlMode === 'until_update' || alert.expiresAtMs == null) {
      return 'Hasta nueva actualización';
    }
    const diff = alert.expiresAtMs - state.nowMs;
    if (diff <= 0) return 'Vencida';
    const mins = Math.ceil(diff / 60000);
    if (mins < 60) return `Vence en ${mins} min`;
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return m > 0 ? `Vence en ${h}h ${m}m` : `Vence en ${h}h`;
  }

  function getTimeSlotLabel() {
    const h = new Date(state.nowMs).getHours();
    if (h >= 6 && h < 12) return 'Franja Mañana';
    if (h >= 12 && h < 19) return 'Franja Tarde';
    return 'Franja Noche';
  }

  function showToast(msg) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => { el.hidden = true; }, 2600);
  }

  const STOP_WORDS = new Set(['de', 'la', 'el', 'en', 'y', 'a', 'los', 'del', 'se', 'las', 'por', 'un', 'para', 'con', 'no', 'una', 'su', 'al', 'lo', 'como', 'mas', 'pero', 'sus', 'sobre', 'entre', 'tdf']);

  function extractTokens(title) {
    return cleanText(title)
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length > 3 && !STOP_WORDS.has(w));
  }

  function jaccard(a, b) {
    if (a.length < 3 || b.length < 3) return 0;
    const sA = new Set(a);
    const sB = new Set(b);
    let inter = 0;
    sA.forEach((x) => { if (sB.has(x)) inter++; });
    return inter / (sA.size + sB.size - inter);
  }

  // Fase 3 #1: Clasificación automática de categoría y urgencia
  function classifyCategory(art) {
    if (art.categoria && art.categoria !== 'general') return art.categoria;
    const t = cleanText(`${art.titulo} ${art.bajada || ''}`).toLowerCase();
    if (/(econom|dólar|pyme|inflaci|empleo)/.test(t)) return 'economia';
    if (/(polic|estafa|seguridad|robo|accidente)/.test(t)) return 'policial';
    if (/(turism|crucer|sendero|fagnano)/.test(t)) return 'turismo';
    if (/(gremio|paritaria|sindicat|salarial)/.test(t)) return 'gremiales';
    if (/(tecnolog|inteligencia artificial|fibra)/.test(t)) return 'tecnologia';
    if (/(deporte|torneo|fútbol)/.test(t)) return 'deportes';
    return art.ambito === 'provincial' ? 'locales' : 'nacionales';
  }

  function classifyAlertCandidate(art) {
    const text = cleanText(`${art.titulo} ${art.bajada || ''}`).toLowerCase();
    if (!/(tierra del fuego|ushuaia|río grande|rio grande|tolhuin|garibaldi|ruta 3|defensa civil|vialidad)/.test(text)) {
      return null;
    }
    const criticalKw = ['corte de ruta', 'corte total', 'ruta cortada', 'alerta roja', 'evacuación', 'ráfagas de 9', 'ráfagas de 10'];
    const warningKw = ['alerta', 'corte', 'ráfagas', 'obligatorio', 'cubiertas de invierno', 'precaución'];
    const matched = [];
    criticalKw.forEach((k) => { if (text.includes(k)) matched.push(k); });
    const isCritical = matched.length > 0;
    if (!isCritical) warningKw.forEach((k) => { if (text.includes(k)) matched.push(k); });
    if (matched.length === 0) return null;

    const isRoadCut = text.includes('corte');
    const type = isRoadCut ? 'road_cut' : text.includes('ráfaga') || text.includes('viento') ? 'wind' : 'general';
    const policy = ALERT_TTL_CONFIG[type];
    const pubMs = new Date(art.fecha).getTime() || state.nowMs;

    return {
      id: `rss-cand-${art.id}`,
      title: toSentenceCase(art.titulo),
      description: cleanText(art.bajada || ''),
      severity: isCritical ? 'critical' : 'warning',
      type,
      city: art.ciudad || 'all',
      issuer: text.includes('vialidad') ? 'Vialidad Nacional' : 'Defensa Civil TDF',
      syncedAt: formatHour(pubMs),
      createdAtMs: pubMs,
      ttlMode: policy.mode,
      ttlHours: policy.hours,
      expiresAtMs: policy.mode === 'until_update' ? null : pubMs + policy.hours * 3600 * 1000,
      editorialConfirmed: !isCritical, // Críticas desde feeds requieren confirmación editorial
      isRealEmergency: text.includes('alerta roja') || text.includes('corte total') || text.includes('evacuación'),
      matchedKeywords: matched,
      link: art.link,
    };
  }

  // Fase 3 #2 y #6: Partición > 30 días + Deduplicación multi-fuente
  function processArticles() {
    const maxAgeMs = ARTICLE_ARCHIVE_DAYS * 24 * 60 * 60 * 1000;
    const activeRaw = [];
    const archivedOld = [];

    for (const art of state.rawArticles) {
      const ms = new Date(art.fecha).getTime();
      if (!Number.isNaN(ms) && state.nowMs - ms > maxAgeMs) {
        archivedOld.push(art);
      } else {
        activeRaw.push(art);
      }
    }

    const merged = [];
    for (const art of activeRaw) {
      const tokens = extractTokens(art.titulo);
      const fp = tokens.slice(0, 7).join('-');
      const existing = merged.find((m) => m.fp === fp || jaccard(m.tokens, tokens) >= 0.6);
      const fuente = cleanText(art.fuente || 'Alfa y Omega Noticias');

      if (existing) {
        if (!existing.groupedSources.includes(fuente)) {
          existing.groupedSources.push(fuente);
        }
        continue;
      }

      merged.push({
        ...art,
        fp,
        tokens,
        cleanTitle: toSentenceCase(art.titulo),
        cleanBajada: cleanText(art.bajada || ''),
        autoCategory: classifyCategory(art),
        groupedSources: [fuente],
      });
    }

    merged.sort((a, b) => (new Date(b.fecha).getTime() || 0) - (new Date(a.fecha).getTime() || 0));
    return { active: merged, archivedOld };
  }

  // Consolidar alertas (Oficiales + Rutas + Candidatas RSS), confirmación editorial y TTL
  function processAlerts(activeArticles) {
    const all = [];

    // 1) Alertas oficiales de alertas.json
    const syncedBaseMs = new Date(state.baseAlerts.syncedAt || state.nowMs).getTime() || state.nowMs;
    for (const a of state.baseAlerts.list) {
      const policy = ALERT_TTL_CONFIG[a.type] || ALERT_TTL_CONFIG.general;
      const ttlMode = a.ttlMode || policy.mode;
      const ttlHours = a.ttlHours != null ? a.ttlHours : policy.hours;
      all.push({
        ...a,
        title: toSentenceCase(a.title),
        description: cleanText(a.description || ''),
        syncedAt: formatHour(syncedBaseMs),
        createdAtMs: syncedBaseMs,
        ttlMode,
        ttlHours,
        expiresAtMs: ttlMode === 'until_update' || ttlHours == null ? null : syncedBaseMs + ttlHours * 3600 * 1000,
        editorialConfirmed: a.editorialConfirmed !== false,
      });
    }

    // 2) Cortes críticos desde rutas.json
    for (const seg of state.roads.segments) {
      if (seg.severity === 'critical') {
        all.push({
          id: `road-cut-${seg.id}`,
          title: toSentenceCase(`${seg.routeName} (${seg.segment}): ${seg.status}`),
          description: cleanText(seg.details),
          severity: 'critical',
          type: 'road_cut',
          city: seg.cities.length === 1 ? seg.cities[0] : 'all',
          issuer: seg.issuer,
          syncedAt: formatHour(state.roads.syncedAt),
          createdAtMs: state.nowMs,
          ttlMode: 'until_update',
          ttlHours: null,
          expiresAtMs: null,
          editorialConfirmed: true,
          isRealEmergency: true,
          link: seg.officialUrl,
        });
      }
    }

    // 3) Candidatas detectadas por palabras clave en noticias
    for (const art of activeArticles) {
      const cand = classifyAlertCandidate(art);
      if (cand) all.push(cand);
    }

    // Aplicar decisiones editoriales
    const confirmed = [];
    const pendingCandidates = [];
    for (const a of all) {
      const dec = state.editorialDecisions[a.id];
      if (dec === 'dismissed') continue;
      if (dec === 'confirmed_critical') {
        confirmed.push({ ...a, severity: 'critical', editorialConfirmed: true });
      } else if (dec === 'downgraded_warning') {
        confirmed.push({ ...a, severity: 'warning', editorialConfirmed: true });
      } else if (a.severity === 'critical' && !a.editorialConfirmed) {
        pendingCandidates.push(a);
      } else {
        confirmed.push(a);
      }
    }

    // Partición automática por vencimiento TTL
    const active = [];
    const archived = [];
    for (const a of confirmed) {
      if (a.ttlMode === 'until_update' || a.expiresAtMs == null || a.expiresAtMs > state.nowMs) {
        active.push(a);
      } else {
        archived.push(a);
      }
    }

    const byCity = (list) =>
      state.city === 'all' ? list : list.filter((x) => x.city === state.city || x.city === 'all');

    const activeCity = byCity(active);
    return {
      critical: activeCity.filter((a) => a.severity === 'critical'),
      warning: activeCity.filter((a) => a.severity === 'warning'),
      info: activeCity.filter((a) => a.severity === 'info'),
      pendingCandidates: byCity(pendingCandidates),
      archived: byCity(archived),
    };
  }

  /* ========================================================================
     Notificaciones Push segmentadas por ciudad (Fase 3 #3)
     ======================================================================== */
  function dispatchCriticalPushes(criticalAlerts) {
    if (!state.pushEnabled || typeof Notification === 'undefined' || Notification.permission !== 'granted') return;
    for (const alert of criticalAlerts) {
      if (!alert.editorialConfirmed) continue;
      if (state.city !== 'all' && alert.city !== 'all' && alert.city !== state.city) continue;
      try {
        const sent = JSON.parse(localStorage.getItem('ao_tdf_sent_pushes') || '[]');
        if (sent.includes(alert.id)) continue;
        const lastTs = Number(localStorage.getItem(`ao_tdf_push_ts_${state.city}`) || '0');
        if (!alert.isRealEmergency && Date.now() - lastTs < PUSH_COOLDOWN_MS) continue;

        new Notification(`${alert.isRealEmergency ? 'EMERGENCIA · ' : 'Alerta crítica · '}${alert.issuer}`, {
          body: `${alert.title} (${CITY_LABELS[alert.city]} · ${alert.syncedAt})`,
          icon: './assets/favicon.svg',
          tag: alert.id,
        });
        localStorage.setItem('ao_tdf_sent_pushes', JSON.stringify([...sent.slice(-30), alert.id]));
        localStorage.setItem(`ao_tdf_push_ts_${state.city}`, String(Date.now()));
      } catch {
        // ignore notification errors
      }
    }
  }

  /* ========================================================================
     Sincronización de datos (Rutas, Farmacias, Alertas, Clima vivo Open-Meteo)
     ======================================================================== */
  async function fetchJsonWithTimeout(url, timeoutMs = 8000) {
    const controller = new AbortController();
    const t = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetch(url, { cache: 'no-store', signal: controller.signal });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } finally {
      clearTimeout(t);
    }
  }

  async function loadRoads() {
    state.roads.status = 'loading';
    state.roads.error = null;
    try {
      const data = await fetchJsonWithTimeout('./data/rutas.json');
      const nowIso = new Date().toISOString();
      state.roads = {
        status: 'ready',
        segments: data.segments || [],
        error: null,
        syncedAt: nowIso,
        isMockTodo: Boolean(data.isMockTodo),
      };
      state.officialSync.vialidad_nacional = {
        name: 'Vialidad Nacional (RN 3)',
        status: data.isMockTodo ? 'todo' : 'ok',
        lastSuccessAt: nowIso,
        detail: 'Snapshot RN 3 (TODO: API oficial)',
      };
      state.officialSync.vialidad_provincial = {
        name: 'Vialidad Provincial TDF',
        status: data.isMockTodo ? 'todo' : 'ok',
        lastSuccessAt: nowIso,
        detail: 'Snapshot DPV TDF (TODO: API oficial)',
      };
    } catch {
      state.roads.status = 'error';
      state.roads.error = 'No se pudo consultar el estado de rutas.';
      state.officialSync.vialidad_nacional.status = 'error';
      state.officialSync.vialidad_provincial.status = 'error';
    }
    renderAll();
  }

  async function loadPharmacies() {
    state.pharmacies.status = 'loading';
    state.pharmacies.error = null;
    renderStatusStrip();
    try {
      const data = await fetchJsonWithTimeout('./data/farmacias.json', 8000);
      if (!data || (!data.ushuaia && !data.rio_grande && !data.tolhuin)) {
        throw new Error('Datos incompletos');
      }
      const nowIso = new Date().toISOString();
      state.pharmacies = {
        status: 'ready',
        data,
        error: null,
        syncedAt: nowIso,
        isFallbackTodo: Boolean(data.isFallbackTodo),
      };
      state.officialSync.farmacias = {
        name: 'Farmacias de Turno',
        status: data.isFallbackTodo ? 'todo' : 'ok',
        lastSuccessAt: nowIso,
        detail: 'Cronograma TDF (TODO: Colegios Farmacéuticos)',
      };
    } catch (err) {
      state.pharmacies.status = 'error';
      state.pharmacies.error =
        err.name === 'AbortError'
          ? 'Tiempo agotado al consultar farmacia de turno'
          : 'No se pudo cargar la farmacia de turno';
      state.officialSync.farmacias.status = 'error';
      state.officialSync.farmacias.detail = 'Error en última consulta';
    }
    renderAll();
  }

  function wmoCodeToText(code) {
    if (code === 0) return 'Despejado';
    if (code <= 2) return 'Algo nublado';
    if (code === 3) return 'Nublado';
    if (code === 45 || code === 48) return 'Niebla';
    if (code >= 51 && code <= 57) return 'Llovizna';
    if (code >= 61 && code <= 67) return 'Lluvia';
    if (code >= 71 && code <= 77) return 'Nieve';
    if (code >= 80 && code <= 82) return 'Chaparrones';
    if (code >= 85 && code <= 86) return 'Nevadas aisladas';
    if (code >= 95) return 'Tormenta';
    return 'Variable';
  }

  async function loadWeatherLive() {
    const coords = [
      { id: 'ushuaia', name: 'Ushuaia', lat: -54.8019, lon: -68.3029 },
      { id: 'rio_grande', name: 'Río Grande', lat: -53.785, lon: -67.7 },
      { id: 'tolhuin', name: 'Tolhuin', lat: -54.51, lon: -67.19 },
    ];
    try {
      const results = await Promise.all(
        coords.map(async (c) => {
          const url = `https://api.open-meteo.com/v1/forecast?latitude=${c.lat}&longitude=${c.lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,wind_speed_10m,wind_gusts_10m,weather_code&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=America%2FArgentina%2FUshuaia&forecast_days=1`;
          const json = await fetchJsonWithTimeout(url, 7000);
          return {
            id: c.id,
            name: c.name,
            temp: Math.round(json.current?.temperature_2m ?? 7),
            feelsLike: Math.round(json.current?.apparent_temperature ?? json.current?.temperature_2m ?? 6),
            humidity: Math.round(json.current?.relative_humidity_2m ?? 65),
            wind: Math.round(json.current?.wind_speed_10m ?? 22),
            gusts: Math.round(json.current?.wind_gusts_10m ?? 38),
            condition: wmoCodeToText(json.current?.weather_code ?? 2),
            rainProb: Math.round(json.daily?.precipitation_probability_max?.[0] ?? 20),
            max: Math.round(json.daily?.temperature_2m_max?.[0] ?? 10),
            min: Math.round(json.daily?.temperature_2m_min?.[0] ?? 2),
          };
        })
      );
      const map = {};
      results.forEach((r) => { map[r.id] = r; });
      const nowIso = new Date().toISOString();
      state.weather = { status: 'ready', byCity: map, syncedAt: nowIso };
      state.officialSync.clima = {
        name: 'Clima TDF (Open-Meteo)',
        status: 'ok',
        lastSuccessAt: nowIso,
        detail: 'Temperaturas y vientos en vivo (3 ciudades)',
      };
    } catch {
      state.weather.status = 'error';
      state.officialSync.clima.status = 'error';
      state.officialSync.clima.detail = 'Error temporal al consultar clima';
    }
    renderAll();
  }

  async function syncAllData() {
    await Promise.allSettled([
      fetchJsonWithTimeout('./data/noticias.json').then((d) => { state.rawArticles = d.noticias || []; }),
      fetchJsonWithTimeout('./data/alertas.json').then((d) => {
        state.baseAlerts = { status: 'ready', list: d.alertas || [], syncedAt: new Date().toISOString(), isMockTodo: Boolean(d.isMockTodo) };
      }),
      fetchJsonWithTimeout('./data/redes.json').then((d) => {
        state.social = { cuentas: d.cuentas || [], publicaciones: d.publicaciones || [] };
      }),
      fetchJsonWithTimeout('./data/fuentes.json').then((d) => { state.directory = d.fuentes || []; }),
      fetchJsonWithTimeout('./data/tapas.json').then((d) => { state.tapas = d.diarios || []; }),
      fetchJsonWithTimeout('./data/revistas.json').then((d) => { state.revistas = d.revistas || []; }),
      fetchJsonWithTimeout('./data/vuelos_cruceros.json').then((d) => {
        state.vuelosCruceros = {
          vuelos: d.vuelos || [],
          cruceros: d.cruceros || [],
          enlacesOficiales: d.enlacesOficiales || [],
          isMockTodo: Boolean(d.isMockTodo),
        };
      }),
      fetchJsonWithTimeout('./data/medios.json').then((d) => { state.medios = d.medios || []; }),
      loadRoads(),
      loadPharmacies(),
      loadWeatherLive(),
    ]);
    renderAll();
  }

  function getActivePharmacyForCity() {
    if (state.pharmacies.status !== 'ready' || !state.pharmacies.data) return null;
    const cityKey = state.city === 'all' ? 'ushuaia' : state.city;
    const list = state.pharmacies.data[cityKey] || [];
    if (!list.length) return null;
    const now = new Date();
    const shiftDay = now.getHours() < 9 ? new Date(now.getTime() - 86400000).getDate() : now.getDate();
    return list.find((p) => parseInt(p.fecha, 10) === shiftDay) || list[0];
  }

  function filterRoadsByCity() {
    if (state.city === 'all') return state.roads.segments;
    return state.roads.segments.filter((s) => s.cities.includes(state.city) || s.cities.includes('all'));
  }

  function matchesFolder(folder, art) {
    if (folder.articleIds.includes(art.id)) return true;
    if (!folder.keywords.length) return false;
    const hay = cleanText(`${art.titulo} ${art.bajada || ''}`).toLowerCase();
    return folder.keywords.some((k) => hay.includes(k));
  }

  /* ========================================================================
     Navegación del menú lateral (Desktop fijo · Móvil/Tablet drawer)
     ======================================================================== */
  const VIEW_HASH_MAP = {
    dashboard: '#dashboard',
    feed: '#feed',
    'weather-alerts': '#clima-y-alertas',
    tapas: '#tapas-de-diarios',
    revistas: '#tapas-de-revistas',
    'vuelos-cruceros': '#vuelos-y-cruceros',
    medios: '#medios',
    saved: '#guardadas',
    directory: '#fuentes',
  };

  function openSidebar() {
    state.sidebarOpen = true;
    document.getElementById('app-sidebar')?.classList.add('open');
    const backdrop = document.getElementById('sidebar-backdrop');
    if (backdrop) backdrop.hidden = false;
    document.getElementById('btn-sidebar-toggle')?.setAttribute('aria-expanded', 'true');
  }

  function closeSidebar() {
    state.sidebarOpen = false;
    document.getElementById('app-sidebar')?.classList.remove('open');
    const backdrop = document.getElementById('sidebar-backdrop');
    if (backdrop) backdrop.hidden = true;
    document.getElementById('btn-sidebar-toggle')?.setAttribute('aria-expanded', 'false');
  }

  function setView(nextView, { scrollTop = true, updateHash = true } = {}) {
    const allowed = ['dashboard', 'feed', 'weather-alerts', 'tapas', 'revistas', 'vuelos-cruceros', 'medios', 'saved', 'directory'];
    state.view = allowed.includes(nextView) ? nextView : 'dashboard';
    closeSidebar();
    if (updateHash && VIEW_HASH_MAP[state.view]) {
      try {
        history.replaceState(null, '', VIEW_HASH_MAP[state.view]);
      } catch {
        // ignore history error
      }
    }
    renderAll();
    if (scrollTop) window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function resolveViewFromHash() {
    const h = (window.location.hash || '').toLowerCase();
    if (h === '#feed' || h === '#noticias') return 'feed';
    if (h === '#clima-y-alertas' || h === '#clima' || h === '#alertas') return 'weather-alerts';
    if (h === '#tapas-de-diarios' || h === '#tapas') return 'tapas';
    if (h === '#tapas-de-revistas' || h === '#revistas') return 'revistas';
    if (h === '#vuelos-y-cruceros' || h === '#vuelos' || h === '#cruceros') return 'vuelos-cruceros';
    if (h === '#medios') return 'medios';
    if (h === '#guardadas') return 'saved';
    if (h === '#fuentes') return 'directory';
    return 'dashboard';
  }

  function renderSidebarFolders() {
    const toggleBtn = document.getElementById('btn-sidebar-folders-toggle');
    const submenu = document.getElementById('sidebar-folders-submenu');
    const listEl = document.getElementById('sidebar-folders-list');
    const countEl = document.getElementById('sidebar-folders-count');
    if (!toggleBtn || !submenu || !listEl) return;

    toggleBtn.setAttribute('aria-expanded', state.foldersSubmenuOpen ? 'true' : 'false');
    toggleBtn.classList.toggle('active', Boolean(state.activeFolderId) && state.view === 'feed');
    submenu.hidden = !state.foldersSubmenuOpen;
    if (countEl) countEl.textContent = String(state.folders.length);

    const canDelete = state.folders.length > MIN_FOLDERS;
    listEl.innerHTML = state.folders
      .map((f) => {
        const active = state.activeFolderId === f.id && state.view === 'feed';
        const matchCount = cachedProcessed.active.filter((a) => matchesFolder(f, a)).length;
        const kwHint = f.keywords.length ? `Palabras clave: ${f.keywords.join(', ')}` : 'Carpeta personalizada';
        return `
          <div class="sidebar-sub-item">
            <button class="sidebar-sub-btn ${active ? 'active' : ''}" type="button" data-folder="${esc(f.id)}" title="${esc(kwHint)}">
              ${ICONS.folder}
              <span class="sidebar-nav-text">${esc(f.name)}</span>
              <span class="count-badge tabular-nums">${matchCount}</span>
            </button>
            ${
              canDelete
                ? `<button class="sidebar-sub-del" type="button" data-delete-folder="${esc(f.id)}" title="Eliminar carpeta ${esc(f.name)}" aria-label="Eliminar carpeta ${esc(f.name)}">&times;</button>`
                : ''
            }
          </div>`;
      })
      .join('');
  }

  function renderSidebarMeta() {
    document.querySelectorAll('#app-sidebar [data-nav]').forEach((btn) => {
      const isCurrent = btn.dataset.nav === state.view && !(state.view === 'feed' && state.activeFolderId);
      btn.classList.toggle('active', isCurrent);
      btn.setAttribute('aria-current', isCurrent ? 'page' : 'false');
    });

    renderSidebarFolders();

    const savedSidebar = document.getElementById('sidebar-saved-counter');
    if (savedSidebar) savedSidebar.textContent = String(state.savedIds.size);

    const alertsBadge = document.getElementById('sidebar-alerts-badge');
    if (alertsBadge) {
      const totalAlerts = cachedAlerts.critical.length + cachedAlerts.warning.length;
      if (totalAlerts > 0) {
        alertsBadge.hidden = false;
        alertsBadge.textContent = String(totalAlerts);
        alertsBadge.className = `count-badge tabular-nums ${cachedAlerts.critical.length > 0 ? 'alert-crit' : 'alert-warn'}`;
      } else {
        alertsBadge.hidden = true;
      }
    }

    const cityLbl = document.getElementById('sidebar-city-status');
    if (cityLbl) cityLbl.textContent = `Zona: ${CITY_LABELS[state.city]}`;
    const syncLbl = document.getElementById('sidebar-sync-status');
    if (syncLbl) syncLbl.textContent = `Últ. sync: ${formatHour(state.nowMs)}`;
  }

  /* ========================================================================
     Renderizado de todos los bloques (Fases 1–4 + Menú Lateral)
     ======================================================================== */
  let cachedProcessed = { active: [], archivedOld: [] };
  let cachedAlerts = { critical: [], warning: [], info: [], pendingCandidates: [], archived: [] };

  function renderAll() {
    cachedProcessed = processArticles();
    cachedAlerts = processAlerts(cachedProcessed.active);
    dispatchCriticalPushes(cachedAlerts.critical);

    document.getElementById('saved-counter').textContent = String(state.savedIds.size);
    document.getElementById('btn-nav-saved').classList.toggle('active', state.view === 'saved');
    document.getElementById('btn-nav-directory').classList.toggle('active', state.view === 'directory');
    document.getElementById('chips-nav').hidden = state.view !== 'dashboard' && state.view !== 'feed';

    document.getElementById('view-dashboard').hidden = state.view !== 'dashboard';
    document.getElementById('view-feed').hidden = state.view !== 'feed';
    document.getElementById('view-weather-alerts').hidden = state.view !== 'weather-alerts';
    document.getElementById('view-tapas').hidden = state.view !== 'tapas';
    document.getElementById('view-revistas').hidden = state.view !== 'revistas';
    document.getElementById('view-vuelos-cruceros').hidden = state.view !== 'vuelos-cruceros';
    document.getElementById('view-medios').hidden = state.view !== 'medios';
    document.getElementById('view-saved').hidden = state.view !== 'saved';
    document.getElementById('view-directory').hidden = state.view !== 'directory';

    renderSidebarMeta();
    renderStatusStrip();
    renderChipsBar();
    renderCriticalBanner();

    if (state.view === 'dashboard') {
      renderDailySummary();
      renderDashboardQuickCards();
      renderDashboardFeatured();
      renderDashboardLocalPreview();
      renderNewsletter();
    } else if (state.view === 'feed') {
      renderActiveFolderBanner();
      renderArchiveNotice();
      renderThreeTierFeed();
      renderLatestPaginated();
      renderSocialTabs();
    } else if (state.view === 'weather-alerts') {
      renderWeatherLiveSection();
      renderAlertsFullSection();
      renderRoadModule();
      renderPharmacyDetailSection();
      renderAutomationCenter();
    } else if (state.view === 'tapas') {
      renderTapasView();
    } else if (state.view === 'revistas') {
      renderRevistasView();
    } else if (state.view === 'vuelos-cruceros') {
      renderVuelosCrucerosView();
    } else if (state.view === 'medios') {
      renderMediosView();
    } else if (state.view === 'saved') {
      renderSavedView();
    } else if (state.view === 'directory') {
      renderDirectoryView();
    }
  }

  function renderStatusStrip() {
    document.querySelectorAll('#city-selector [data-city]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.city === state.city);
    });
    document.getElementById('geo-label').textContent =
      state.locationSource === 'auto' ? 'Ubicación GPS' : 'Detectar';
    document.getElementById('status-sync-time').textContent = `Actualizado: ${formatHour(state.nowMs)}`;

    // Indicador 1: Estado de ruta
    const roads = filterRoadsByCity();
    const worstRoad =
      roads.find((r) => r.severity === 'critical') ||
      roads.find((r) => r.severity === 'warning') ||
      roads[0];
    document.getElementById('ind-road-label').textContent = `Estado de ruta · ${CITY_LABELS[state.city]}`;
    const roadVal = document.getElementById('ind-road-value');
    const roadIcon = document.getElementById('ind-road-icon');
    roadVal.className = 'indicator-value';
    roadIcon.className.baseVal = 'icon';
    if (state.roads.status === 'error') {
      roadVal.textContent = 'Error al consultar rutas';
      roadVal.classList.add('tone-critical');
      roadIcon.classList.add('tone-critical');
    } else if (worstRoad) {
      roadVal.textContent = `${worstRoad.segment}: ${worstRoad.status}`;
      const tone = worstRoad.severity === 'critical' ? 'tone-critical' : worstRoad.severity === 'warning' ? 'tone-warning' : 'tone-info';
      roadVal.classList.add(tone);
      roadIcon.classList.add(tone);
    } else {
      roadVal.textContent = 'Rutas transitables';
      roadVal.classList.add('tone-info');
      roadIcon.classList.add('tone-info');
    }

    // Indicador 2: Defensa Civil (Crítica / Chip Precaución ámbar / Sin alertas)
    const alertBtn = document.getElementById('ind-alert');
    const alertLbl = document.getElementById('ind-alert-label');
    const alertVal = document.getElementById('ind-alert-value');
    const alertIcon = document.getElementById('ind-alert-icon');
    alertBtn.className = 'indicator-slot';
    alertVal.className = 'indicator-value';
    alertIcon.className.baseVal = 'icon';

    if (cachedAlerts.critical.length > 0) {
      alertBtn.classList.add('alert-critical');
      alertLbl.textContent = `Defensa Civil · ${cachedAlerts.critical.length} crítica${cachedAlerts.critical.length > 1 ? 's' : ''}`;
      alertVal.textContent = cachedAlerts.critical[0].title;
      alertIcon.classList.add('tone-critical');
    } else if (cachedAlerts.warning.length > 0) {
      alertBtn.classList.add('alert-warning');
      alertLbl.textContent = `Precaución · ${CITY_LABELS[state.city]}${cachedAlerts.warning.length > 1 ? ` (+${cachedAlerts.warning.length - 1})` : ''}`;
      alertVal.textContent = cachedAlerts.warning[0].title;
      alertIcon.classList.add('tone-warning');
    } else {
      alertBtn.classList.add('alert-info');
      alertLbl.textContent = `Defensa Civil · ${CITY_LABELS[state.city]}`;
      alertVal.textContent = 'Sin alertas';
      alertVal.classList.add('tone-info');
      alertIcon.classList.add('tone-info');
    }

    // Indicador 3: Farmacia de turno (con manejo explícito de error)
    const pharmCityName = state.city === 'all' ? 'Ushuaia' : CITY_LABELS[state.city];
    const pharmWrap = document.getElementById('ind-pharmacy-wrap');
    if (state.pharmacies.status === 'error') {
      pharmWrap.innerHTML = `
        <button id="btn-retry-pharm" class="indicator-slot alert-critical" type="button" title="${esc(state.pharmacies.error)} · Tocá para reintentar">
          <svg class="icon tone-critical" viewBox="0 0 24 24"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
          <span class="indicator-text">
            <span class="indicator-label tone-critical">Farmacia · ${esc(pharmCityName)}</span>
            <span class="indicator-value">${esc(state.pharmacies.error)} · Reintentar</span>
          </span>
        </button>`;
      document.getElementById('btn-retry-pharm')?.addEventListener('click', loadPharmacies);
    } else {
      const activePharm = getActivePharmacyForCity();
      pharmWrap.innerHTML = `
        <button id="ind-pharmacy" class="indicator-slot" type="button" aria-expanded="${state.statusDrawer === 'pharmacy'}">
          <svg class="icon tone-info" viewBox="0 0 24 24"><path d="M11 2a2 2 0 0 0-2 2v5H4a2 2 0 0 0-2 2v2c0 1.1.9 2 2 2h5v5c0 1.1.9 2 2 2h2a2 2 0 0 0 2-2v-5h5a2 2 0 0 0 2-2v-2a2 2 0 0 0-2-2h-5V4a2 2 0 0 0-2-2h-2z"/></svg>
          <span class="indicator-text">
            <span class="indicator-label">Farmacia de turno · ${esc(pharmCityName)}</span>
            <span class="indicator-value">${state.pharmacies.status === 'loading' ? 'Consultando turno...' : esc(activePharm ? activePharm.nombre : 'Sin dato disponible')}</span>
          </span>
        </button>`;
      document.getElementById('ind-pharmacy')?.addEventListener('click', () => {
        state.statusDrawer = state.statusDrawer === 'pharmacy' ? 'none' : 'pharmacy';
        renderStatusDrawer();
      });
    }

    renderStatusDrawer();
  }

  function renderStatusDrawer() {
    const drawer = document.getElementById('status-drawer');
    if (state.statusDrawer === 'none') {
      drawer.hidden = true;
      return;
    }

    if (state.statusDrawer === 'alerts') {
      const items = [...cachedAlerts.critical, ...cachedAlerts.warning];
      if (!items.length) {
        drawer.hidden = true;
        return;
      }
      drawer.hidden = false;
      drawer.innerHTML = items
        .map(
          (a) => `
          <div class="${a.severity === 'critical' ? 'alert-critical' : 'alert-warning'}" style="padding:0.65rem 0.8rem;border-radius:10px;margin-bottom:0.45rem;">
            <div style="font-size:var(--font-size-14);font-weight:700;">${esc(a.title)}</div>
            <div style="font-size:var(--font-size-12);color:var(--color-text-secondary);margin-top:0.2rem;">${esc(a.description)}</div>
            <div class="tabular-nums" style="font-size:var(--font-size-12);color:var(--color-text-secondary);margin-top:0.25rem;">
              ${esc(a.issuer)} · ${esc(CITY_LABELS[a.city])} · Sinc. ${esc(a.syncedAt)} · ${esc(formatRemainingTtl(a))}
            </div>
          </div>`
        )
        .join('');
    } else if (state.statusDrawer === 'pharmacy') {
      const activePharm = getActivePharmacyForCity();
      const pharmCityName = state.city === 'all' ? 'Ushuaia' : CITY_LABELS[state.city];
      if (!activePharm) {
        drawer.hidden = true;
        return;
      }
      drawer.hidden = false;
      drawer.innerHTML = `
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:0.6rem;">
          <div>
            <div style="font-size:var(--font-size-14);font-weight:700;">${esc(activePharm.nombre)} (${esc(pharmCityName)})</div>
            <div style="font-size:var(--font-size-12);color:var(--color-text-secondary);">
              ${esc(activePharm.direccion)} · Tel. ${esc(activePharm.telefono)} · Turno ${esc(activePharm.horario)}
              ${state.pharmacies.isFallbackTodo ? ' · Respaldo local (TODO: API Colegios Farmacéuticos)' : ''}
            </div>
          </div>
          <button id="btn-refresh-pharm-drawer" class="tool-btn" type="button">${ICONS.refresh}<span>Actualizar turno</span></button>
        </div>`;
      document.getElementById('btn-refresh-pharm-drawer')?.addEventListener('click', loadPharmacies);
    }
  }

  function renderChipsBar() {
    const wrap = document.getElementById('chips-container');
    wrap.innerHTML = CATEGORIES.map((c) => {
      const active = !state.activeFolderId && state.category === c.id;
      return `<button class="chip ${active ? 'active' : ''}" type="button" data-cat="${c.id}">${ICONS[c.id] || ICONS.all}<span>${esc(c.label)}</span></button>`;
    }).join('');
  }

  function renderActiveFolderBanner() {
    const banner = document.getElementById('active-folder-banner');
    if (!banner) return;
    if (!state.activeFolderId) {
      banner.hidden = true;
      banner.innerHTML = '';
      return;
    }
    const folder = state.folders.find((f) => f.id === state.activeFolderId);
    if (!folder) {
      banner.hidden = true;
      return;
    }
    const matching = cachedProcessed.active.filter((a) => matchesFolder(folder, a));
    banner.hidden = false;
    banner.innerHTML = `
      <div class="panel" style="padding:0.75rem 1rem;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:0.6rem;border-left:4px solid var(--color-accent);">
        <div style="min-width:0;flex:1 1 200px;">
          <div style="display:flex;align-items:center;gap:0.4rem;font-size:var(--font-size-14);font-weight:700;color:var(--color-brand);">
            ${ICONS.folder}
            <span>Carpeta: ${esc(folder.name)}</span>
            <span class="count-badge tabular-nums">${matching.length}</span>
          </div>
          <div style="font-size:var(--font-size-12);color:var(--color-text-secondary);margin-top:0.15rem;">
            ${folder.keywords.length ? `Palabras clave: ${esc(folder.keywords.join(', '))}` : 'Carpeta manual (podés sumar notas desde el lector de cada artículo)'}
            ${matching.length === 0 ? ' · Todavía no hay noticias que coincidan con esta carpeta.' : ''}
          </div>
        </div>
        <button id="btn-clear-active-folder" class="tool-btn" type="button">Ver todo el Feed</button>
      </div>`;
    document.getElementById('btn-clear-active-folder')?.addEventListener('click', () => {
      state.activeFolderId = null;
      renderAll();
    });
  }

  function renderCriticalBanner() {
    const sec = document.getElementById('critical-alerts-banner');
    if (!cachedAlerts.critical.length) {
      sec.hidden = true;
      sec.innerHTML = '';
      return;
    }
    sec.hidden = false;
    sec.innerHTML = cachedAlerts.critical
      .map(
        (a) => `
        <div class="alert-critical" role="alert" style="border-radius:var(--radius-lg);padding:0.9rem 1rem;margin-bottom:0.5rem;">
          <div style="display:flex;align-items:flex-start;gap:0.65rem;">
            <span class="tone-critical" style="margin-top:2px;">${ICONS.alert}</span>
            <div style="flex:1;min-width:0;">
              <div style="font-size:var(--font-size-12);font-weight:700;" class="tone-critical">
                ALERTA CRÍTICA · ${esc(a.issuer)} · ${esc(CITY_LABELS[a.city])}
              </div>
              <div style="font-size:var(--font-size-16);font-weight:700;margin:0.2rem 0;">${esc(a.title)}</div>
              <div style="font-size:var(--font-size-14);color:var(--color-text-secondary);">${esc(a.description)}</div>
              <div class="tabular-nums" style="font-size:var(--font-size-12);color:var(--color-text-secondary);margin-top:0.35rem;">
                Sincronizado: ${esc(a.syncedAt)} · Vigencia: ${esc(formatRemainingTtl(a))} · Banner no descartable hasta cierre oficial
              </div>
            </div>
          </div>
        </div>`
      )
      .join('');
  }

  function renderDailySummary() {
    const sec = document.getElementById('daily-summary-section');
    const localStories = cachedProcessed.active
      .filter((a) => a.ambito === 'provincial' && (state.city === 'all' || a.ciudad === state.city))
      .slice(0, 4);
    const roads = filterRoadsByCity();
    const topRoad = roads.find((r) => r.severity === 'critical') || roads.find((r) => r.severity === 'warning') || roads[0];
    const weatherList =
      state.city === 'all'
        ? ['ushuaia', 'rio_grande', 'tolhuin'].map((k) => state.weather.byCity[k]).filter(Boolean)
        : state.weather.byCity[state.city]
        ? [state.weather.byCity[state.city]]
        : [];

    const todayStr = new Date(state.nowMs).toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long' });

    sec.innerHTML = `
      <div class="panel-header" style="cursor:pointer;" id="summary-toggle-head">
        <div>
          <h2 class="section-title" style="font-size:var(--font-size-16);">Resumen del día · ${esc(CITY_LABELS[state.city])}</h2>
          <p class="section-subtitle" style="text-transform:capitalize;">${esc(todayStr)} · ${localStories.length} notas locales, rutas y clima</p>
        </div>
        <button class="tool-btn" type="button">${state.summaryOpen ? 'Ocultar' : 'Abrir'}</button>
      </div>
      ${
        state.summaryOpen
          ? `<div class="panel-body">
              <div class="summary-grid">
                <div class="mini-box">
                  <div>
                    <div style="font-size:var(--font-size-12);font-weight:600;color:var(--color-text-secondary);">Rutas hoy</div>
                    <div style="font-size:var(--font-size-14);font-weight:600;">${topRoad ? `${esc(topRoad.segment)}: ${esc(topRoad.status)}` : 'Sin incidentes reportados.'}</div>
                  </div>
                </div>
                <div class="mini-box">
                  <div>
                    <div style="font-size:var(--font-size-12);font-weight:600;color:var(--color-text-secondary);">Clima de hoy (en vivo)</div>
                    <div class="tabular-nums" style="font-size:var(--font-size-14);font-weight:600;">
                      ${
                        weatherList.length
                          ? weatherList.map((w) => `${esc(w.name)}: ${w.temp}° (${w.min}°/${w.max}°)`).join(' · ')
                          : 'Consultando Open-Meteo...'
                      }
                    </div>
                  </div>
                </div>
              </div>
              <ol class="summary-list">
                ${localStories
                  .map(
                    (a, idx) => `
                  <li>
                    <button class="summary-item-btn" type="button" data-open-id="${esc(a.id)}">
                      <span class="summary-num">${idx + 1}</span>
                      <span>
                        <span style="display:block;font-size:var(--font-size-14);font-weight:600;">${esc(a.cleanTitle)}</span>
                        <span style="font-size:var(--font-size-12);color:var(--color-text-secondary);">${esc(a.groupedSources.join(' + '))} · ${esc(formatCompactTime(a.fecha))}</span>
                      </span>
                    </button>
                  </li>`
                  )
                  .join('')}
              </ol>
            </div>`
          : ''
      }`;

    document.getElementById('summary-toggle-head')?.addEventListener('click', () => {
      state.summaryOpen = !state.summaryOpen;
      renderDailySummary();
    });
  }

  function renderAutomationCenter() {
    const sec = document.getElementById('automation-center-section');
    const perm = typeof Notification === 'undefined' ? 'unsupported' : Notification.permission;
    const sourcesArr = Object.values(state.officialSync);
    const okCount = sourcesArr.filter((s) => s.status === 'ok' || s.status === 'todo').length;

    const pendingHtml = cachedAlerts.pendingCandidates.length
      ? `<div class="alert-warning" style="border-radius:var(--radius-lg);padding:0.85rem 1rem;margin-top:0.6rem;">
          <div style="font-size:var(--font-size-14);font-weight:700;">Confirmación editorial pendiente (${cachedAlerts.pendingCandidates.length})</div>
          <div style="font-size:var(--font-size-12);color:var(--color-text-secondary);margin-bottom:0.6rem;">Candidatas detectadas por palabras clave ("alerta", "corte", "ráfagas", "obligatorio"). Requieren aprobación antes de publicarse como críticas.</div>
          ${cachedAlerts.pendingCandidates
            .map(
              (c) => `
            <div style="background:var(--color-surface-elevated);border:1px solid var(--color-border-subtle);border-radius:10px;padding:0.7rem;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:0.6rem;margin-top:0.45rem;">
              <div style="min-width:0;flex:1 1 200px;">
                <div style="font-size:var(--font-size-14);font-weight:600;">${esc(c.title)}</div>
                <div style="font-size:var(--font-size-12);color:var(--color-text-secondary);">${esc(c.issuer)} · ${esc(CITY_LABELS[c.city])} · Reglas: ${esc((c.matchedKeywords || []).join(', '))}</div>
              </div>
              <div style="display:flex;gap:0.35rem;flex-wrap:wrap;">
                <button class="tool-btn" type="button" data-ed-id="${esc(c.id)}" data-ed-act="confirmed_critical" style="background:var(--color-alert-critical);color:#fff;border-color:var(--color-alert-critical);">Confirmar crítica</button>
                <button class="tool-btn" type="button" data-ed-id="${esc(c.id)}" data-ed-act="downgraded_warning">Dejar precaución</button>
                <button class="tool-btn" type="button" data-ed-id="${esc(c.id)}" data-ed-act="dismissed">Descartar</button>
              </div>
            </div>`
            )
            .join('')}
        </div>`
      : '';

    const syncGridHtml = state.showOfficialSync
      ? `<div class="panel" style="margin-top:0.6rem;padding:0.85rem 1rem;">
          <div style="font-size:var(--font-size-14);font-weight:700;margin-bottom:0.5rem;">Sincronización programada con fuentes oficiales</div>
          <div class="roads-grid two">
            ${sourcesArr
              .map(
                (s) => `
              <div class="mini-box" style="flex-direction:column;gap:0.2rem;">
                <div style="font-size:var(--font-size-12);font-weight:700;">${esc(s.name)}</div>
                <div style="font-size:var(--font-size-12);color:var(--color-text-secondary);">${esc(s.detail)}</div>
                <div class="tabular-nums ${s.status === 'error' ? 'tone-critical' : s.status === 'todo' ? 'tone-warning' : 'tone-info'}" style="font-size:var(--font-size-12);font-weight:600;">
                  ${s.lastSuccessAt ? `Últ. éxito: ${formatHour(s.lastSuccessAt)}` : 'Pendiente'}
                </div>
              </div>`
              )
              .join('')}
          </div>
        </div>`
      : '';

    sec.innerHTML = `
      <div class="panel" style="padding:0.65rem 0.9rem;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:0.5rem;">
        <div style="display:flex;align-items:center;gap:0.45rem;flex-wrap:wrap;">
          <button id="btn-push-toggle" class="tool-btn ${state.pushEnabled && perm === 'granted' ? 'active' : ''}" type="button" title="Solo alertas críticas · máx. 1 cada 30 min salvo emergencia real">
            ${ICONS.bell}
            <span>${perm === 'unsupported' ? 'Push no disponible' : perm === 'denied' ? 'Push bloqueado' : state.pushEnabled && perm === 'granted' ? `Alertas críticas activas · ${CITY_LABELS[state.city]}` : `Activar alertas críticas · ${CITY_LABELS[state.city]}`}</span>
          </button>
        </div>
        <div style="display:flex;align-items:center;gap:0.4rem;">
          <button id="btn-toggle-official-sync" class="tool-btn tabular-nums" type="button">
            ${ICONS.check}
            <span>Fuentes oficiales (${okCount}/${sourcesArr.length})</span>
          </button>
          <button id="btn-sync-now" class="tool-btn" type="button" title="Sincronizar fuentes ahora">${ICONS.refresh}</button>
        </div>
      </div>
      ${pendingHtml}
      ${syncGridHtml}`;

    document.getElementById('btn-push-toggle')?.addEventListener('click', togglePushNotifications);
    document.getElementById('btn-toggle-official-sync')?.addEventListener('click', () => {
      state.showOfficialSync = !state.showOfficialSync;
      renderAutomationCenter();
    });
    document.getElementById('btn-sync-now')?.addEventListener('click', () => {
      syncAllData();
      showToast('Fuentes oficiales sincronizadas');
    });
  }

  async function togglePushNotifications() {
    if (typeof Notification === 'undefined') {
      showToast('Este navegador no soporta notificaciones push');
      return;
    }
    if (state.pushEnabled && Notification.permission === 'granted') {
      state.pushEnabled = false;
      localStorage.setItem(KEYS.push, JSON.stringify({ enabled: false, city: state.city }));
      showToast('Alertas push desactivadas');
      renderAutomationCenter();
      return;
    }
    let perm = Notification.permission;
    if (perm === 'default') perm = await Notification.requestPermission();
    state.pushEnabled = perm === 'granted';
    localStorage.setItem(KEYS.push, JSON.stringify({ enabled: state.pushEnabled, city: state.city }));
    showToast(state.pushEnabled ? `Alertas críticas activas para ${CITY_LABELS[state.city]}` : 'Permiso de notificaciones denegado');
    renderAutomationCenter();
  }

  function renderRoadModule() {
    const sec = document.getElementById('estado-rutas-tdf');
    const segs = filterRoadsByCity();
    const rn3 = segs.filter((s) => s.corridor === 'rn3');
    const prov = segs.filter((s) => s.corridor === 'provincial');

    const renderSeg = (s) => {
      const cls = s.severity === 'critical' ? 'alert-critical' : s.severity === 'warning' ? 'alert-warning' : 'alert-info';
      const tone = s.severity === 'critical' ? 'tone-critical' : s.severity === 'warning' ? 'tone-warning' : 'tone-info';
      return `
        <div class="road-card ${cls}">
          <div>
            <div style="font-size:var(--font-size-14);font-weight:700;">${esc(s.segment)}</div>
            <div class="${tone}" style="font-size:var(--font-size-12);font-weight:700;margin-top:0.15rem;">${esc(s.status)}</div>
            <p style="margin:0.35rem 0 0;font-size:var(--font-size-12);color:var(--color-text-secondary);">${esc(s.details)}</p>
          </div>
          <div class="meta-row" style="padding-top:0.4rem;border-top:1px solid var(--color-border-subtle);">
            <span>${esc(s.issuer)}</span>
            <span>${s.ttlMode === 'until_update' ? 'Hasta nueva actualización' : `Vigencia ${s.ttlHours}h`}</span>
          </div>
        </div>`;
    };

    sec.innerHTML = `
      <div class="panel-header">
        <div>
          <h2 class="section-title" style="font-size:var(--font-size-16);">Estado de Rutas TDF · ${esc(CITY_LABELS[state.city])}</h2>
          <p class="section-subtitle">Módulo unificado: Ruta Nacional 3 (Vialidad Nacional) y Red Provincial (Vialidad Provincial TDF)</p>
        </div>
        <div style="display:flex;gap:0.4rem;align-items:center;">
          <button id="btn-retry-roads" class="tool-btn" type="button">${ICONS.refresh}<span>Actualizar</span></button>
          <button id="btn-toggle-roads" class="tool-btn" type="button">${state.roadsExpanded ? 'Contraer' : 'Ver tramos'}</button>
        </div>
      </div>
      ${
        state.roadsExpanded
          ? `<div class="panel-body">
              ${
                state.roads.status === 'error'
                  ? `<div class="alert-critical" style="padding:0.75rem;border-radius:10px;">${esc(state.roads.error)}</div>`
                  : `
                  ${rn3.length ? `<div style="font-size:var(--font-size-12);font-weight:700;color:var(--color-brand);margin-bottom:0.45rem;">RUTA NACIONAL 3 · VIALIDAD NACIONAL</div><div class="roads-grid" style="margin-bottom:0.9rem;">${rn3.map(renderSeg).join('')}</div>` : ''}
                  ${prov.length ? `<div style="font-size:var(--font-size-12);font-weight:700;color:var(--color-brand);margin-bottom:0.45rem;">RED PROVINCIAL · VIALIDAD PROVINCIAL TDF</div><div class="roads-grid two">${prov.map(renderSeg).join('')}</div>` : ''}
                  ${state.roads.isMockTodo ? `<p style="margin:0.7rem 0 0;font-size:var(--font-size-12);color:var(--color-text-secondary);">TODO: conectar endpoint oficial en vivo de Vialidad Nacional / Vialidad Provincial para reemplazar <code>data/rutas.json</code>.</p>` : ''}
                `
              }
            </div>`
          : ''
      }`;

    document.getElementById('btn-retry-roads')?.addEventListener('click', loadRoads);
    document.getElementById('btn-toggle-roads')?.addEventListener('click', () => {
      state.roadsExpanded = !state.roadsExpanded;
      renderRoadModule();
    });
  }

  function renderDashboardQuickCards() {
    const sec = document.getElementById('dashboard-quick-cards');
    if (!sec) return;
    const roads = filterRoadsByCity();
    const worstRoad = roads.find((r) => r.severity === 'critical') || roads.find((r) => r.severity === 'warning') || roads[0];
    const cityKey = state.city === 'all' ? 'ushuaia' : state.city;
    const w = state.weather.byCity[cityKey];
    const totalAlerts = cachedAlerts.critical.length + cachedAlerts.warning.length + cachedAlerts.info.length;
    const activePharm = getActivePharmacyForCity();

    sec.innerHTML = `
      <div class="dash-quick-grid">
        <div class="dash-quick-card">
          <div>
            <div style="font-size:var(--font-size-12);font-weight:700;color:var(--color-text-secondary);">CLIMA ACTUAL · ${esc(CITY_LABELS[cityKey])}</div>
            <div class="tabular-nums" style="margin-top:0.35rem;font-size:var(--font-size-20);font-weight:700;color:var(--color-brand);">
              ${w ? `${w.temp}°C · ${esc(w.condition)}` : 'Consultando Open-Meteo...'}
            </div>
            <div class="tabular-nums" style="margin-top:0.2rem;font-size:var(--font-size-12);color:var(--color-text-secondary);">
              ${w ? `Mín ${w.min}° / Máx ${w.max}° · Viento ${w.wind} km/h (ráf. ${w.gusts} km/h)` : '3 ciudades en vivo'}
            </div>
          </div>
          <div>
            <button class="tool-btn" type="button" data-nav="weather-alerts">Ver Clima y Alertas</button>
          </div>
        </div>

        <div class="dash-quick-card">
          <div>
            <div style="font-size:var(--font-size-12);font-weight:700;color:var(--color-text-secondary);">RUTAS Y DEFENSA CIVIL</div>
            <div style="margin-top:0.35rem;font-size:var(--font-size-16);font-weight:700;" class="${worstRoad?.severity === 'critical' ? 'tone-critical' : worstRoad?.severity === 'warning' ? 'tone-warning' : 'tone-info'}">
              ${worstRoad ? `${esc(worstRoad.segment)}: ${esc(worstRoad.status)}` : 'Rutas transitables'}
            </div>
            <div class="tabular-nums" style="margin-top:0.2rem;font-size:var(--font-size-12);color:var(--color-text-secondary);">
              ${totalAlerts > 0 ? `${totalAlerts} ${totalAlerts === 1 ? 'alerta o aviso vigente' : 'alertas y avisos vigentes'}` : 'Sin alertas vigentes'} · ${activePharm ? `Farmacia: ${esc(activePharm.nombre)}` : 'Farmacia de turno'}
            </div>
          </div>
          <div>
            <button class="tool-btn" type="button" data-nav="weather-alerts">Abrir panel operativo</button>
          </div>
        </div>

        <div class="dash-quick-card">
          <div>
            <div style="font-size:var(--font-size-12);font-weight:700;color:var(--color-text-secondary);">FEED DE NOTICIAS</div>
            <div class="tabular-nums" style="margin-top:0.35rem;font-size:var(--font-size-20);font-weight:700;color:var(--color-brand);">
              ${cachedProcessed.active.length} notas vigentes
            </div>
            <div style="margin-top:0.2rem;font-size:var(--font-size-12);color:var(--color-text-secondary);">
              Local TDF por ciudad, cables nacionales, redes sociales y carpetas
            </div>
          </div>
          <div>
            <button class="tool-btn primary" type="button" data-nav="feed">Ir al Feed (Noticias)</button>
          </div>
        </div>
      </div>`;
  }

  function renderDashboardFeatured() {
    const sec = document.getElementById('dashboard-featured');
    if (!sec) return;
    const list = getFilteredArticlesForFeed();
    const localAll = list.filter((a) => a.ambito === 'provincial' && (state.city === 'all' || a.ciudad === state.city));
    const featured = localAll[0] || list[0] || null;
    if (!featured) {
      sec.innerHTML = '';
      return;
    }
    sec.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:0.5rem;margin-bottom:0.55rem;">
        <h2 class="section-title" style="font-size:var(--font-size-16);">Destacada · ${esc(getTimeSlotLabel())}</h2>
        <button class="tool-btn" type="button" data-nav="feed">Ver todo el Feed</button>
      </div>
      <article class="hero-card" data-open-id="${esc(featured.id)}">
        <div class="hero-visual visual-${esc(featured.temaVisual || 'brand-austral')}">
          <span style="font-size:var(--font-size-12);font-weight:600;opacity:0.9;">${esc(featured.groupedSources.join(' + '))}</span>
        </div>
        <div class="hero-body">
          <div>
            <h3 class="hero-title">${esc(featured.cleanTitle)}</h3>
            <p class="hero-lead" style="margin-top:0.5rem;">${esc(featured.cleanBajada)}</p>
          </div>
          <div style="padding-top:0.65rem;border-top:1px solid var(--color-border-subtle);">
            ${renderMetaRow(featured)}
          </div>
        </div>
      </article>`;
  }

  function renderDashboardLocalPreview() {
    const sec = document.getElementById('dashboard-local-preview');
    if (!sec) return;
    const list = getFilteredArticlesForFeed();
    const localItems = list
      .filter((a) => a.ambito === 'provincial' && (state.city === 'all' || a.ciudad === state.city))
      .slice(1, 7);
    if (!localItems.length) {
      sec.innerHTML = '';
      return;
    }
    sec.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:0.5rem;margin-bottom:0.65rem;">
        <h2 class="section-title" style="font-size:var(--font-size-16);">Últimas en Tierra del Fuego</h2>
        <button class="tool-btn" type="button" data-nav="feed">Explorar Feed completo</button>
      </div>
      <div class="local-grid">
        ${localItems
          .map(
            (a) => `
          <article class="compact-card" data-open-id="${esc(a.id)}">
            <div>
              <div style="font-size:11px;font-weight:700;color:var(--color-brand);margin-bottom:0.2rem;">${esc(CITY_LABELS[a.ciudad || 'all'])}</div>
              <h3 class="compact-title">${esc(a.cleanTitle)}</h3>
            </div>
            ${renderMetaRow(a)}
          </article>`
          )
          .join('')}
      </div>`;
  }

  function renderWeatherLiveSection() {
    const sec = document.getElementById('weather-live-section');
    if (!sec) return;
    const cities = state.city === 'all' ? ['ushuaia', 'rio_grande', 'tolhuin'] : [state.city];
    const items = cities.map((k) => state.weather.byCity[k]).filter(Boolean);

    sec.innerHTML = `
      <div class="panel-header">
        <div>
          <h2 class="section-title">Clima en vivo · Tierra del Fuego</h2>
          <p class="section-subtitle">Datos meteorológicos actualizados vía Open-Meteo${state.weather.syncedAt ? ` · Sinc. ${formatHour(state.weather.syncedAt)}` : ''}</p>
        </div>
        <button id="btn-refresh-weather" class="tool-btn" type="button">${ICONS.refresh}<span>Actualizar clima</span></button>
      </div>
      <div class="panel-body">
        ${
          state.weather.status === 'error'
            ? `<div class="alert-critical" style="padding:0.75rem;border-radius:10px;">No se pudieron obtener los datos meteorológicos en este momento. Tocá "Actualizar clima" para reintentar.</div>`
            : !items.length
            ? `<p style="margin:0;color:var(--color-text-secondary);font-size:var(--font-size-14);">Consultando temperaturas y vientos en vivo...</p>`
            : `<div class="weather-grid">
                ${items
                  .map(
                    (w) => `
                  <div class="weather-card ${state.city === w.id ? 'active-city' : ''}">
                    <div style="display:flex;align-items:center;justify-content:space-between;gap:0.5rem;">
                      <strong style="font-size:var(--font-size-16);">${esc(w.name)}</strong>
                      <span style="font-size:var(--font-size-12);font-weight:600;color:var(--color-text-secondary);">${esc(w.condition)}</span>
                    </div>
                    <div class="weather-temp tabular-nums">${w.temp}°C</div>
                    <div class="tabular-nums" style="font-size:var(--font-size-12);color:var(--color-text-secondary);">
                      Sensación ${w.feelsLike}° · Mín ${w.min}° / Máx ${w.max}°
                    </div>
                    <div class="meta-row tabular-nums" style="padding-top:0.45rem;border-top:1px solid var(--color-border-subtle);">
                      <span>Viento ${w.wind} km/h (ráf. ${w.gusts})</span>
                      <span>Hum. ${w.humidity}% · Lluv. ${w.rainProb}%</span>
                    </div>
                  </div>`
                  )
                  .join('')}
              </div>`
        }
      </div>`;

    document.getElementById('btn-refresh-weather')?.addEventListener('click', loadWeatherLive);
  }

  function renderAlertsFullSection() {
    const sec = document.getElementById('alerts-full-section');
    if (!sec) return;
    const allActive = [...cachedAlerts.critical, ...cachedAlerts.warning, ...cachedAlerts.info];

    const renderCard = (a) => {
      const cls = a.severity === 'critical' ? 'alert-critical' : a.severity === 'warning' ? 'alert-warning' : 'alert-info';
      const tone = a.severity === 'critical' ? 'tone-critical' : a.severity === 'warning' ? 'tone-warning' : 'tone-info';
      const lvl = a.severity === 'critical' ? 'CRÍTICA' : a.severity === 'warning' ? 'PRECAUCIÓN' : 'INFORMATIVA';
      return `
        <article class="${cls}" style="border-radius:var(--radius-md);padding:0.85rem 1rem;">
          <div style="display:flex;align-items:flex-start;gap:0.6rem;">
            <span class="${tone}" style="margin-top:2px;">${a.severity === 'info' ? ICONS.info : ICONS.alert}</span>
            <div style="flex:1;min-width:0;">
              <div class="${tone}" style="font-size:11px;font-weight:700;">${lvl} · ${esc(a.issuer)} · ${esc(CITY_LABELS[a.city])}</div>
              <h3 style="margin:0.2rem 0 0;font-size:var(--font-size-14);font-weight:700;">${esc(a.title)}</h3>
              <p style="margin:0.25rem 0 0;font-size:var(--font-size-14);color:var(--color-text-secondary);">${esc(a.description)}</p>
              <div class="tabular-nums" style="margin-top:0.35rem;font-size:var(--font-size-12);color:var(--color-text-secondary);">
                Sinc. ${esc(a.syncedAt)} · Vigencia: ${esc(formatRemainingTtl(a))}
              </div>
            </div>
          </div>
        </article>`;
    };

    sec.innerHTML = `
      <div class="panel-header">
        <div>
          <h2 class="section-title">Alertas de Defensa Civil y Vialidad · ${esc(CITY_LABELS[state.city])}</h2>
          <p class="section-subtitle">Clasificadas por severidad (Crítica · Precaución · Informativa) con vencimiento TTL automático</p>
        </div>
        <span class="tabular-nums" style="font-size:var(--font-size-12);font-weight:600;color:var(--color-text-secondary);">
          ${allActive.length} activas${cachedAlerts.archived.length ? ` · ${cachedAlerts.archived.length} vencidas` : ''}
        </span>
      </div>
      <div class="panel-body">
        ${
          !allActive.length
            ? `<div class="alert-info" style="border-radius:var(--radius-md);padding:0.8rem 1rem;font-size:var(--font-size-14);">Sin alertas activas para ${esc(CITY_LABELS[state.city])} en este momento.</div>`
            : `<div style="display:flex;flex-direction:column;gap:0.6rem;">${allActive.map(renderCard).join('')}</div>`
        }
      </div>`;
  }

  function renderPharmacyDetailSection() {
    const sec = document.getElementById('pharmacy-detail-section');
    if (!sec) return;
    const pharmCityName = state.city === 'all' ? 'Ushuaia' : CITY_LABELS[state.city];
    const activePharm = getActivePharmacyForCity();

    sec.innerHTML = `
      <div class="panel-header">
        <div>
          <h2 class="section-title" style="font-size:var(--font-size-16);">Farmacia de Turno · ${esc(pharmCityName)}</h2>
          <p class="section-subtitle">Turno vigente en la ciudad seleccionada</p>
        </div>
        <button id="btn-refresh-pharm-panel" class="tool-btn" type="button">${ICONS.refresh}<span>Actualizar turno</span></button>
      </div>
      <div class="panel-body">
        ${
          state.pharmacies.status === 'error'
            ? `<div class="alert-critical" style="border-radius:var(--radius-md);padding:0.8rem 1rem;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:0.6rem;">
                <div>
                  <div style="font-size:var(--font-size-14);font-weight:700;">${esc(state.pharmacies.error)}</div>
                  <div style="font-size:var(--font-size-12);color:var(--color-text-secondary);">Verificá tu conexión o intentá nuevamente.</div>
                </div>
                <button id="btn-retry-pharm-panel" class="tool-btn" type="button" style="background:var(--color-alert-critical);color:#fff;border-color:var(--color-alert-critical);">Reintentar</button>
              </div>`
            : !activePharm
            ? `<p style="margin:0;font-size:var(--font-size-14);color:var(--color-text-secondary);">Consultando farmacia de turno...</p>`
            : `<div class="mini-box" style="justify-content:space-between;align-items:center;flex-wrap:wrap;">
                <div>
                  <div style="font-size:var(--font-size-16);font-weight:700;">${esc(activePharm.nombre)}</div>
                  <div style="font-size:var(--font-size-14);color:var(--color-text-secondary);margin-top:0.15rem;">
                    ${esc(activePharm.direccion)} · Tel. ${esc(activePharm.telefono)}
                  </div>
                  <div class="tabular-nums" style="font-size:var(--font-size-12);color:var(--color-text-secondary);margin-top:0.2rem;">
                    Horario: ${esc(activePharm.horario)}${state.pharmacies.isFallbackTodo ? ' · Respaldo local (TODO: API Colegios Farmacéuticos)' : ''}
                  </div>
                </div>
              </div>`
        }
      </div>`;

    document.getElementById('btn-refresh-pharm-panel')?.addEventListener('click', loadPharmacies);
    document.getElementById('btn-retry-pharm-panel')?.addEventListener('click', loadPharmacies);
  }

  function renderArchiveNotice() {
    const archWrap = document.getElementById('archive-notice-wrap');
    if (!archWrap) return;
    const archArtCount = cachedProcessed.archivedOld.length;
    const archAlertCount = cachedAlerts.archived.length;
    if (archArtCount > 0 || archAlertCount > 0) {
      archWrap.hidden = false;
      archWrap.innerHTML = `
        <div class="tabular-nums" style="background:var(--color-surface-sunken);border:1px solid var(--color-border-subtle);border-radius:var(--radius-md);padding:0.55rem 0.85rem;font-size:var(--font-size-12);color:var(--color-text-secondary);">
          Archivado automático: ${archArtCount} ${archArtCount === 1 ? 'nota >30 días' : 'notas >30 días'} (consultables en Búsqueda Global Ctrl+K)${archAlertCount ? ` · ${archAlertCount} alertas vencidas por TTL` : ''}.
        </div>`;
    } else {
      archWrap.hidden = true;
    }
  }

  function getFilteredArticlesForFeed() {
    let list = cachedProcessed.active;
    if (state.activeFolderId) {
      const folder = state.folders.find((f) => f.id === state.activeFolderId);
      if (folder) list = list.filter((a) => matchesFolder(folder, a));
    } else if (state.category !== 'all') {
      list = list.filter((a) => a.autoCategory === state.category);
    }
    return list;
  }

  function renderMetaRow(art) {
    const saved = state.savedIds.has(art.id);
    return `
      <div class="meta-row tabular-nums">
        <span class="meta-source">
          <span style="font-weight:600;overflow:hidden;text-overflow:ellipsis;">${esc(art.groupedSources[0])}</span>
          ${art.groupedSources.length > 1 ? `<span class="sources-pill" title="Fuentes agrupadas: ${esc(art.groupedSources.join(' · '))}">${ICONS.layers}${art.groupedSources.length} fuentes</span>` : ''}
          <span>·</span>
          <time datetime="${esc(art.fecha)}">${esc(formatCompactTime(art.fecha))}</time>
        </span>
        <button class="icon-action ${saved ? 'saved' : ''}" type="button" data-save-id="${esc(art.id)}" aria-label="Guardar para leer más tarde" title="${saved ? 'Guardada' : 'Guardar para leer más tarde'}">
          ${saved ? ICONS.bookmarkFill : ICONS.bookmark}
        </button>
      </div>`;
  }

  function renderThreeTierFeed() {
    const list = getFilteredArticlesForFeed();
    const localAll = list.filter((a) => a.ambito === 'provincial' && (state.city === 'all' || a.ciudad === state.city));
    const cables = list.filter((a) => a.ambito !== 'provincial');

    // Nivel 1: Destacada (1 por franja horaria)
    const featured = localAll[0] || list[0] || null;
    const t1 = document.getElementById('tier-1-featured');
    if (featured) {
      t1.innerHTML = `
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:0.55rem;">
          <h2 class="section-title" style="font-size:var(--font-size-16);">Destacada · ${esc(getTimeSlotLabel())}</h2>
          <span style="font-size:var(--font-size-12);color:var(--color-text-secondary);font-weight:600;">${esc(CITY_LABELS[featured.ciudad || 'all'])}</span>
        </div>
        <article class="hero-card" data-open-id="${esc(featured.id)}">
          <div class="hero-visual visual-${esc(featured.temaVisual || 'brand-austral')}">
            <span style="font-size:var(--font-size-12);font-weight:600;opacity:0.9;">${esc(featured.groupedSources.join(' + '))}</span>
          </div>
          <div class="hero-body">
            <div>
              <h3 class="hero-title">${esc(featured.cleanTitle)}</h3>
              <p class="hero-lead" style="margin-top:0.5rem;">${esc(featured.cleanBajada)}</p>
            </div>
            <div style="padding-top:0.65rem;border-top:1px solid var(--color-border-subtle);">
              ${renderMetaRow(featured)}
            </div>
          </div>
        </article>`;
    } else {
      t1.innerHTML = '';
    }

    // Nivel 2: Local TDF agrupada por ciudad
    const t2 = document.getElementById('tier-2-local');
    const localRest = featured ? localAll.filter((a) => a.id !== featured.id) : localAll;
    const citiesToRender = state.city === 'all' ? ['ushuaia', 'rio_grande', 'tolhuin'] : [state.city];
    const groupsHtml = citiesToRender
      .map((cKey) => {
        const items = localRest.filter((a) => a.ciudad === cKey);
        if (!items.length) return '';
        return `
          <div style="margin-bottom:1.1rem;">
            <div class="city-group-header">
              <h3 class="city-group-title">${esc(CITY_LABELS[cKey])}</h3>
              <span class="tabular-nums" style="font-size:var(--font-size-12);color:var(--color-text-secondary);">${items.length} ${items.length === 1 ? 'nota' : 'notas'}</span>
            </div>
            <div class="local-grid">
              ${items
                .map(
                  (a) => `
                <article class="compact-card" data-open-id="${esc(a.id)}">
                  <h4 class="compact-title">${esc(a.cleanTitle)}</h4>
                  ${renderMetaRow(a)}
                </article>`
                )
                .join('')}
            </div>
          </div>`;
      })
      .join('');

    t2.innerHTML = groupsHtml
      ? `<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:0.75rem;"><h2 class="section-title">Local Tierra del Fuego</h2><span style="font-size:var(--font-size-12);color:var(--color-text-secondary);">${state.city === 'all' ? 'Agrupadas por ciudad' : CITY_LABELS[state.city]}</span></div>${groupsHtml}`
      : '';

    // Nivel 3: Cables nacionales/internacionales (solo texto, colapsada bajo "Otras noticias")
    const t3 = document.getElementById('tier-3-other');
    const otherList = featured ? cables.filter((a) => a.id !== featured.id) : cables;
    if (!otherList.length) {
      t3.hidden = true;
      return;
    }
    t3.hidden = false;
    t3.innerHTML = `
      <div class="panel-header" style="cursor:pointer;" id="other-news-toggle">
        <div>
          <h2 class="section-title" style="font-size:var(--font-size-16);">Otras noticias</h2>
          <p class="section-subtitle">Cables nacionales e internacionales (solo texto) · ${otherList.length} notas</p>
        </div>
        <button class="tool-btn" type="button">${state.otherNewsOpen ? 'Ocultar' : 'Ver cables'}</button>
      </div>
      ${
        state.otherNewsOpen
          ? `<ul class="text-list" style="border-top:1px solid var(--color-border-subtle);">
              ${otherList
                .map(
                  (a) => `
                <li class="text-list-row" data-open-id="${esc(a.id)}">
                  <span style="font-size:var(--font-size-14);font-weight:600;">${esc(a.cleanTitle)}</span>
                  ${renderMetaRow(a)}
                </li>`
                )
                .join('')}
            </ul>`
          : ''
      }`;
    document.getElementById('other-news-toggle')?.addEventListener('click', () => {
      state.otherNewsOpen = !state.otherNewsOpen;
      renderThreeTierFeed();
    });
  }

  function renderLatestPaginated() {
    const sec = document.getElementById('latest-paginated-section');
    const base = state.latestCat === 'all'
      ? cachedProcessed.active
      : cachedProcessed.active.filter((a) => a.autoCategory === state.latestCat);
    const totalPages = Math.max(1, Math.ceil(base.length / LATEST_PAGE_SIZE));
    const page = Math.min(state.latestPage, totalPages);
    const slice = base.slice((page - 1) * LATEST_PAGE_SIZE, page * LATEST_PAGE_SIZE);

    sec.innerHTML = `
      <div class="panel-header" style="flex-direction:column;align-items:stretch;">
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:0.5rem;">
          <h2 class="section-title">Últimas noticias</h2>
          <span class="tabular-nums" style="font-size:var(--font-size-12);color:var(--color-text-secondary);">
            ${base.length ? `Mostrando ${(page - 1) * LATEST_PAGE_SIZE + 1}–${Math.min(page * LATEST_PAGE_SIZE, base.length)} de ${base.length}` : 'Sin notas'}
          </span>
        </div>
        <div class="chips-scroll">
          ${CATEGORIES.map(
            (c) => `<button class="chip ${state.latestCat === c.id ? 'active' : ''}" type="button" data-latest-cat="${c.id}">${ICONS[c.id] || ICONS.all}<span>${esc(c.label)}</span></button>`
          ).join('')}
        </div>
      </div>
      <ul class="text-list" style="border-top:1px solid var(--color-border-subtle);">
        ${slice
          .map(
            (a) => `
          <li class="text-list-row" data-open-id="${esc(a.id)}">
            <span style="font-size:var(--font-size-14);font-weight:600;">${esc(a.cleanTitle)}</span>
            ${renderMetaRow(a)}
          </li>`
          )
          .join('')}
      </ul>
      ${
        totalPages > 1
          ? `<div class="pagination-bar tabular-nums">
              <span>Página ${page} de ${totalPages}</span>
              <div style="display:flex;gap:0.4rem;">
                <button id="latest-prev" class="tool-btn" type="button" ${page <= 1 ? 'disabled' : ''}>Anterior</button>
                <button id="latest-next" class="tool-btn primary" type="button" ${page >= totalPages ? 'disabled' : ''}>Siguiente</button>
              </div>
            </div>`
          : ''
      }`;

    document.getElementById('latest-prev')?.addEventListener('click', () => { state.latestPage = Math.max(1, page - 1); renderLatestPaginated(); });
    document.getElementById('latest-next')?.addEventListener('click', () => { state.latestPage = Math.min(totalPages, page + 1); renderLatestPaginated(); });
  }

  function renderSocialTabs() {
    const sec = document.getElementById('social-tabs-section');
    const posts = state.socialAccount === 'all'
      ? state.social.publicaciones
      : state.social.publicaciones.filter((p) => p.cuenta === state.socialAccount);
    const totalPages = Math.max(1, Math.ceil(posts.length / SOCIAL_PAGE_SIZE));
    const page = Math.min(state.socialPage, totalPages);
    const slice = posts.slice((page - 1) * SOCIAL_PAGE_SIZE, page * SOCIAL_PAGE_SIZE);

    sec.innerHTML = `
      <div class="panel-header" style="flex-direction:column;align-items:stretch;">
        <div>
          <h2 class="section-title">Redes Sociales TDF</h2>
          <p class="section-subtitle">Módulo único con pestañas por cuenta (navegación manual, sin autoplay)</p>
        </div>
        <div class="chips-scroll" role="tablist" aria-label="Cuentas de redes sociales">
          <button class="chip ${state.socialAccount === 'all' ? 'active' : ''}" role="tab" aria-selected="${state.socialAccount === 'all'}" type="button" data-social-acc="all">Todas (${state.social.publicaciones.length})</button>
          ${state.social.cuentas
            .map(
              (c) => `<button class="chip ${state.socialAccount === c.username ? 'active' : ''}" role="tab" aria-selected="${state.socialAccount === c.username}" type="button" data-social-acc="${esc(c.username)}">@${esc(c.username)}</button>`
            )
            .join('')}
        </div>
      </div>
      <div class="panel-body">
        <div class="social-grid">
          ${slice
            .map(
              (p) => `
            <article class="compact-card" style="cursor:default;">
              <div>
                <h3 class="compact-title">${esc(toSentenceCase(p.titulo))}</h3>
                <p style="margin:0.35rem 0 0;font-size:var(--font-size-12);color:var(--color-text-secondary);">${esc(cleanText(p.descripcion))}</p>
              </div>
              <div class="meta-row tabular-nums" style="padding-top:0.45rem;border-top:1px solid var(--color-border-subtle);">
                <span>@${esc(p.cuenta)} · ${esc(formatCompactTime(p.fecha))}</span>
                <a href="${esc(p.link)}" target="_blank" rel="noopener noreferrer" class="tone-brand" style="display:inline-flex;align-items:center;gap:0.2rem;font-weight:600;">Ver ${ICONS.ext}</a>
              </div>
            </article>`
            )
            .join('')}
        </div>
      </div>`;
  }

  function renderNewsletter() {
    const sec = document.getElementById('newsletter-section');
    const freqLabels = {
      daily: 'Resumen diario (07:30 hs)',
      weekly: 'Resumen semanal (domingos)',
      critical_only: 'Solo alertas críticas',
    };

    sec.innerHTML = `
      <div class="panel-header">
        <div>
          <h2 class="section-title" style="font-size:var(--font-size-16);">Newsletter Alfa y Omega Noticias</h2>
          <p class="section-subtitle">Recibí el resumen local, rutas y alertas por email con frecuencia configurable</p>
        </div>
      </div>
      <div class="panel-body">
        ${
          state.newsletter
            ? `<div class="alert-info" style="border-radius:10px;padding:0.75rem;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:0.6rem;">
                <div>
                  <div style="font-size:var(--font-size-14);font-weight:700;">Suscripción activa para ${esc(state.newsletter.email)}</div>
                  <div style="font-size:var(--font-size-12);color:var(--color-text-secondary);">${esc(freqLabels[state.newsletter.frequency])} · ${esc(CITY_LABELS[state.newsletter.city])} (TODO: conectar proveedor de envío de emails)</div>
                </div>
                <button id="btn-nl-unsub" class="tool-btn" type="button">Cambiar / dar de baja</button>
              </div>`
            : `<form id="newsletter-form" class="newsletter-form">
                <div>
                  <label for="nl-email" style="display:block;font-size:var(--font-size-12);font-weight:600;color:var(--color-text-secondary);margin-bottom:0.25rem;">Tu email</label>
                  <input id="nl-email" class="input-field" style="width:100%;" type="email" required placeholder="nombre@ejemplo.com" />
                </div>
                <div>
                  <label for="nl-freq" style="display:block;font-size:var(--font-size-12);font-weight:600;color:var(--color-text-secondary);margin-bottom:0.25rem;">Frecuencia</label>
                  <select id="nl-freq" class="select-field" style="width:100%;">
                    <option value="daily">Diario (07:30 hs)</option>
                    <option value="weekly">Semanal (domingos)</option>
                    <option value="critical_only">Solo alertas críticas</option>
                  </select>
                </div>
                <button class="tool-btn primary" type="submit" style="padding:0.55rem 1rem;">Suscribirme</button>
              </form>`
        }
      </div>`;

    document.getElementById('btn-nl-unsub')?.addEventListener('click', () => {
      state.newsletter = null;
      localStorage.removeItem(KEYS.newsletter);
      renderNewsletter();
    });
    document.getElementById('newsletter-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = document.getElementById('nl-email').value.trim();
      const frequency = document.getElementById('nl-freq').value;
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        showToast('Ingresá un email válido');
        return;
      }
      state.newsletter = { email, frequency, city: state.city };
      localStorage.setItem(KEYS.newsletter, JSON.stringify(state.newsletter));
      showToast('Preferencia de newsletter guardada');
      renderNewsletter();
    });
  }

  function getArgentinaDateParts(offsetDays = 0) {
    const arMs = Date.now() - 3 * 60 * 60 * 1000 - offsetDays * 24 * 60 * 60 * 1000;
    const d = new Date(arMs);
    const YYYY = d.getUTCFullYear();
    const MM = String(d.getUTCMonth() + 1).padStart(2, '0');
    const DD = String(d.getUTCDate()).padStart(2, '0');
    return { YYYY, MM, DD, dow: d.getUTCDay(), formatted: `${DD}/${MM}/${YYYY}` };
  }

  function buildTapaCoverUrl(item, offsetDays = 0) {
    if (item.coverUrl) return item.coverUrl;
    if (item.mode === 'kiosko' && item.country && item.code) {
      const { YYYY, MM, DD } = getArgentinaDateParts(offsetDays);
      return `https://img.kiosko.net/${YYYY}/${MM}/${DD}/${item.country}/${item.code}.750.jpg`;
    }
    if (item.mode === 'elterritorio') {
      const days = ['dom', 'lun', 'mar', 'mie', 'jue', 'vie', 'sab'];
      const { dow } = getArgentinaDateParts(offsetDays);
      return `https://cdn.elterritorio.com.ar/tapa/${days[dow] || 'lun'}/tapat.jpg`;
    }
    return null;
  }

  function renderEditorialCoverHtml(item, dateLabel) {
    return `
      <div class="tapa-editorial-cover">
        <div class="tapa-masthead">
          <div class="tapa-masthead-name">${esc(item.name)}</div>
          <div class="tapa-masthead-date tabular-nums">${esc(dateLabel)}</div>
        </div>
        <div class="tapa-editorial-lines" aria-hidden="true">
          <div class="tapa-line-bar strong" style="width:92%;"></div>
          <div class="tapa-line-bar strong" style="width:74%;"></div>
          <div class="tapa-line-bar" style="width:100%;"></div>
          <div class="tapa-line-bar" style="width:86%;"></div>
          <div class="tapa-line-bar" style="width:68%;"></div>
        </div>
        <div style="font-size:11px;font-weight:600;color:var(--color-brand);text-align:center;">
          ${esc(item.tagline || 'Ver edición impresa')} →
        </div>
      </div>`;
  }

  function openTapaModal(item, activeImgUrl, dateLabel) {
    document.getElementById('tapa-modal-title').textContent = item.name;
    document.getElementById('tapa-modal-sub').textContent = `${item.region} · Edición ${dateLabel}`;
    const extLink = document.getElementById('tapa-modal-link');
    extLink.href = item.url;
    const body = document.getElementById('tapa-modal-body');
    if (activeImgUrl) {
      body.innerHTML = `<img class="tapa-modal-img" src="${esc(activeImgUrl)}" alt="Tapa de ${esc(item.name)}" />`;
    } else {
      body.innerHTML = `
        <div style="width:100%;max-width:340px;aspect-ratio:3/4;border-radius:var(--radius-md);overflow:hidden;border:1px solid var(--color-border-subtle);">
          ${renderEditorialCoverHtml(item, dateLabel)}
        </div>
        <p style="margin:0;font-size:var(--font-size-12);color:var(--color-text-secondary);text-align:center;">
          Abrí la edición oficial de ${esc(item.name)} para ver la tapa completa del día.
        </p>`;
    }
    document.getElementById('modal-tapa').hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function closeTapaModal() {
    const modal = document.getElementById('modal-tapa');
    if (modal) modal.hidden = true;
    document.body.style.overflow = '';
  }

  function renderTapasView() {
    const sec = document.getElementById('view-tapas');
    if (!sec) return;
    const dateInfo = getArgentinaDateParts(state.tapasDayOffset);
    const cats = [
      { id: 'all', label: 'Todas' },
      { id: 'provinciales', label: 'Provinciales TDF' },
      { id: 'nacionales', label: 'Nacionales' },
      { id: 'internacionales', label: 'Internacionales' },
    ];
    const groupsOrder = state.tapasCategory === 'all'
      ? [
          { key: 'provinciales', title: 'Diarios de Tierra del Fuego' },
          { key: 'nacionales', title: 'Diarios Nacionales' },
          { key: 'internacionales', title: 'Diarios Internacionales' },
        ]
      : [
          {
            key: state.tapasCategory,
            title:
              state.tapasCategory === 'provinciales'
                ? 'Diarios de Tierra del Fuego'
                : state.tapasCategory === 'nacionales'
                ? 'Diarios Nacionales'
                : 'Diarios Internacionales',
          },
        ];

    const renderGroup = (g) => {
      const items = state.tapas.filter((d) => d.category === g.key);
      if (!items.length) return '';
      return `
        <div style="margin-bottom:1.25rem;">
          <div class="city-group-header">
            <h3 class="city-group-title">${esc(g.title)}</h3>
            <span class="tabular-nums" style="font-size:var(--font-size-12);color:var(--color-text-secondary);">${items.length} diarios</span>
          </div>
          <div class="tapas-grid">
            ${items
              .map((item) => {
                const imgToday = buildTapaCoverUrl(item, state.tapasDayOffset);
                const imgPrev1 = item.mode === 'kiosko' ? buildTapaCoverUrl(item, state.tapasDayOffset + 1) : '';
                const imgPrev2 = item.mode === 'kiosko' ? buildTapaCoverUrl(item, state.tapasDayOffset + 2) : '';
                return `
                  <article class="tapa-card">
                    ${
                      imgToday
                        ? `<button class="tapa-media" type="button" data-tapa-id="${esc(item.id)}" aria-label="Ampliar tapa de ${esc(item.name)}">
                            <img class="tapa-img" src="${esc(imgToday)}" data-fallback-1="${esc(imgPrev1)}" data-fallback-2="${esc(imgPrev2)}" data-tapa-img-id="${esc(item.id)}" alt="Tapa de ${esc(item.name)}" loading="lazy" />
                          </button>`
                        : `<a class="tapa-media" href="${esc(item.url)}" target="_blank" rel="noopener noreferrer" aria-label="Abrir edición impresa de ${esc(item.name)}">
                            ${renderEditorialCoverHtml(item, dateInfo.formatted)}
                          </a>`
                    }
                    <div class="tapa-meta">
                      <div class="tapa-name" title="${esc(item.name)}">${esc(item.name)}</div>
                      <div class="tapa-foot">
                        <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(item.region)}</span>
                        <a href="${esc(item.url)}" target="_blank" rel="noopener noreferrer" class="tone-brand" style="display:inline-flex;align-items:center;gap:0.2rem;font-weight:600;flex-shrink:0;">Ver ${ICONS.ext}</a>
                      </div>
                    </div>
                  </article>`;
              })
              .join('')}
          </div>
        </div>`;
    };

    sec.innerHTML = `
      <div class="panel">
        <div class="panel-header" style="flex-direction:column;align-items:stretch;">
          <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:0.6rem;">
            <div>
              <h2 class="section-title">Tapas de diarios</h2>
              <p class="section-subtitle tabular-nums">Edición ${esc(dateInfo.formatted)} · Tocá cualquier portada para ampliarla</p>
            </div>
            <div style="display:flex;gap:0.35rem;flex-wrap:wrap;">
              <button class="tool-btn ${state.tapasDayOffset === 0 ? 'active' : ''}" type="button" data-tapas-day="0">Hoy</button>
              <button class="tool-btn ${state.tapasDayOffset === 1 ? 'active' : ''}" type="button" data-tapas-day="1">Ayer</button>
              <button class="tool-btn ${state.tapasDayOffset === 2 ? 'active' : ''}" type="button" data-tapas-day="2">Anteayer</button>
            </div>
          </div>
          <div class="chips-scroll">
            ${cats
              .map(
                (c) => `<button class="chip ${state.tapasCategory === c.id ? 'active' : ''}" type="button" data-tapas-cat="${c.id}">${esc(c.label)}</button>`
              )
              .join('')}
          </div>
        </div>
        <div class="panel-body">
          ${groupsOrder.map(renderGroup).join('')}
        </div>
      </div>`;

    // Fallback automático si la tapa de hoy aún no fue subida: prueba ayer -> anteayer -> portada editorial
    sec.querySelectorAll('img.tapa-img').forEach((img) => {
      img.addEventListener('error', () => {
        const step = Number(img.dataset.errStep || '0');
        if (step === 0 && img.dataset.fallback1) {
          img.dataset.errStep = '1';
          img.src = img.dataset.fallback1;
        } else if (step <= 1 && img.dataset.fallback2) {
          img.dataset.errStep = '2';
          img.src = img.dataset.fallback2;
        } else {
          const item = state.tapas.find((d) => d.id === img.dataset.tapaImgId);
          const parent = img.parentElement;
          if (parent && item) {
            parent.innerHTML = renderEditorialCoverHtml(item, dateInfo.formatted);
          }
        }
      });
    });
  }

  function renderRevistasView() {
    const sec = document.getElementById('view-revistas');
    if (!sec) return;
    const cats = [
      { id: 'all', label: 'Todas' },
      { id: 'actualidad', label: 'Actualidad' },
      { id: 'economia', label: 'Economía' },
      { id: 'cultura', label: 'Cultura y Espectáculos' },
      { id: 'ciencia', label: 'Turismo, Deportes y Ciencia' },
      { id: 'internacionales', label: 'Internacionales' },
    ];
    const q = state.revistasQuery.trim().toLowerCase();
    const list = state.revistas.filter((r) => {
      if (state.revistasCategory !== 'all' && r.category !== state.revistasCategory) return false;
      if (q && !`${r.name} ${r.tagline} ${r.categoryLabel} ${r.region}`.toLowerCase().includes(q)) return false;
      return true;
    });

    sec.innerHTML = `
      <div class="panel">
        <div class="panel-header" style="flex-direction:column;align-items:stretch;">
          <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:0.6rem;">
            <div>
              <h2 class="section-title">Tapas de revistas</h2>
              <p class="section-subtitle">Ediciones semanales y mensuales de Argentina y el mundo (${list.length} publicaciones)</p>
            </div>
            <input id="revistas-search" class="input-field" style="min-width:0;flex:0 1 230px;" type="search" value="${esc(state.revistasQuery)}" placeholder="Buscar revista..." />
          </div>
          <div class="chips-scroll">
            ${cats
              .map(
                (c) => `<button class="chip ${state.revistasCategory === c.id ? 'active' : ''}" type="button" data-rev-cat="${c.id}">${esc(c.label)}</button>`
              )
              .join('')}
          </div>
        </div>
        <div class="panel-body">
          ${
            !list.length
              ? `<p style="margin:0;color:var(--color-text-secondary);font-size:var(--font-size-14);">No se encontraron revistas con ese filtro.</p>`
              : `<div class="tapas-grid">
                  ${list
                    .map(
                      (r) => `
                    <article class="tapa-card">
                      <a class="tapa-media" href="${esc(r.url)}" target="_blank" rel="noopener noreferrer" aria-label="Abrir edición de ${esc(r.name)}">
                        <div class="revista-cover cat-${esc(r.category)}">
                          <span class="revista-kicker">${esc(r.categoryLabel)}</span>
                          <div>
                            <h3 class="revista-cover-title">${esc(r.name)}</h3>
                            <p class="revista-cover-tag">${esc(r.tagline)}</p>
                          </div>
                          <div class="revista-cover-foot">
                            <span>${esc(r.frequency)}</span>
                            <span>Ver tapa →</span>
                          </div>
                        </div>
                      </a>
                      <div class="tapa-meta">
                        <div class="tapa-name" title="${esc(r.name)}">${esc(r.name)}</div>
                        <div class="tapa-foot">
                          <span>${esc(r.region)}</span>
                          <a href="${esc(r.url)}" target="_blank" rel="noopener noreferrer" class="tone-brand" style="display:inline-flex;align-items:center;gap:0.2rem;font-weight:600;">Abrir ${ICONS.ext}</a>
                        </div>
                      </div>
                    </article>`
                    )
                    .join('')}
                </div>`
          }
        </div>
      </div>`;

    document.getElementById('revistas-search')?.addEventListener('input', (e) => {
      const pos = e.target.selectionStart;
      state.revistasQuery = e.target.value;
      renderRevistasView();
      const el = document.getElementById('revistas-search');
      if (el) { el.focus(); el.setSelectionRange(pos, pos); }
    });
  }

  function renderVuelosCrucerosView() {
    const sec = document.getElementById('view-vuelos-cruceros');
    if (!sec) return;
    const { vuelos, cruceros, enlacesOficiales, isMockTodo } = state.vuelosCruceros;

    const filteredFlights = vuelos.filter((f) => {
      if (state.city === 'ushuaia' && state.flightAirport === 'all' && f.aeropuerto !== 'USH') return false;
      if (state.city === 'rio_grande' && state.flightAirport === 'all' && f.aeropuerto !== 'RGA') return false;
      if (state.flightAirport !== 'all' && f.aeropuerto !== state.flightAirport) return false;
      if (state.flightType !== 'all' && f.tipo !== state.flightType) return false;
      return true;
    });

    const showFlights = state.transportTab === 'all' || state.transportTab === 'vuelos';
    const showCruises = state.transportTab === 'all' || state.transportTab === 'cruceros';

    sec.innerHTML = `
      <div class="panel">
        <div class="panel-header" style="flex-direction:column;align-items:stretch;">
          <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:0.6rem;">
            <div>
              <h2 class="section-title">Vuelos y cruceros · Tierra del Fuego</h2>
              <p class="section-subtitle">Aeropuertos de Ushuaia (USH) y Río Grande (RGA) · Puerto de Ushuaia (DPP)</p>
            </div>
            <div style="display:flex;gap:0.35rem;flex-wrap:wrap;">
              <button class="tool-btn ${state.transportTab === 'all' ? 'active' : ''}" type="button" data-tr-tab="all">Todo</button>
              <button class="tool-btn ${state.transportTab === 'vuelos' ? 'active' : ''}" type="button" data-tr-tab="vuelos">Vuelos (${vuelos.length})</button>
              <button class="tool-btn ${state.transportTab === 'cruceros' ? 'active' : ''}" type="button" data-tr-tab="cruceros">Cruceros (${cruceros.length})</button>
            </div>
          </div>
          ${
            enlacesOficiales.length
              ? `<div style="display:flex;flex-wrap:wrap;gap:0.4rem;">
                  ${enlacesOficiales
                    .map(
                      (l) => `<a href="${esc(l.url)}" target="_blank" rel="noopener noreferrer" class="tool-btn">${ICONS.ext}<span>${esc(l.nombre)}</span></a>`
                    )
                    .join('')}
                </div>`
              : ''
          }
        </div>
        <div class="panel-body">
          ${
            showFlights
              ? `<div style="margin-bottom:${showCruises ? '1.35rem' : '0'};">
                  <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:0.5rem;margin-bottom:0.65rem;">
                    <h3 class="city-group-title" style="margin:0;">Vuelos TDF (USH / RGA)</h3>
                    <div style="display:flex;flex-wrap:wrap;gap:0.35rem;">
                      <button class="chip ${state.flightAirport === 'all' ? 'active' : ''}" type="button" data-fl-air="all">Todos</button>
                      <button class="chip ${state.flightAirport === 'USH' ? 'active' : ''}" type="button" data-fl-air="USH">Ushuaia (USH)</button>
                      <button class="chip ${state.flightAirport === 'RGA' ? 'active' : ''}" type="button" data-fl-air="RGA">Río Grande (RGA)</button>
                      <button class="chip ${state.flightType === 'all' ? 'active' : ''}" type="button" data-fl-type="all">Arribos y Partidas</button>
                      <button class="chip ${state.flightType === 'arribo' ? 'active' : ''}" type="button" data-fl-type="arribo">Arribos</button>
                      <button class="chip ${state.flightType === 'partida' ? 'active' : ''}" type="button" data-fl-type="partida">Partidas</button>
                    </div>
                  </div>
                  <div class="transport-grid">
                    ${filteredFlights
                      .map(
                        (f) => `
                      <div class="transport-card">
                        <div style="display:flex;align-items:center;justify-content:space-between;gap:0.5rem;">
                          <div style="font-size:var(--font-size-14);font-weight:700;" class="tabular-nums">${esc(f.vuelo)} · ${esc(f.aerolinea)}</div>
                          <span class="status-pill ${esc(f.severidad || 'info')}">${esc(f.estado)}</span>
                        </div>
                        <div style="font-size:var(--font-size-14);font-weight:600;color:var(--color-brand);">${esc(f.ruta)}</div>
                        <div class="meta-row tabular-nums" style="padding-top:0.4rem;border-top:1px solid var(--color-border-subtle);">
                          <span>${f.tipo === 'arribo' ? 'Arribo' : 'Partida'} · ${esc(f.aeropuerto)}</span>
                          <span>Horario: <strong>${esc(f.horario)} hs</strong></span>
                        </div>
                      </div>`
                      )
                      .join('')}
                  </div>
                </div>`
              : ''
          }
          ${
            showCruises
              ? `<div>
                  <div class="city-group-header">
                    <h3 class="city-group-title">Cruceros · Puerto de Ushuaia</h3>
                    <span class="tabular-nums" style="font-size:var(--font-size-12);color:var(--color-text-secondary);">${cruceros.length} buques en agenda</span>
                  </div>
                  <div class="transport-grid">
                    ${cruceros
                      .map(
                        (c) => `
                      <div class="transport-card">
                        <div style="display:flex;align-items:center;justify-content:space-between;gap:0.5rem;">
                          <div style="font-size:var(--font-size-14);font-weight:700;">${esc(c.buque)}</div>
                          <span class="status-pill ${esc(c.severidad || 'info')}">${esc(c.estado)}</span>
                        </div>
                        <div style="font-size:var(--font-size-12);color:var(--color-text-secondary);">${esc(c.naviera)} · ${esc(c.pasajeros)}</div>
                        <div style="font-size:var(--font-size-14);font-weight:600;color:var(--color-brand);">${esc(c.itinerario)}</div>
                        <div class="meta-row tabular-nums" style="padding-top:0.4rem;border-top:1px solid var(--color-border-subtle);">
                          <span>Arribo: ${esc(c.arribo)}</span>
                          <span>Zarpada: ${esc(c.zarpada)}</span>
                        </div>
                      </div>`
                      )
                      .join('')}
                  </div>
                </div>`
              : ''
          }
          ${
            isMockTodo
              ? `<p style="margin:0.85rem 0 0;font-size:var(--font-size-12);color:var(--color-text-secondary);">TODO: conectar API en vivo de Aeropuertos Argentina (USH/RGA) y DPP Ushuaia para actualizar horarios automáticamente. Los botones superiores abren los tableros oficiales en tiempo real.</p>`
              : ''
          }
        </div>
      </div>`;
  }

  function renderMediosView() {
    const sec = document.getElementById('view-medios');
    if (!sec) return;
    const formats = [
      { id: 'all', label: 'Todos' },
      { id: 'radio', label: 'Radios FM/AM' },
      { id: 'tv', label: 'TV y Streaming' },
      { id: 'portal', label: 'Portales Digitales' },
      { id: 'diario', label: 'Prensa Escrita' },
    ];
    const q = state.mediosQuery.trim().toLowerCase();
    const list = state.medios.filter((m) => {
      if (state.city !== 'all' && m.ciudad !== 'all' && m.ciudad !== state.city) return false;
      if (state.mediosFormat !== 'all' && m.formato !== state.mediosFormat) return false;
      if (q && !`${m.nombre} ${m.dial} ${m.ciudadLabel} ${m.descripcion}`.toLowerCase().includes(q)) return false;
      return true;
    });

    sec.innerHTML = `
      <div class="panel">
        <div class="panel-header" style="flex-direction:column;align-items:stretch;">
          <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:0.6rem;">
            <div>
              <h2 class="section-title">Medios de Tierra del Fuego · ${esc(CITY_LABELS[state.city])}</h2>
              <p class="section-subtitle">Radios, TV pública, portales digitales y prensa escrita (${list.length} medios)</p>
            </div>
            <input id="medios-search" class="input-field" style="min-width:0;flex:0 1 230px;" type="search" value="${esc(state.mediosQuery)}" placeholder="Buscar radio, canal o portal..." />
          </div>
          <div class="chips-scroll">
            ${formats
              .map(
                (f) => `<button class="chip ${state.mediosFormat === f.id ? 'active' : ''}" type="button" data-med-fmt="${f.id}">${esc(f.label)}</button>`
              )
              .join('')}
          </div>
        </div>
        <div class="panel-body">
          ${
            !list.length
              ? `<p style="margin:0;color:var(--color-text-secondary);font-size:var(--font-size-14);">No hay medios para el filtro seleccionado. Probá cambiar la ciudad en la franja superior o limpiar la búsqueda.</p>`
              : `<div class="medios-grid">
                  ${list
                    .map(
                      (m) => `
                    <article class="medio-card">
                      <div>
                        <div style="display:flex;align-items:center;justify-content:space-between;gap:0.45rem;margin-bottom:0.4rem;">
                          <span class="medio-badge">${esc(m.formatoLabel)}</span>
                          <span style="font-size:var(--font-size-12);color:var(--color-text-secondary);font-weight:600;">${esc(m.ciudadLabel)}</span>
                        </div>
                        <h3 style="margin:0;font-size:var(--font-size-16);font-weight:700;">${esc(m.nombre)}</h3>
                        <div style="font-size:var(--font-size-12);font-weight:600;color:var(--color-accent);margin-top:0.15rem;">${esc(m.dial)}</div>
                        <p style="margin:0.4rem 0 0;font-size:var(--font-size-12);color:var(--color-text-secondary);">${esc(m.descripcion)}</p>
                      </div>
                      <div style="padding-top:0.5rem;border-top:1px solid var(--color-border-subtle);display:flex;justify-content:flex-end;">
                        <a href="${esc(m.url)}" target="_blank" rel="noopener noreferrer" class="tool-btn primary">Ir al medio ${ICONS.ext}</a>
                      </div>
                    </article>`
                    )
                    .join('')}
                </div>`
          }
        </div>
      </div>`;

    document.getElementById('medios-search')?.addEventListener('input', (e) => {
      const pos = e.target.selectionStart;
      state.mediosQuery = e.target.value;
      renderMediosView();
      const el = document.getElementById('medios-search');
      if (el) { el.focus(); el.setSelectionRange(pos, pos); }
    });
  }

  function renderSavedView() {
    const sec = document.getElementById('view-saved');
    const savedList = state.rawArticles
      .filter((a) => state.savedIds.has(a.id))
      .map((a) => ({ ...a, cleanTitle: toSentenceCase(a.titulo), cleanBajada: cleanText(a.bajada || '') }));

    sec.innerHTML = `
      <div class="panel">
        <div class="panel-header">
          <div>
            <h2 class="section-title">Leer más tarde (${savedList.length})</h2>
            <p class="section-subtitle">Notas guardadas para leer después y organizar en tus carpetas</p>
          </div>
          <button id="btn-back-home-saved" class="tool-btn" type="button">Volver a portada</button>
        </div>
        <div class="panel-body">
          ${
            !savedList.length
              ? `<p style="color:var(--color-text-secondary);font-size:var(--font-size-14);">Todavía no guardaste notas. Tocá el ícono de marcador en cualquier noticia.</p>`
              : `<div style="display:flex;flex-direction:column;gap:0.65rem;">
                  ${savedList
                    .map(
                      (a) => `
                    <article class="compact-card" data-open-id="${esc(a.id)}">
                      <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:0.65rem;">
                        <div style="min-width:0;flex:1 1 200px;">
                          <h3 class="compact-title">${esc(a.cleanTitle)}</h3>
                          <p style="margin:0.25rem 0 0;font-size:var(--font-size-12);color:var(--color-text-secondary);">${esc(a.fuente)} · ${esc(formatCompactTime(a.fecha))}</p>
                        </div>
                        <button class="tool-btn tone-critical" type="button" data-save-id="${esc(a.id)}">Quitar</button>
                      </div>
                    </article>`
                    )
                    .join('')}
                </div>`
          }
        </div>
      </div>`;

    document.getElementById('btn-back-home-saved')?.addEventListener('click', () => setView('dashboard'));
  }

  function renderDirectoryView() {
    const sec = document.getElementById('view-directory');
    const q = state.directoryQuery.trim().toLowerCase();
    const groups = new Map();

    for (const f of state.directory) {
      if (q && !`${f.nombre} ${f.ciudad} ${f.categoria}`.toLowerCase().includes(q)) continue;
      const key = state.directoryGroupBy === 'city' ? f.ciudad : (CATEGORIES.find((c) => c.id === f.categoria)?.label || f.categoria);
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(f);
    }

    sec.innerHTML = `
      <div class="panel">
        <div class="panel-header">
          <div>
            <h2 class="section-title">Directorio de Fuentes (${state.directory.length})</h2>
            <p class="section-subtitle">Medios locales, organismos oficiales, nacionales e internacionales</p>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:0.4rem;align-items:center;">
            <button id="dir-group-city" class="tool-btn ${state.directoryGroupBy === 'city' ? 'active' : ''}" type="button">Por ciudad</button>
            <button id="dir-group-cat" class="tool-btn ${state.directoryGroupBy === 'category' ? 'active' : ''}" type="button">Por categoría</button>
            <input id="dir-search" class="input-field" style="min-width:0;flex:1 1 160px;" type="search" value="${esc(state.directoryQuery)}" placeholder="Buscar fuente..." />
            <button id="btn-back-home-dir" class="tool-btn" type="button">Portada</button>
          </div>
        </div>
        <div class="panel-body">
          ${Array.from(groups.entries())
            .map(
              ([label, items]) => `
            <div style="margin-bottom:1.1rem;">
              <div class="city-group-header">
                <h3 class="city-group-title">${esc(label)}</h3>
                <span class="tabular-nums" style="font-size:var(--font-size-12);color:var(--color-text-secondary);">${items.length} fuentes</span>
              </div>
              <div class="directory-grid">
                ${items
                  .map(
                    (f) => `
                  <div class="mini-box" style="justify-content:space-between;align-items:center;">
                    <div style="min-width:0;">
                      <div style="font-size:var(--font-size-14);font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(f.nombre)}</div>
                      <div style="font-size:var(--font-size-12);color:var(--color-text-secondary);">${esc(f.tipo)} · ${esc(f.ciudad)}</div>
                    </div>
                    <a href="${esc(f.url)}" target="_blank" rel="noopener noreferrer" class="tool-btn" aria-label="Abrir ${esc(f.nombre)}">${ICONS.ext}</a>
                  </div>`
                  )
                  .join('')}
              </div>
            </div>`
            )
            .join('')}
        </div>
      </div>`;

    document.getElementById('dir-group-city')?.addEventListener('click', () => { state.directoryGroupBy = 'city'; renderDirectoryView(); });
    document.getElementById('dir-group-cat')?.addEventListener('click', () => { state.directoryGroupBy = 'category'; renderDirectoryView(); });
    document.getElementById('dir-search')?.addEventListener('input', (e) => { state.directoryQuery = e.target.value; renderDirectoryView(); });
    document.getElementById('btn-back-home-dir')?.addEventListener('click', () => setView('dashboard'));
  }

  /* ========================================================================
     Modales: Lector + Búsqueda Global Histórica
     ======================================================================== */
  function openReader(id) {
    const art = state.rawArticles.find((a) => a.id === id);
    if (!art) return;
    state.activeReaderId = id;
    const saved = state.savedIds.has(id);
    document.getElementById('reader-meta-top').textContent = `${art.fuente || 'Alfa y Omega Noticias'} · ${formatHour(art.fecha)}`;
    document.getElementById('reader-save-btn').textContent = saved ? 'Guardada' : 'Guardar';
    document.getElementById('reader-save-btn').classList.toggle('active', saved);

    const folderChips = state.folders
      .map((f) => {
        const assigned = f.articleIds.includes(id);
        return `<button class="chip folder ${assigned ? 'active' : ''}" type="button" data-assign-folder="${esc(f.id)}" data-art-id="${esc(id)}">${ICONS.folder}<span>${esc(f.name)}</span></button>`;
      })
      .join('');

    document.getElementById('reader-body').innerHTML = `
      <h1 id="reader-title" style="margin:0 0 0.6rem;font-size:clamp(1.2rem,4.5vw,1.5rem);font-weight:700;line-height:1.3;overflow-wrap:anywhere;">${esc(toSentenceCase(art.titulo))}</h1>
      <p style="margin:0 0 1rem;font-size:var(--font-size-16);color:var(--color-text-secondary);">${esc(cleanText(art.bajada || ''))}</p>
      <div style="margin-bottom:1rem;padding:0.75rem 0;border-top:1px solid var(--color-border-subtle);border-bottom:1px solid var(--color-border-subtle);font-size:var(--font-size-12);color:var(--color-text-secondary);">
        Por <strong>${esc(art.autor || 'Redacción')}</strong> · ${esc(CITY_LABELS[art.ciudad || 'all'])}
      </div>
      ${(art.contenido || []).map((p) => `<p style="margin:0 0 0.9rem;line-height:1.65;">${esc(cleanText(p))}</p>`).join('')}
      <div style="margin-top:1.2rem;padding-top:0.85rem;border-top:1px solid var(--color-border-subtle);display:flex;flex-wrap:wrap;align-items:center;gap:0.4rem;">
        <span style="font-size:var(--font-size-12);font-weight:600;color:var(--color-text-secondary);">Carpetas:</span>
        ${folderChips}
      </div>`;

    document.getElementById('modal-reader').hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function closeReader() {
    document.getElementById('modal-reader').hidden = true;
    document.body.style.overflow = '';
    state.activeReaderId = null;
  }

  function openGlobalSearch() {
    document.getElementById('modal-search').hidden = false;
    document.body.style.overflow = 'hidden';
    renderGlobalSearchResults();
    setTimeout(() => document.getElementById('global-search-input')?.focus(), 30);
  }

  function closeGlobalSearch() {
    document.getElementById('modal-search').hidden = true;
    document.body.style.overflow = '';
  }

  function renderGlobalSearchResults() {
    const q = (document.getElementById('global-search-input')?.value || '').trim().toLowerCase();
    const incArch = document.getElementById('global-search-archived')?.checked !== false;
    const maxAgeMs = ARTICLE_ARCHIVE_DAYS * 24 * 60 * 60 * 1000;

    const results = state.rawArticles.filter((a) => {
      const ms = new Date(a.fecha).getTime();
      const isOld = !Number.isNaN(ms) && state.nowMs - ms > maxAgeMs;
      if (!incArch && isOld) return false;
      if (!q) return true;
      return cleanText(`${a.titulo} ${a.bajada || ''} ${a.fuente || ''}`).toLowerCase().includes(q);
    });

    document.getElementById('global-search-count').textContent = `${results.length} de ${state.rawArticles.length} notas`;
    document.getElementById('global-search-results').innerHTML = results.length
      ? `<ul class="text-list">${results
          .map((a) => {
            const ms = new Date(a.fecha).getTime();
            const isOld = !Number.isNaN(ms) && state.nowMs - ms > maxAgeMs;
            return `<li class="text-list-row" data-open-search-id="${esc(a.id)}">
              <div>
                <div style="font-size:var(--font-size-14);font-weight:600;">${esc(toSentenceCase(a.titulo))}</div>
                <div style="font-size:var(--font-size-12);color:var(--color-text-secondary);">${esc(a.fuente)} · ${esc(formatCompactTime(a.fecha))}${isOld ? ' · Archivo histórico (>30d)' : ''}</div>
              </div>
            </li>`;
          })
          .join('')}</ul>`
      : `<p style="padding:1.5rem;text-align:center;color:var(--color-text-secondary);">Sin resultados para "${esc(q)}".</p>`;
  }

  /* ========================================================================
     Geolocalización automática + Eventos
     ======================================================================== */
  function detectCityByGps(isAuto = false) {
    if (!('geolocation' in navigator)) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude: lat, longitude: lon } = pos.coords;
        if (lat <= -52.2 && lat >= -56.2 && lon <= -63.0 && lon >= -71.0) {
          state.city = lat > -54.15 ? 'rio_grande' : lat >= -54.65 ? 'tolhuin' : 'ushuaia';
          state.locationSource = 'auto';
          renderAll();
        } else if (!isAuto) {
          showToast('Ubicación fuera de TDF · mostrando toda la provincia');
        }
      },
      () => {
        if (!isAuto) showToast('No se pudo obtener ubicación; usá el selector manual');
      },
      { timeout: 6000 }
    );
  }

  function updateThemeAndFontLabels() {
    const scale = document.documentElement.getAttribute('data-font-scale') || 'normal';
    const labels = { compact: 'A-', normal: 'A', large: 'A+', xlarge: 'A++' };
    document.getElementById('font-scale-label').textContent = labels[scale] || 'A';
  }

  function bindEvents() {
    document.getElementById('btn-sidebar-toggle')?.addEventListener('click', () => {
      if (state.sidebarOpen) closeSidebar();
      else openSidebar();
    });
    document.getElementById('btn-sidebar-close')?.addEventListener('click', closeSidebar);
    document.getElementById('sidebar-backdrop')?.addEventListener('click', closeSidebar);

    document.getElementById('brand-home').addEventListener('click', (e) => {
      e.preventDefault();
      state.activeFolderId = null;
      setView('dashboard');
    });

    document.getElementById('btn-global-search').addEventListener('click', openGlobalSearch);
    document.getElementById('global-search-close').addEventListener('click', closeGlobalSearch);
    document.getElementById('global-search-input').addEventListener('input', renderGlobalSearchResults);
    document.getElementById('global-search-archived').addEventListener('change', renderGlobalSearchResults);

    document.getElementById('btn-nav-saved').addEventListener('click', () => {
      setView(state.view === 'saved' ? 'dashboard' : 'saved');
    });

    document.getElementById('btn-nav-directory').addEventListener('click', () => {
      setView(state.view === 'directory' ? 'dashboard' : 'directory');
    });

    window.addEventListener('hashchange', () => {
      setView(resolveViewFromHash(), { scrollTop: false, updateHash: false });
    });

    document.getElementById('btn-font-scale').addEventListener('click', () => {
      const order = ['compact', 'normal', 'large', 'xlarge'];
      const curr = document.documentElement.getAttribute('data-font-scale') || 'normal';
      const next = order[(order.indexOf(curr) + 1) % order.length];
      document.documentElement.setAttribute('data-font-scale', next);
      localStorage.setItem(KEYS.fontScale, next);
      updateThemeAndFontLabels();
    });

    document.getElementById('btn-theme-toggle').addEventListener('click', () => {
      const curr = document.documentElement.getAttribute('data-theme') || 'light';
      const next = curr === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      localStorage.setItem(KEYS.theme, next);
    });

    document.getElementById('btn-geolocate').addEventListener('click', () => detectCityByGps(false));

    document.getElementById('city-selector').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-city]');
      if (!btn) return;
      state.city = btn.dataset.city;
      state.locationSource = 'manual';
      localStorage.setItem(KEYS.city, state.city);
      renderAll();
    });

    document.getElementById('ind-road').addEventListener('click', () => {
      state.roadsExpanded = true;
      setView('weather-alerts', { scrollTop: false });
      setTimeout(() => {
        document.getElementById('estado-rutas-tdf')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 40);
    });

    document.getElementById('ind-alert').addEventListener('click', () => {
      state.statusDrawer = state.statusDrawer === 'alerts' ? 'none' : 'alerts';
      renderStatusDrawer();
    });

    document.getElementById('btn-sidebar-folders-toggle')?.addEventListener('click', () => {
      state.foldersSubmenuOpen = !state.foldersSubmenuOpen;
      renderSidebarFolders();
    });

    document.getElementById('folder-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('folder-name-input').value.trim();
      const kwRaw = document.getElementById('folder-kw-input').value;
      if (!name) return;
      const folder = {
        id: `f-${Date.now()}`,
        name,
        keywords: kwRaw.split(',').map((k) => k.trim().toLowerCase()).filter(Boolean),
        articleIds: [],
      };
      state.folders.push(folder);
      localStorage.setItem(KEYS.folders, JSON.stringify(state.folders));
      document.getElementById('folder-name-input').value = '';
      document.getElementById('folder-kw-input').value = '';
      document.getElementById('folder-form').hidden = true;
      state.foldersSubmenuOpen = true;
      state.activeFolderId = folder.id;
      showToast(`Carpeta "${name}" creada`);
      setView('feed');
    });

    document.getElementById('btn-cancel-folder-form')?.addEventListener('click', () => {
      const form = document.getElementById('folder-form');
      if (form) form.hidden = true;
    });

    document.getElementById('reader-close-btn').addEventListener('click', closeReader);
    document.getElementById('modal-reader').addEventListener('click', (e) => { if (e.target.id === 'modal-reader') closeReader(); });
    document.getElementById('modal-search').addEventListener('click', (e) => { if (e.target.id === 'modal-search') closeGlobalSearch(); });
    document.getElementById('tapa-modal-close')?.addEventListener('click', closeTapaModal);
    document.getElementById('modal-tapa')?.addEventListener('click', (e) => { if (e.target.id === 'modal-tapa') closeTapaModal(); });

    document.getElementById('reader-save-btn').addEventListener('click', () => {
      if (!state.activeReaderId) return;
      toggleSave(state.activeReaderId);
      openReader(state.activeReaderId);
    });

    document.getElementById('reader-share-btn').addEventListener('click', async () => {
      try {
        if (navigator.clipboard) {
          await navigator.clipboard.writeText(window.location.href);
          showToast('Enlace copiado');
        }
      } catch {
        showToast('No se pudo copiar');
      }
    });

    document.addEventListener('click', (e) => {
      const navBtn = e.target.closest('[data-nav]');
      if (navBtn) {
        if (navBtn.dataset.nav === 'feed') {
          state.activeFolderId = null;
        }
        setView(navBtn.dataset.nav);
        return;
      }
      const catBtn = e.target.closest('[data-cat]');
      if (catBtn) {
        state.activeFolderId = null;
        state.category = catBtn.dataset.cat;
        localStorage.setItem(KEYS.category, state.category);
        if (state.view === 'dashboard') {
          setView('feed', { scrollTop: false });
        } else {
          renderAll();
        }
        return;
      }
      const delFolderBtn = e.target.closest('[data-delete-folder]');
      if (delFolderBtn) {
        e.stopPropagation();
        if (state.folders.length <= MIN_FOLDERS) {
          showToast(`Debe mantenerse un mínimo de ${MIN_FOLDERS} carpetas`);
          return;
        }
        const fid = delFolderBtn.dataset.deleteFolder;
        state.folders = state.folders.filter((f) => f.id !== fid);
        if (state.activeFolderId === fid) state.activeFolderId = null;
        localStorage.setItem(KEYS.folders, JSON.stringify(state.folders));
        showToast('Carpeta eliminada');
        renderAll();
        return;
      }
      const folderBtn = e.target.closest('[data-folder]');
      if (folderBtn) {
        const fid = folderBtn.dataset.folder;
        state.activeFolderId = state.activeFolderId === fid && state.view === 'feed' ? null : fid;
        setView('feed');
        return;
      }
      if (e.target.closest('#btn-toggle-folder-form')) {
        const form = document.getElementById('folder-form');
        if (form) {
          form.hidden = !form.hidden;
          if (!form.hidden) {
            setTimeout(() => document.getElementById('folder-name-input')?.focus(), 30);
          }
        }
        return;
      }
      const tapaCat = e.target.closest('[data-tapas-cat]');
      if (tapaCat) {
        state.tapasCategory = tapaCat.dataset.tapasCat;
        renderTapasView();
        return;
      }
      const tapaDay = e.target.closest('[data-tapas-day]');
      if (tapaDay) {
        state.tapasDayOffset = Number(tapaDay.dataset.tapasDay) || 0;
        renderTapasView();
        return;
      }
      const tapaTrigger = e.target.closest('[data-tapa-id]');
      if (tapaTrigger) {
        const item = state.tapas.find((d) => d.id === tapaTrigger.dataset.tapaId);
        if (item) {
          const imgEl = tapaTrigger.querySelector('img.tapa-img');
          const dateInfo = getArgentinaDateParts(state.tapasDayOffset);
          openTapaModal(item, imgEl ? imgEl.currentSrc || imgEl.src : null, dateInfo.formatted);
        }
        return;
      }
      const revCat = e.target.closest('[data-rev-cat]');
      if (revCat) {
        state.revistasCategory = revCat.dataset.revCat;
        renderRevistasView();
        return;
      }
      const trTab = e.target.closest('[data-tr-tab]');
      if (trTab) {
        state.transportTab = trTab.dataset.trTab;
        renderVuelosCrucerosView();
        return;
      }
      const flAir = e.target.closest('[data-fl-air]');
      if (flAir) {
        state.flightAirport = flAir.dataset.flAir;
        renderVuelosCrucerosView();
        return;
      }
      const flType = e.target.closest('[data-fl-type]');
      if (flType) {
        state.flightType = flType.dataset.flType;
        renderVuelosCrucerosView();
        return;
      }
      const medFmt = e.target.closest('[data-med-fmt]');
      if (medFmt) {
        state.mediosFormat = medFmt.dataset.medFmt;
        renderMediosView();
        return;
      }
      const latestCat = e.target.closest('[data-latest-cat]');
      if (latestCat) {
        state.latestCat = latestCat.dataset.latestCat;
        state.latestPage = 1;
        renderLatestPaginated();
        return;
      }
      const socAcc = e.target.closest('[data-social-acc]');
      if (socAcc) {
        state.socialAccount = socAcc.dataset.socialAcc;
        state.socialPage = 1;
        renderSocialTabs();
        return;
      }
      const edBtn = e.target.closest('[data-ed-id]');
      if (edBtn) {
        state.editorialDecisions[edBtn.dataset.edId] = edBtn.dataset.edAct;
        localStorage.setItem(KEYS.editorial, JSON.stringify(state.editorialDecisions));
        showToast('Decisión editorial aplicada');
        renderAll();
        return;
      }
      const assignBtn = e.target.closest('[data-assign-folder]');
      if (assignBtn) {
        const fid = assignBtn.dataset.assignFolder;
        const aid = assignBtn.dataset.artId;
        state.folders = state.folders.map((f) => {
          if (f.id !== fid) return f;
          const has = f.articleIds.includes(aid);
          return { ...f, articleIds: has ? f.articleIds.filter((x) => x !== aid) : [aid, ...f.articleIds] };
        });
        localStorage.setItem(KEYS.folders, JSON.stringify(state.folders));
        renderAll();
        openReader(aid);
        return;
      }
      const saveBtn = e.target.closest('[data-save-id]');
      if (saveBtn) {
        e.stopPropagation();
        toggleSave(saveBtn.dataset.saveId);
        return;
      }
      const openSearch = e.target.closest('[data-open-search-id]');
      if (openSearch) {
        closeGlobalSearch();
        openReader(openSearch.dataset.openSearchId);
        return;
      }
      const openCard = e.target.closest('[data-open-id]');
      if (openCard) {
        openReader(openCard.dataset.openId);
      }
    });

    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        openGlobalSearch();
      } else if (e.key === 'Escape') {
        closeSidebar();
        closeTapaModal();
        closeReader();
        closeGlobalSearch();
      }
    });
  }

  function toggleSave(id) {
    if (state.savedIds.has(id)) {
      state.savedIds.delete(id);
      showToast('Quitada de Leer más tarde');
    } else {
      state.savedIds.add(id);
      showToast('Guardada en Leer más tarde');
    }
    localStorage.setItem(KEYS.saved, JSON.stringify([...state.savedIds]));
    renderAll();
  }

  /* ========================================================================
     Inicialización
     ======================================================================== */
  function restoreState() {
    try {
      const savedCity = localStorage.getItem(KEYS.city);
      if (savedCity && ['all', 'ushuaia', 'rio_grande', 'tolhuin'].includes(savedCity)) {
        state.city = savedCity;
        state.locationSource = 'manual';
      } else {
        detectCityByGps(true);
      }
      const savedCat = localStorage.getItem(KEYS.category);
      if (savedCat) state.category = savedCat;
      state.savedIds = new Set(JSON.parse(localStorage.getItem(KEYS.saved) || '[]'));
      const savedFolders = JSON.parse(localStorage.getItem(KEYS.folders) || 'null');
      let hydratedFolders = Array.isArray(savedFolders) ? savedFolders.filter((f) => f && f.id && f.name) : [];
      if (hydratedFolders.length < MIN_FOLDERS) {
        for (const def of DEFAULT_FOLDERS) {
          if (hydratedFolders.length >= MIN_FOLDERS) break;
          if (!hydratedFolders.some((f) => f.id === def.id || f.name.toLowerCase() === def.name.toLowerCase())) {
            hydratedFolders.push({ ...def, keywords: [...def.keywords], articleIds: [...def.articleIds] });
          }
        }
      }
      state.folders = hydratedFolders;
      state.editorialDecisions = JSON.parse(localStorage.getItem(KEYS.editorial) || '{}');
      const savedPush = JSON.parse(localStorage.getItem(KEYS.push) || 'null');
      state.pushEnabled = Boolean(savedPush?.enabled);
      state.newsletter = JSON.parse(localStorage.getItem(KEYS.newsletter) || 'null');
    } catch {
      state.folders = DEFAULT_FOLDERS;
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    restoreState();
    state.view = resolveViewFromHash();
    updateThemeAndFontLabels();
    bindEvents();
    syncAllData();

    // Reloj cada 60 s para expiración TTL automática y sincronización programada cada 10 min
    setInterval(() => {
      state.nowMs = Date.now();
      renderAll();
    }, 60 * 1000);

    setInterval(() => {
      syncAllData();
    }, 10 * 60 * 1000);
  });
})();
