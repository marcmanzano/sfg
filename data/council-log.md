# Acta del Consejo de Ganxons (Gemini + Claude)

Registro automático de las auditorías cada 48 horas sobre `ganxons.com` (`marcmanzano/sfg`): hallazgos de Gemini y Claude, decisiones por consenso (mejorar, añadir, quitar) y verificación antes de publicar en `main`.

---

## 2027-01-01 · Sesión 3 (RTL/Modo Oscuro/Agenda/A11y, JSON-LD `Event` + `SearchAction`, Pipeline por Déficit y Puerta CI)

- **Consejo:** 2 auditores independientes (`gemini-auditor` + `claude-auditor`, ejecutados mediante `define_subagent`/`invoke_subagent` con el modelo heredado del entorno al no estar disponibles la herramienta `swarm` ni modelos Claude en esta sesión).
- **Estado previo:** Últimos 8 workflows de GitHub Actions en `main` (`7e02620`) en verde (`2026-12-31`: `written: 3, translated: 31, errors: 0`), `43` artículos en los 11 idiomas (`473` en total, `0` traducciones faltantes, `0` fugas de escritura ajena), pero la rama previa `council/2026-12-30` seguía sin fusionar en `main`; persistía el desequilibrio de categorías (`stay: 1`, `live: 3`, `news: 3` frente a `history: 8`, `guides: 7`), 7 guías citaban artículos de Wikipedia de otros municipios (`Girona`, `Mataró`, `Catedral de Girona`, `Corona d'Aragó`, `Llagostera`, `Sant Benet de Bages`, `Solidaritat Catalana`), la portada devolvía la agenda al `2026-12-26` de forma prematura (`EV.length - 3`), `sea` mostraba `ametller.webp` con `og:image` de `sea.webp` y pie en catalán, las olas SVG tenían contraste nulo en modo oscuro y `.mom` fallaba en RTL árabe.

### Hallazgos clave
- **Auditor UX/SEO (`gemini-auditor`):** `.github/workflows/deploy.yml` hacía `commit` y `push` a `main` antes de `npm run build`; `astro.config.mjs` estampaba `lastmod = new Date()` en todo el sitemap; `BaseLayout.astro` precargaba `tex-gyre-heros.woff2` también en `ar`/`zh`/`ja` y emitía `canonical`/`hreflang` contradictorios en `404.astro` y artículos de respaldo; `index.astro` sufría salto de hidratación en `[data-v="dia"]` y en el acordeón `.mom`; faltaba `SearchAction` en `WebSite` JSON-LD y sobraban referencias temporales (`25 de desembre`, `finals de desembre`) en guías evergreen.
- **Auditor escéptico (`claude-auditor`):** Regresión en `sea` (`[category]/index.astro` vs `photos.json`); salto prematuro de la Agenda en `index.astro:453` (`EV.length - 3` oculta eventos del 14 y 20 de marzo), píldora `.hh` vacía en SSR y falta de `<bdi dir="ltr">` en `.dest .lu` y exposiciones; rotura de ligaduras cursivas en `ar` por `letter-spacing` negativo en `.ht`/`.fe`/`.ver`/`.ir`; contraste nulo de `footer-wave.svg` y `sea-wave.svg` en modo oscuro; `OTHER_TOWN_WIKI` demasiado permisivo en `sources.mjs`; ausencias en `EVERGREEN` (`stay` y `sea`), falta de retry por truncado en `translateOne()` y `privacy.md`/`llms.txt.ts` desalineados con V6.

### Decisiones por consenso (3 paquetes acotados; se difieren `.ics` por fila y la hidratación en vivo de `WindCompass` a un ciclo con QA visual en navegador)
- **Mejorado:**
  - **UX V6, Modo Oscuro, RTL/Bidi, SEO y A11y:**
    - `src/data/photos.json`, `src/pages/[lang]/[category]/index.astro`: unificada `sea` en `/images/v6/ametller.webp?v=hd2` (`Angela Llop, CC BY-SA 2.0`, `2200×1467`) como fuente única para hero, `og:image` y créditos, eliminando la rama especial `category === 'sea'`.
    - `src/components/WaveArt.astro`, `src/components/Footer.astro`, `src/pages/[lang]/a/[slug].astro`: unificadas las olas decorativas en un SVG inline `currentColor` (`var(--sea)` en modo oscuro en `.ola` y `var(--footer-ink)` en el pie).
    - `src/pages/[lang]/index.astro`, `src/styles/global.css`, `src/lib/content.ts`: corregido el carrusel móvil `.mom` en RTL (`getBoundingClientRect()` + `scrollBy`), transición `.mom` diferida a `data-ready="true"`, `inset-inline: -6px` en `.hoy > .pp`, corregido el corte `EV.length - 1`, alineado el SSR de Agenda y `[data-v="dia"]`, `<bdi dir="ltr">` en horarios/fechas de `.dest`/`.filas`/exposiciones, y `letter-spacing: 0 !important` en `html[lang='ar'] *:not(bdi[dir='ltr'])`.
    - `src/layouts/BaseLayout.astro`, `src/components/Header.astro`, `src/components/SearchModal.astro`, `src/pages/404.astro`, `src/pages/index.astro`, `astro.config.mjs`: enlace `.skip-link`, precarga condicional de `tex-gyre-heros.woff2` (`!scriptFontHref`), supresión de `canonical`/`hreflang` en `noindex` y de `hreflang` en `isFallback`, los 11 idiomas en `404.astro`, `lang="en"` y `color-scheme` en la portada raíz, trampa de foco `Tab`/`Shift+Tab` + retorno de foco en `#mobile-menu` y `#search-modal`, `.tool-btn` de `44×44px`, `role="tab"` en filtros de búsqueda, contraste de `.search-keys`, `aria-label` localizado en migas de pan y eliminación del `lastmod` global en `astro.config.mjs`.
  - **Higiene Legal y de Contenidos:** actualizadas `src/content/pages/{ca,es,en}/privacy.md`, `{ca,en}/ai-disclosure.md` (con `sourceHash` alineado) y `src/pages/llms.txt.ts` eliminando fuentes inexistentes (`Cultura Guíxols`, `Ràdio Sant Feliu`); limpiadas citas ajenas de Wikipedia en 7 guías (77 archivos en los 11 idiomas) y corregidas erratas (`cal portar`, `Té`, `gambes`, fechas de diciembre en `ca/48-hores` y `ca/amb-nens`, y `نزول السلالم` en `ar/cales`).
  - **Fiabilidad del Pipeline (`scripts/pipeline/*.mjs`):** ordenación de `EVERGREEN` por déficit de categoría y visibilidad en `planPrompt()`, filtro `LOCAL_WIKI_ALLOW` solo sobre título, `OTHER_TOWN_WIKI` ampliado, extractos reales de webs oficiales, cota de fechas futuras en RSS, omisión de `today` en prompts evergreen, soporte PNG/WebP + consulta de respaldo + `imageAlt` alineado en `images.mjs`, y reintento por truncado + control de `imageAlt` en `daily.mjs`.
- **Añadido:**
  - `src/lib/seo.ts`: `SearchAction` en `WebSite` JSON-LD y `Event` JSON-LD en `/[lang]/events/` para eventos próximos con `Offer` numérico y huso horario `Europe/Madrid`.
  - `scripts/pipeline/config.mjs`: 16 nuevos temas evergreen verificados en categorías deficitarias (`stay`, `sea`, `live`, `eat`).
  - `scripts/validate-content.mjs` + `.github/workflows/deploy.yml`: validador sin dependencias externas ejecutado junto a `npm run build` **antes** de `Commit new content`.
- **Eliminado / Simplificado:**
  - Eliminados los SVG duplicados `public/images/v6/icons/footer-wave.svg` y `sea-wave.svg`.
  - Eliminados `'mercado'` (`2026-12-27`) de `AGENDA_EVENTS`, `ui.localTime` en los 11 idiomas, variables CSS sin uso en `src/styles/global.css`, variantes `'lead'`/`'compact'` en `ArticleCard.astro` y helper duplicado `compactShortDate`.

### Verificación
- ✅ `node --check scripts/pipeline/*.mjs scripts/validate-content.mjs astro.config.mjs`: 0 errores de sintaxis.
- ✅ `node scripts/validate-content.mjs`: aprobado (`43` artículos × `11` locales, `3` páginas × `11` locales, `0` fugas de escritura, `0` rutas rotas, `0` citas de Wikipedia ajenas).
- ✅ Paridad de `src/i18n/ui.ts` en los 11 idiomas y carga limpia de todos los módulos `.ts` puros bajo Node 22 (`--experimental-strip-types`).
- ⏸ **Bloqueado en esta VM (`Guardrail #6`):** `npm ci` falla con `EAI_AGAIN` al estar bloqueado el acceso a `registry.npmjs.org` (`node_modules` ausente), impidiendo ejecutar `npm run build`, `daily.mjs --dry-run` y QA visual en `astro preview`. Para respetar la regla de **cero despliegues a `main` sin build ni QA**, los cambios se publican en la rama `council/2027-01-01` para verificación en CI y fusión a `main`.

---

## 2026-12-28 · Sesión 1 (Rediseño V6 + Fiabilidad del Pipeline)

- **Consejo:** 2 auditores independientes (`gemini-auditor` + `skeptical-auditor`, ejecutados con el modelo Gemini heredado del entorno al no estar disponibles la herramienta `swarm` ni modelos Claude en esta sesión).
- **Estado previo:** Últimos 6 workflows de GitHub Actions en verde (incluyendo rediseño Ganxons V6 recién desplegado en `e0b9933`), pero `data/state.json` acumulaba `errors: 1–2` en las últimas ejecuciones, faltaban 2 artículos en `zh` (`25` vs `27`), había fugas de escritura ajena en 10 traducciones de `gemini-3.5-flash-lite` y las páginas de categoría omitían la atribución de foto.

### Hallazgos clave
- **Auditor UX/SEO (`gemini-auditor`):** Propiedades CSS físicas en el hero (`.marca`, `.pres`, `.hoy`, `.pie1`) que rompen el espejo RTL en `ar`; falta de `<bdi dir="ltr">` en horas/temperaturas; contraste insuficiente en el punto de categoría `guides` dentro de `SearchModal` en modo oscuro y al seleccionar píldoras; selector `speakable` roto (`article .lede` en lugar de `article .en`); omisión de `lang`/`dir` en tarjetas de respaldo y fuga de artículos de Wikipedia de otros municipios (`Girona`, `Lloret de Mar`, `Mataró`) en las citas.
- **Auditor escéptico (`skeptical-auditor`):** Causa raíz de los 2 fallos en `zh`: `daily.mjs` exigía `ratio >= 0.35` por carácter, rechazando traducciones válidas de chino simplificado (`0.27–0.34`); 10 traducciones ya publicadas contienen tokens corruptos (tailandés en `ar/mercat-municipal...md`, hebreo/CJK/cirílico en `ar`, `ja`, `nl`, `nl-be`, `zh`); `photos[category].credit` no existe en `src/data/photos.json` (dejando todas las categorías sin crédito ni enlace de licencia) y la categoría `sea` mostraba `ametller.webp` con el pie de `Cala del Vigatà`; `evergreenDone` tenía 3 entradas con prefijo `[cat]` que impedían la deduplicación; contraste bajo (`opacity: 0.84`) en el copyright del pie.

### Decisiones por consenso
- **Mejorado:**
  - `src/pages/[lang]/[category]/index.astro`, `src/pages/[lang]/a/[slug].astro`: atribución real desde `photos[category]` (`author`, `license`, `url`), coherencia total entre imagen/alt/`og:image`/crédito en `sea` y `cales-...`, y atributos `lang`/`dir` en tarjetas con idioma de respaldo (`isFallback`).
  - `src/pages/[lang]/index.astro`, `src/components/SearchModal.astro`, `src/components/Footer.astro`, `src/lib/seo.ts`: aislamiento bidi `<bdi dir="ltr">` para horas, temperaturas y precios; propiedades CSS lógicas en hero para `ar` RTL; contraste del punto `guides` en modo oscuro y anillo en píldoras seleccionadas; eliminación de `opacity: 0.84` en `.pie-copy`; corrección de `speakable` (`article .en`).
  - `scripts/pipeline/daily.mjs`, `scripts/pipeline/sources.mjs`, `data/state.json`: normalización de prefijos `[cat]` en `evergreenDone` (y limpieza de `data/state.json`) y eliminación del marcado ciego de `seenLinks` en noticias no seleccionadas/fallidas.
- **Añadido:**
  - `scripts/pipeline/daily.mjs`: umbrales de longitud adaptados por escritura (`zh: 0.18`, `ja: 0.24`, `ar: 0.25`, resto: `0.35`) y detector `hasUnexpectedScript()` tanto en `translateOne()` (con reintento único) como en `needsTranslation()`, dejando marcadas automáticamente para regeneración en el próximo `--only-translate` las 10 traducciones con fugas de escritura ajena (incluyendo el tailandés en `ar/mercat-municipal...md`).
  - `scripts/pipeline/sources.mjs`: filtro de relevancia local (`LOCAL_WIKI_ALLOW` / `OTHER_TOWN_WIKI`) y lista de *stopwords* catalanas en búsquedas de Viquipèdia.
- **Eliminado / Simplificado:**
  - `src/i18n/ui.ts`: eliminadas 16 claves heredadas pre-V6 sin uso (`kicker`, `heroTitle`, `heroSub`, `startHere`, `startHereSub`, `latestSub`, `featured`, `featuredSub`, `aiBadge`, `published`, `related`, `legal`, `alive`, `air`, `wind`, `backHome`) en los 11 idiomas (`-192` líneas), verificadas por búsqueda en `src/` y `scripts/`.
- **Diferido al próximo ciclo (con build + QA navegador):** hidratación en vivo de viento/oleaje en `WindCompass.astro`, `Event` JSON-LD + `.ics` en Agenda, adaptación RTL del carrusel móvil `.mom`, trampa de foco / `skip-link` en modales, actualización de `privacy.md`/`ai-disclosure.md` y re-ejecución de `--only-translate` para regenerar los 2 `zh` y las 10 traducciones corruptas.

### Verificación
- ✅ `node --check scripts/pipeline/*.mjs`, `node --check src/i18n/ui.ts`, `node --check src/lib/seo.ts`: sin errores de sintaxis.
- ✅ Validación JSON (`data/state.json`, `src/data/photos.json`) y prueba de `hasUnexpectedScript` sobre los 295 artículos y 33 páginas legales (detecta exactamente los 10 artículos corruptos y 0 falsos positivos).
- ⏸ **Bloqueado en esta VM (`Guardrail #6`):** `npm ci` falla con `EAI_AGAIN` al estar bloqueado el acceso a `registry.npmjs.org`, por lo que no se pudieron ejecutar `npm run build`, `daily.mjs --dry-run` ni QA visual en `astro preview`. Para respetar estrictamente la regla de **cero despliegues sin build ni QA**, los cambios quedan confirmados en la rama `council/2026-12-28` sin push a `main`.

