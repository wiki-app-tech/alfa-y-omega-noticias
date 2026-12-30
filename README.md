# Alfa y Omega Noticias — Información al día

Portal informativo de Tierra del Fuego (Ushuaia, Río Grande y Tolhuin) publicado en **GitHub Pages**.

- **Sitio en vivo:** https://wiki-app-tech.github.io/alfa-y-omega-noticias/

## Funcionalidades implementadas (Fases 1 a 4)

### Fase 1 — Jerarquía y alertas
- **Módulo unificado de Estado de Rutas TDF** (`data/rutas.json`): consolida Ruta Nacional 3 (Vialidad Nacional) y Red Provincial (Vialidad Provincial TDF).
- **Franja fija (sticky) con 3 indicadores simultáneos:** estado de ruta, alerta activa de Defensa Civil (o *"Sin alertas"*) y farmacia de turno de la ciudad activa.
- **Alertas en 3 niveles:** Crítico (rojo, banner no descartable), Precaución (ámbar, chip persistente en la franja sticky) e Informativo (verde azulado, tarjeta del feed sin badge), todas con organismo emisor, hora de última sincronización y TTL configurable con archivado automático.
- **Filtro por ciudad** (*Ushuaia*, *Río Grande*, *Tolhuin*, *Toda TDF*) con detección automática por GPS del navegador y selector manual como fallback.
- **Farmacia de turno resiliente:** manejo explícito de carga y error con botón **Reintentar** (`data/farmacias.json`).

### Fase 2 — Identidad visual y jerarquía de lectura
- **Tokens CSS** (`styles.css`): `#1B4965` (azul austral), `#5FA8D3` (celeste glaciar), `#C0392B`, `#E8A33D`, `#2A9D8F`, `#FAFAF8` / `#10161C`, `#1A1F24`, `#6B7280`; Inter en 3 pesos (`400 / 600 / 700`) y escala `24/20/16/14/12 px`; ícono monolineal 32px (`assets/favicon.svg`) e íconos lineales `1.5px` sin emojis.
- **Feed en 3 niveles:** Destacada por franja horaria (`20–24 px`), Local TDF agrupada por ciudad y cables nacionales/internacionales en lista de solo texto colapsada bajo **"Otras noticias"**.
- **Metadatos limpios:** hashtags eliminados, `Fuente · hora` compacto y secundario.
- **Módulo único de Redes Sociales** (`data/redes.json`) con pestañas por cuenta y autoplay desactivado por defecto.
- **Tabla paginada de "Últimas noticias"** con filtro visible por categoría.

### Fase 3 — Automatizaciones
- **Clasificación automática** por categoría y palabras clave de urgencia (`"alerta"`, `"corte"`, `"ráfagas"`, `"obligatorio"`) con **confirmación editorial** antes de publicar una candidata como crítica.
- **Deduplicación multi-fuente** por fingerprint de texto y similitud Jaccard, agrupando fuentes en una sola tarjeta.
- **Notificaciones push segmentadas por ciudad** solo para alertas críticas confirmadas (máx. 1 cada 30 min salvo emergencia real).
- **Resumen del día** automático al abrir el sitio (notas locales + rutas + clima en vivo vía Open-Meteo).
- **Sincronización periódica** mostrando última sincronización exitosa por fuente y **archivado automático** de notas `> 30 días` y alertas vencidas.

### Fase 4 — Funciones avanzadas (Inoreader)
- **Carpetas / etiquetas personalizadas** (*Mi barrio*, *Trabajo*, *Seguridad* + creación/eliminación y reglas por palabras clave).
- **Búsqueda global histórica** (`Ctrl+K`) sobre todo el archivo incluyendo notas `> 30 días`.
- **Guardar / Leer más tarde** con contador de pendientes y vista dedicada.
- **Modo oscuro completo** y **tamaño de fuente global ajustable** (`A- / A / A+ / A++`).
- **Alta de newsletter por email** con frecuencia configurable.
- **Directorio navegable de fuentes** (`data/fuentes.json`) agrupable por ciudad o categoría.

## Puntos `TODO` para conectar APIs en vivo
- `data/rutas.json`: conectar feed/API oficial de Vialidad Nacional y Vialidad Provincial TDF.
- `data/farmacias.json`: conectar API oficial de Colegios de Farmacéuticos de TDF.
- `data/alertas.json`: conectar feed CAP oficial del SMN y partes de Defensa Civil TDF vía proxy CORS / GitHub Actions.
- Newsletter: conectar proveedor de envío real (Resend / Brevo / Cloudflare Email Service).
