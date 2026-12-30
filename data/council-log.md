# Acta del Consejo de Ganxons (Gemini + Claude)

Registro automático de las auditorías cada 48 horas sobre `ganxons.com` (`marcmanzano/sfg`): hallazgos de Gemini y Claude, decisiones por consenso (mejorar, añadir, quitar) y verificación antes de publicar en `main`.

---

## 2026-12-30 · Sesión 2 (RTL/Dark-Mode/A11y, Pipeline por Déficit y Limpieza Legal/Fuentes)

- **Consejo:** 2 auditores independientes (`gemini-auditor` + `skeptical-auditor`, ejecutados con el modelo heredado del entorno mediante `define_subagent`/`invoke_subagent` al no estar disponibles la herramienta `swarm` ni modelos Claude en esta sesión).
- **Estado previo:** Últimos 6 workflows de GitHub Actions en verde (`216e008`, `2026-12-29` con `written: 3, translated: 31, errors: 0`), 33/33 artículos en los 11 idiomas (`0` traducciones faltantes, `0` fugas de escritura ajena), pero desequilibrio de categorías (`stay: 1`, `routes: 2` frente a `events: 6`, `guides/history/eat: 5`), ilustraciones de ola invisibles en modo oscuro, carrusel móvil `.mom` roto en RTL árabe, brechas de accesibilidad en modales/skip-link, `og:image` desalineada en `sea`, páginas `privacy.md`/`ai-disclosure.md` desactualizadas y citas de Wikipedia de otros municipios en 6 guías.

### Hallazgos clave
- **Auditor UX/SEO (`gemini-auditor`):** `sea-wave.svg` (`#004E4E`) y `footer-wave.svg` (`#2A2785`) se pierden en modo oscuro (`#111229`/`#1a2844`); `.mom` usa `offsetLeft - kids[0].offsetLeft` roto en `ar` RTL; `:global(html[dir='rtl']) .n48` pisa el margen móvil; `sea` pasa `/images/categories/sea.webp` en `og:image` mientras muestra `ametller.webp`; la portada SSR muestra eventos ya pasados antes de hidratar; faltan `skip-link`, trampa de foco en modales y corrección de `privacy.md`/`en/ai-disclosure.md`.
- **Auditor escéptico (`skeptical-auditor`):** Causa raíz de `stay: 1` y `routes: 2`: `daily.mjs` envía `EVERGREEN` en orden estático sin contar artículos por categoría ni informar al planificador; `sources.mjs` evalúa `LOCAL_WIKI_ALLOW` sobre `snippet` (donde `srsearch` inyecta `"Sant Feliu de Guíxols"`), colando `Mataró`, `Girona` y `Corona d'Aragó` en 6 guías publicadas; `sources.mjs` descarta eventos de agenda con `pubDate` > 4 días y deja vacíos los extractos oficiales; `images.mjs` solo acepta JPEG y 1 consulta; `needsTranslation()` no valida `imageAlt` ni truncados/no traducidos; `SearchModal` tiene `role="tablist"` inválido, `#search-clear` con etiqueta duplicada y `.tool-btn` de `36px`; código muerto en `ui.ts` (`localTime`), `global.css`, `ArticleCard.astro`, `personas.ts`, `BrandLogo.astro` y `content.config.ts`; erratas en `ca/48-hores` (`calportar`) y `ar/cales` (`نزول السلع`).

### Decisiones por consenso (Opción X: 3 paquetes de alto impacto sin nuevas dependencias)
- **Mejorado:**
  - **UX, RTL, Modo Oscuro y A11y:**
    - `src/data/design.ts`, `src/components/Footer.astro`, `src/pages/[lang]/a/[slug].astro`: unificadas las olas decorativas en un SVG inline con `currentColor` (`WAVE_MARK_PATH` + variante oscura `var(--sea)` en `.ola`).
    - `src/pages/[lang]/index.astro`: corregida la sincronización del carrusel `.mom` en RTL (`ar`) mediante `getBoundingClientRect()` + `scrollBy()`; filtrado SSR de `AGENDA_EVENTS` por fecha actual en `Europe/Madrid`; propiedades lógicas en `.n48` y `.hoy > .pp`; aislamiento `<bdi dir="ltr">` en franjas horarias de `.dest` y `.filas`.
    - `src/components/Header.astro`, `src/components/SearchModal.astro`, `src/layouts/BaseLayout.astro`, `src/styles/global.css`: trampa de foco `Tab`/`Shift+Tab` y restauración de foco al cerrar `#mobile-menu` y `#search-modal`; `role="dialog" aria-modal="true"` en `#mobile-menu`; `role="combobox"`/`aria-activedescendant` y `role="group"` + `aria-pressed` en `SearchModal`; `.search-head:focus-within`; contraste de `.search-keys` y punto `history`; `.tool-btn` a `44px`; propiedades lógicas en `.crumb-home`, `.menu` y `.olas`; `<bdi dir="ltr">RSS 2.0</bdi>` en `src/pages/[lang]/rss/index.astro`; 11 idiomas en `src/pages/404.astro`.
    - `src/data/photos.json`, `scripts/site-photos.mjs`, `src/pages/[lang]/[category]/index.astro`: unificada la foto de `sea` (`ametller.webp?v=hd2`) como fuente única para vista y `og:image`, y protegido `ev.start` vacío en Agenda.
  - **Fiabilidad del Pipeline (`scripts/pipeline/*.mjs`):**
    - `daily.mjs`, `prompts.mjs`: conteo vivo por categoría en `src/content/articles/ca`, ordenación de `EVERGREEN` por déficit de categoría y visibilidad en `planPrompt()`; reintento único en `translateOne()` por traducciones truncadas o sin traducir; validación de `imageAlt`, truncado e idioma sin traducir en `needsTranslation()`.
    - `sources.mjs`: filtro `LOCAL_WIKI_ALLOW` aplicado solo a `h.title`, extracción robusta de enlaces RSS/Atom, ventana de 30 días para feeds de agenda y extractos reales para `OFFICIAL_BY_CATEGORY`.
    - `images.mjs`: soporte `image/png` y `image/webp` junto a JPEG, decodificación de entidades HTML y consultas de respaldo por categoría antes de recurrir a la foto genérica.
  - **Higiene legal y de contenido:** actualizadas `privacy.md` (`ca`, `es`, `en`) y `ai-disclosure.md` (`ca`, `es`, `en`, corrigiendo `"Th website manager"` y botones catalanes en `es/privacy.md`); sustituidas citas ajenas (`Mataró`, `Girona`, `Catedral de Girona`, `Corona d'Aragó`) por `Sant Feliu de Guíxols — Viquipèdia` en 6 guías (66 archivos); corregidas `calportar` (`ca/48-hores...`) y `نزول السلع` → `نزول السلالم` (`ar/cales...`).
- **Añadido:**
  - `src/layouts/BaseLayout.astro`, `src/styles/global.css`, `src/i18n/ui.ts`: enlace de salto `.skip-link` (`skipToContent` en los 11 idiomas) y etiqueta accesible diferenciada `searchClear` en los 11 idiomas.
- **Eliminado / Simplificado:**
  - Eliminados `public/images/v6/icons/sea-wave.svg` y `public/images/v6/icons/footer-wave.svg` (duplicados idénticos).
  - Eliminada la clave sin uso `localTime` en los 11 idiomas de `src/i18n/ui.ts`, las variables/selectores CSS sin uso en `src/styles/global.css` (`--accent-hover`, `--accent-soft`, `--accent-ink`, `--radius-*`, `--wrap`, `.arrow`), `.pto` en `src/components/BrandLogo.astro`, las variantes `'lead'`/`'compact'` en `src/components/ArticleCard.astro`, `personaForCategory` en `src/data/personas.ts`, `featured` en `src/content.config.ts`/`daily.mjs` y la rama especial `category === 'sea'` en `src/pages/[lang]/[category]/index.astro`.
- **Diferido al próximo ciclo (con build + QA en navegador):** hidratación en vivo de viento/oleaje en `WindCompass.astro` (Open-Meteo), `Event` JSON-LD + descarga `.ics` en Agenda, y re-traducción automática de las páginas legales actualizadas mediante `--only-translate`.

### Verificación
- ✅ `node --check scripts/pipeline/*.mjs`, `node --check src/i18n/ui.ts`, `src/data/design.ts`, `src/data/personas.ts`, `src/content.config.ts`: 0 errores de sintaxis.
- ✅ Validación estática integral: `photos.json` (10/10 rutas válidas), `data/state.json` (JSON válido), paridad de `skipToContent` / `searchClear` y ausencia de `localTime` en los 11 idiomas, 363 artículos y 33 páginas legales con frontmatter válido y 0 fugas de escritura (`hasUnexpectedScript`), y 0 referencias residuales a código eliminado.
- ⏸ **Bloqueado en esta VM (`Guardrail #6`):** `node_modules` no está instalado y `registry.npmjs.org` no es resoluble en esta VM aislada (`npm run build` → `astro: not found`; `daily.mjs --dry-run` → `ERR_MODULE_NOT_FOUND: fast-xml-parser`), impidiendo ejecutar `npm run build`, `--dry-run` y QA visual en `astro preview`. En cumplimiento estricto de la regla de **cero despliegues a `main` sin build ni QA en navegador**, los cambios se publican en la rama `council/2026-12-30` (sin push a `main`) para revisión/merge tras pasar CI.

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

