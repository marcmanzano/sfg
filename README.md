# Ganxons · ganxons.com

Web local de **Sant Feliu de Guíxols** inspirada en malaga.is: guías, dónde comer, agenda, alojamiento, mar, vivir aquí y noticias. El contenido se escribe y se traduce **cada día de forma automática con IA**, y siempre se indica claramente.

Idiomas: català (por defecto), español, English, français, Deutsch, Vlaams (nl-BE), Nederlands, italiano, العربية (RTL), 中文 y 日本語.

## Arquitectura

```
GitHub Actions (cada día a las 05:17 UTC)
  ├─ scripts/pipeline/daily.mjs
  │    1. Lee los RSS oficiales (Ajuntament: noticias + agenda)
  │    2. Planifica los temas del día        (Gemini Flash-Lite)
  │    3. Escribe 3 artículos en catalán     (Gemini Helium + fuentes públicas verificadas)
  │    4. Comprueba en vivo las fuentes      (descarta enlaces rotos o sin fuentes)
  │    5. Busca una foto real del municipio  (Wikimedia Commons, categoría Sant Feliu → WebP)
  │    6. Traduce a los otros 10 idiomas     (Gemini Flash-Lite)
  ├─ commit + push de src/content/** y data/state.json
  └─ astro build → GitHub Pages (ganxons.com)
```

- `src/content/articles/<idioma>/<slug>.md`: artículos. El catalán es el original.
- `src/content/pages/<idioma>/*.md`: aviso legal, privacidad y transparencia IA.
- `src/i18n/`: idiomas y textos de la interfaz.
- `src/data/personas.ts`: las 4 autoras/es sintéticas (IA), con bios en todos los idiomas.
- `scripts/pipeline/config.mjs`: feeds, temas evergreen, límites y modelos.
- `data/state.json`: enlaces ya vistos, fotos usadas, temas hechos e historial de ejecuciones.

Las traducciones guardan un `sourceHash`. Si cambias el original en catalán, se vuelven a traducir. Si editas una traducción a mano y borras su `sourceHash`, el pipeline no la sobrescribirá nunca.

Si falta una traducción, la web muestra temporalmente la versión en en → es → ca, con un aviso y una etiqueta canonical hacia el original.

## Comandos

```bash
npm install
npm run dev                # desarrollo
npm run build              # genera dist/
GEMINI_API_KEY=... npm run daily              # ejecución diaria (3 artículos + traducciones)
GEMINI_API_KEY=... npm run seed               # siembra inicial (8 guías evergreen)
GEMINI_API_KEY=... npm run translate-missing  # solo traduce lo que falta
npm run site-photos                           # descarga las fotos reales de portada/secciones desde Commons
node scripts/pipeline/daily.mjs --dry-run     # prueba sin llamar a la IA
```

También puedes usar `node --env-file=.env scripts/pipeline/daily.mjs` con un `.env` local, que está ignorado por git.

## Puesta en marcha (una sola vez)

1. **Clave de Gemini (gratis).** Créala en https://aistudio.google.com/apikey y añádela en GitHub → *Settings → Secrets and variables → Actions → New repository secret* con el nombre `GEMINI_API_KEY`.
2. **Variables opcionales** (en la pestaña *Variables* de la misma pantalla):
   - `GEMINI_MODEL`: por defecto `gemini-helium`.
   - `GEMINI_LITE_MODEL`: por defecto `gemini-3.5-flash-lite`.
   - `ARTICLES_PER_DAY`: por defecto `3`.
   - `GEMINI_USE_SEARCH`: por defecto `false` (el plan gratuito no incluye Google Search grounding; ponlo a `true` si activas facturación).
3. **GitHub Pages.** *Settings → Pages → Source: GitHub Actions*. En *Custom domain* pon `ganxons.com` y activa *Enforce HTTPS*.
4. **DNS de ganxons.com** (en tu registrador):
   | Tipo | Nombre | Valor |
   |---|---|---|
   | A | @ | 185.199.108.153 |
   | A | @ | 185.199.109.153 |
   | A | @ | 185.199.110.153 |
   | A | @ | 185.199.111.153 |
   | AAAA | @ | 2606:50c0:8000::153 (y …8001, …8002, …8003) |
   | CNAME | www | marcmanzano.github.io |
5. **Primera siembra.** *Actions → Daily content & deploy → Run workflow → mode: `seed`*. Es normal que tarde y que la cuota gratuita del día no llegue para traducirlo todo; lo que falte se completa en los días siguientes.
6. **Aviso legal.** Completa el NIF y el domicilio en `src/content/pages/ca/legal-notice.md`.

## Coste

Con la cuota gratuita de Google AI Studio el coste es **0 €**. Si un día se agota, el pipeline guarda lo que ha hecho y continúa al día siguiente. Para ir más rápido, puedes activar la facturación de la API (céntimos al día con este volumen) o bajar `ARTICLES_PER_DAY`.

> Nota: en el plan gratuito, Google puede usar las peticiones para mejorar sus modelos. Aquí solo se envía contenido público.

## Personalizar

- **Más fuentes:** añade feeds RSS a `FEEDS` en `scripts/pipeline/config.mjs`. Comprueba antes que sus condiciones permiten el uso automatizado.
- **Más temas evergreen:** amplía `EVERGREEN` en el mismo archivo.
- **Corregir un artículo:** edita el `.md` en `src/content/articles/ca/` y haz push. Las traducciones se regeneran solas en la siguiente ejecución.
- **Borrar un artículo:** elimina `src/content/articles/*/<slug>.md` en todos los idiomas.
