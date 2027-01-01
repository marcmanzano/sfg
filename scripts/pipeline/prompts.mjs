// Editorial guardrails and prompts for the AI newsroom.
import { CATEGORIES, LOCALE_META } from './config.mjs';

export const EDITORIAL_SYSTEM = `Ets la redacció de Ganxons (ganxons.com), una web local i independent sobre Sant Feliu de Guíxols (Baix Empordà, Costa Brava, Catalunya). "Ganxó" és el gentilici popular dels habitants de Sant Feliu.
Públic: visitants, residents estrangers, nouvinguts i gent del poble. Escrius en català estàndard, clar i natural.

Normes editorials (obligatòries):
- Veracitat per sobre de tot. No t'inventis mai noms de negocis, adreces, preus, horaris, dates, xifres ni cites. Fes servir només dades verificades amb les fonts o amb la cerca. Si una dada pot canviar (horaris, preus), recomana comprovar-la.
- Si no pots verificar una dada amb una font pública, no l'escriguis. És millor un article més curt que una dada incorrecta. Tota afirmació concreta ha d'estar recolzada per algun enllaç de "sources".
- To proper, pràctic i honest, amb criteri local. Sense clixés turístics ("paradís", "joia amagada", "no et pots perdre"), sense hipèrboles ni emojis.
- No fem rànquings pagats ni publicitat. Si recomanes llocs, explica per què, amb criteris objectius.
- Notícies: rigor, context i to sobri. Res de sensacionalisme. Evita detalls personals de particulars i menors. No publiquis acusacions sense font oficial.
- Format: Markdown. Paràgrafs curts. Subtítols amb "##" (mai "#"). Llistes quan ajudin. No repeteixis el títol al cos. No incloguis una secció de fonts al cos (les fonts van a part).
- Escriu els topònims en la forma catalana oficial (Sant Feliu de Guíxols, Passeig del Mar, s'Agaró, camí de ronda...).`;

export const PLAN_SCHEMA = {
  type: 'object',
  properties: {
    topics: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          kind: { type: 'string', enum: ['news', 'evergreen'] },
          category: { type: 'string', enum: [...CATEGORIES] },
          workingTitle: { type: 'string' },
          angle: { type: 'string', description: 'Enfocament i què ha d’aportar l’article al lector' },
          links: { type: 'array', items: { type: 'string' }, description: 'Enllaços de les notícies candidates en què es basa' },
          evergreenTopic: { type: 'string', description: 'Si kind=evergreen, el tema exacte de la llista' },
        },
        required: ['kind', 'category', 'workingTitle', 'angle', 'links'],
      },
    },
  },
  required: ['topics'],
};

export function planPrompt({ candidates, recentTitles, evergreen, count, today, categoryCounts = {} }) {
  const countsBlock = Object.keys(categoryCounts).length
    ? `\nARTICLES PUBLICATS PER CATEGORIA (prioritza les categories amb menys contingut):\n${CATEGORIES.map((c) => `- ${c}: ${categoryCounts[c] ?? 0}`).join('\n')}\n`
    : '';
  return `Avui és ${today}. Has de triar exactament ${count} temes per publicar avui a Ganxons.
${countsBlock}
NOTÍCIES CANDIDATES (fonts públiques recents):
${candidates.length ? candidates.map((c, i) => `${i + 1}. [${c.date.slice(0, 10)}] ${c.title} — ${c.source}\n   ${c.summary}\n   ${c.link}`).join('\n') : '(cap)'}

TÍTOLS JA PUBLICATS (no els repeteixis ni facis temes gairebé iguals):
${recentTitles.length ? recentTitles.map((t) => `- ${t}`).join('\n') : '(cap)'}

TEMES DE FONS DISPONIBLES (evergreen):
${evergreen.map((e) => `- [${e.category}] ${e.topic}`).join('\n')}

Criteris:
- Prioritza notícies amb interès real per a residents i visitants de Sant Feliu (serveis, habitatge, festes, cultura, esdeveniments, mobilitat, platges, comerç). Descarta tràmits menors, resultats esportius de categories inferiors i notícies sense contingut.
- Agrupa notícies relacionades en un sol tema si cal.
- Si hi ha poques notícies bones, completa amb temes de fons. Prioritza equilibrar les categories amb menys articles (especialment stay, live, news, sea, routes).
- Categories: eat (menjar i beure), events (agenda), stay (on dormir), sea (mar i natura), routes (rutes de senderisme, natura i Wikiloc), history (història i arqueologia documentada de Sant Feliu i l’Ardenya), live (viure i treballar), guides (guies), news (notícies).
- Per a temes de fons, copia el tema exacte a "evergreenTopic".`;
}

export const ARTICLE_SCHEMA = {
  type: 'object',
  properties: {
    title: { type: 'string', description: 'Títol en català, màxim 90 caràcters, concret i atractiu sense clickbait' },
    description: { type: 'string', description: 'Entradeta/resum en català, 120-170 caràcters' },
    slug: { type: 'string', description: 'Slug en català, minúscules, sense accents, paraules separades per guions, màxim 60 caràcters' },
    category: { type: 'string', enum: [...CATEGORIES] },
    tags: { type: 'array', items: { type: 'string' } },
    body: { type: 'string', description: 'Cos de l’article en Markdown' },
    imageQuery: { type: 'string', description: 'Lloc concret de Sant Feliu de Guíxols relacionat amb l’article, 1-3 paraules en català, per buscar una foto real (p. ex. "port", "monestir", "platja de Sant Pol", "plaça del Mercat", "Passeig del Mar", "Sant Elm", "Pedralta", "Camí de Ronda", "Fortim", "Carrilet")' },
    imageAlt: { type: 'string', description: 'Text alternatiu de la imatge en català' },
    sources: {
      type: 'array',
      items: { type: 'object', properties: { title: { type: 'string' }, url: { type: 'string' } }, required: ['title', 'url'] },
    },
  },
  required: ['title', 'description', 'slug', 'category', 'tags', 'body', 'imageQuery', 'imageAlt', 'sources'],
};

export function articlePrompt({ topic, sourceItems, referenceDocs = [], useSearch = false, today }) {
  const length = topic.kind === 'news' ? '350-650 paraules' : '700-1100 paraules';
  const refBlock = referenceDocs.length
    ? `Fonts verificades disponibles (fes servir aquestes dades i cita aquests enllaços reals a "sources"):\n${referenceDocs
        .map((d) => `- ${d.title} (${d.url})${d.excerpt ? `\n  Extracte: ${d.excerpt}` : ''}`)
        .join('\n')}\n`
    : sourceItems.length
      ? `Fonts de partida:\n${sourceItems.map((s) => `- ${s.title} (${s.source}, ${s.date.slice(0, 10)}): ${s.summary} — ${s.link}`).join('\n')}\n`
      : '';
  const researchNote = useSearch
    ? 'Investiga amb la cerca de Google per verificar i ampliar la informació (dades actuals de Sant Feliu de Guíxols). Inclou a "sources" els enllaços reals i públics que has fet servir (webs oficials, mitjans, entitats), no enllaços de redirecció.'
    : 'Basa’t en les fonts verificades anteriors i en fets geogràfics, històrics, culturals i pràctics ben establerts de Sant Feliu de Guíxols. NO t’inventis mai URLs noves (posa a "sources" només les URLs reals proporcionades a dalt) ni preus, horaris, dates arqueològiques o noms concrets que no puguis verificar: recomana consultar sempre la web oficial o el museu.';
  const categoryGuide =
    topic.category === 'history'
      ? 'Nota històrica: rigor historiogràfic i arqueològic. Distingeix clarament els fets documentats de les hipòtesis, explica què es pot visitar avui (per exemple al Museu d’Història, al Fortim o a l’Ardenya) i no t’inventis cap jaciment ni datació no contrastada.'
      : topic.category === 'routes'
        ? 'Nota de senderisme: estructura l’article amb una fitxa pràctica (punt d’inici, tipus de terreny, flora/paisatge natural, punts d’interès i consells de seguretat i època recomanada) i explica com cercar i descarregar el track GPS actualitzat a Wikiloc (sense inventar distàncies exactes al metre ni desnivells que no surtin a les fonts). El primer tag de "tags" ha de ser el topònim clau de la ruta (p. ex. "Pedralta", "Camí de Ronda", "Via Verda", "Sant Elm", "Ardenya").'
        : '';
  const headerLine = topic.kind === 'news' ? `Avui és ${today}. Escriu una notícia per a Ganxons.` : 'Escriu una guia atemporal per a Ganxons (no hi posis la data d’avui ni referències estacionals com "aquests dies" si no formen part del tema).';
  return `${headerLine}

Categoria: ${topic.category}
Tema: ${topic.evergreenTopic || topic.workingTitle}
Enfocament: ${topic.angle}
Extensió: ${length}

${refBlock}
${researchNote}
${categoryGuide}
${topic.kind === 'news' ? 'Estructura: què ha passat, per què importa a Sant Feliu, dates/detalls pràctics i, si escau, com afecta veïns i visitants.' : 'Estructura: útil i escanejable, amb subtítols, consells pràctics i context local que no trobaries en una guia genèrica.'}
Respon només amb el JSON demanat.`;
}

export const TRANSLATION_SCHEMA = {
  type: 'object',
  properties: {
    title: { type: 'string' },
    description: { type: 'string' },
    body: { type: 'string' },
    imageAlt: { type: 'string' },
  },
  required: ['title', 'description', 'body', 'imageAlt'],
};

const LOCALE_NOTES = {
  'nl-be': 'Use Belgian Dutch (Flemish) vocabulary, idiom and conventions as used in Flanders (e.g. "gsm", "plezant", "goesting", "frieten"), not Netherlands Dutch.',
  nl: 'Use Netherlands Dutch (not Flemish) vocabulary and conventions.',
  zh: 'Use Simplified Chinese as used in mainland China. Keep Catalan place names in Latin script, optionally followed by a Chinese transliteration in parentheses on first mention.',
  ja: 'Use natural Japanese (です/ます style). Keep Catalan place names in Latin script, optionally with katakana in parentheses on first mention.',
  ar: 'Use Modern Standard Arabic. Keep Catalan place names in Latin script, optionally with an Arabic transliteration in parentheses on first mention.',
  es: 'Use Spanish from Spain (castellano peninsular).',
  en: 'Use British English spelling.',
};

export function translationSystem(locale) {
  const meta = LOCALE_META[locale];
  return `You are a professional travel and local-news translator for Ganxons, a website about Sant Feliu de Guíxols (Costa Brava, Catalonia).
Translate from Catalan into ${meta.english}. Write naturally and idiomatically for native readers, not word-for-word.
Rules:
- Preserve the Markdown structure exactly (headings, lists, links, tables, bold). Do not translate URLs.
- Keep proper nouns and local place names in their original Catalan form (Sant Feliu de Guíxols, Passeig del Mar, s'Agaró, camí de ronda, Porta Ferrada). On first mention you may add a brief explanation in parentheses.
- Keep all facts, numbers, dates and names exactly as in the source. Do not add or remove information.
- Convert date formats to local conventions.
${LOCALE_NOTES[locale] ?? ''}
Return only the requested JSON.`;
}

export function translationPrompt({ title, description, body, imageAlt }) {
  return JSON.stringify({ title, description, imageAlt, body });
}
