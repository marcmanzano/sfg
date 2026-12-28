# Acta del Consejo de Ganxons (Gemini + Claude)

Registro automático de las auditorías cada 48 horas sobre `ganxons.com` (`marcmanzano/sfg`): hallazgos de Gemini y Claude, decisiones por consenso (mejorar, añadir, quitar) y verificación antes de publicar en `main`.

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

