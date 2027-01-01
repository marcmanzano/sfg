// Pipeline configuration. Everything here can be overridden with environment
// variables (GitHub Actions secrets/variables) without touching code.
import { LOCALES, LOCALE_META } from '../../src/i18n/locales.ts';
import { CATEGORIES } from '../../src/i18n/ui.ts';
import { PERSONAS } from '../../src/data/personas.ts';

export { LOCALES, LOCALE_META, CATEGORIES, PERSONAS };

export const SOURCE_LOCALE = 'ca';
export const ROOT = new URL('../../', import.meta.url).pathname;
export const ARTICLES_DIR = `${ROOT}src/content/articles`;
export const PAGES_DIR = `${ROOT}src/content/pages`;
export const IMAGES_DIR = `${ROOT}public/images/articles`;
export const STATE_FILE = `${ROOT}data/state.json`;

const env = process.env;
const int = (v, d) => (v && !Number.isNaN(Number(v)) ? Number(v) : d);

export const CONFIG = {
  apiKey: env.GEMINI_API_KEY || '',
  // Free-tier friendly defaults (Google AI Studio). Writing uses Gemini Helium;
  // planning and translation use Flash-Lite, which has a higher free daily limit.
  writerModel: env.GEMINI_MODEL || 'gemini-helium',
  liteModel: env.GEMINI_LITE_MODEL || 'gemini-3.5-flash-lite',
  writerThinkingLevel: env.GEMINI_THINKING_LEVEL || 'medium',
  // Minimum milliseconds between calls to each model (free tier is ~5 RPM
  // for Flash and ~15 RPM for Flash-Lite).
  writerIntervalMs: int(env.GEMINI_WRITER_INTERVAL_MS, 13000),
  liteIntervalMs: int(env.GEMINI_LITE_INTERVAL_MS, 4500),
  // Grounding with Google Search is only available on Gemini's Paid Tier
  // (sending it on Free Tier returns HTTP 429). Opt-in via GEMINI_USE_SEARCH=true.
  useSearch: env.GEMINI_USE_SEARCH === 'true',
  articlesPerDay: int(env.ARTICLES_PER_DAY, 3),
  seedArticles: int(env.SEED_ARTICLES, 8),
  // Cap translations per run so a backlog never exhausts the daily quota.
  maxTranslationsPerRun: int(env.MAX_TRANSLATIONS_PER_RUN, 80),
  newsMaxAgeDays: int(env.NEWS_MAX_AGE_DAYS, 4),
  userAgent: 'GanxonsBot/1.0 (+https://ganxons.com; hola@ganxons.com)',
};

// Public RSS feeds polled every day. Add more official/local feeds here.
export const FEEDS = [
  { name: 'Ajuntament de Sant Feliu de Guíxols — Notícies', url: 'https://www.guixols.cat/noticies?format=feed&type=rss' },
  { name: 'Ajuntament de Sant Feliu de Guíxols — Agenda', url: 'https://www.guixols.cat/iniciweb/agenda?format=feed&type=rss' },
];

// Evergreen ideas used to fill the day when there is little news, and to
// seed the site. The AI researches each one with Google Search before writing.
export const EVERGREEN = [
  { category: 'guides', topic: 'Guia de supervivència a Sant Feliu de Guíxols: transport, horaris, costums i consells per no semblar turista' },
  { category: 'guides', topic: '48 hores a Sant Feliu de Guíxols: un itinerari al ritme local' },
  { category: 'guides', topic: 'Els barris i zones de Sant Feliu explicats: centre, Passeig del Mar, Sant Pol, Vilartagues, Port Salvi, s’Agaró' },
  { category: 'guides', topic: 'Diccionari ganxó: paraules, expressions i curiositats de Sant Feliu (per què als de Sant Feliu se’ls diu ganxons)' },
  { category: 'guides', topic: 'Com arribar a Sant Feliu de Guíxols des de l’aeroport de Girona, Barcelona i França' },
  { category: 'guides', topic: 'El Monestir de Sant Feliu i la Porta Ferrada: la història del poble en deu minuts' },
  { category: 'guides', topic: 'Sant Feliu de Guíxols amb nens: platges, parcs i plans per a famílies' },
  { category: 'guides', topic: 'Sant Feliu fora de temporada: què fer a la tardor i a l’hivern' },
  { category: 'guides', topic: 'El calendari festiu ganxó: Carnaval, Sant Joan, Festa Major i Festival de la Porta Ferrada' },
  { category: 'eat', topic: 'Com menjar arròs com un local a la Costa Brava: tipus d’arròs, ordre i costums' },
  { category: 'eat', topic: 'El mercat municipal i el mercat setmanal de Sant Feliu: què comprar i quan anar-hi' },
  { category: 'eat', topic: 'Plats de la cuina de la Costa Brava que has de tastar a Sant Feliu' },
  { category: 'eat', topic: 'L’hora del vermut a Sant Feliu: el ritual explicat' },
  { category: 'eat', topic: 'Peix de llotja: què vol dir, com funciona la subhasta i per què importa' },
  { category: 'eat', topic: 'Les regles de la terrassa: horaris de dinar i sopar, propines i com demanar a Sant Feliu' },
  { category: 'stay', topic: 'On dormir a Sant Feliu de Guíxols segons el teu estil de viatge' },
  { category: 'stay', topic: 'Càmpings i allotjaments rurals a prop de Sant Feliu de Guíxols' },
  { category: 'stay', topic: 'Estades llargues i lloguer de temporada a Sant Feliu: el que cal saber' },
  { category: 'stay', topic: 'Apartaments turístics i HUTG a Sant Feliu de Guíxols: normativa i què revisar abans de reservar' },
  { category: 'stay', topic: 'Dormir a s’Agaró, Sant Pol o al centre: comparativa pràctica per barris' },
  { category: 'stay', topic: 'Àrees d’autocaravanes i normativa per dormir en camper a Sant Feliu de Guíxols' },
  { category: 'stay', topic: 'Hotels familiars i allotjaments accessibles a Sant Feliu de Guíxols' },
  { category: 'sea', topic: 'Les cales de Sant Feliu de Guíxols: guia de la costa, accessos i consells' },
  { category: 'sea', topic: 'Caiac, rem i busseig a la costa de Sant Feliu de Guíxols' },
  { category: 'sea', topic: 'L’ermita de Sant Elm i els millors miradors de Sant Feliu' },
  { category: 'sea', topic: 'La Via Ferrada de la Cala del Molí: accés, material i consells de seguretat sobre el mar' },
  { category: 'sea', topic: 'Praderies de posidònia a Sant Feliu de Guíxols: per què són vitals i on fer snorkel amb respecte' },
  { category: 'sea', topic: 'El Port de Sant Feliu i el Club Nàutic: passeig, llotja i activitats nàutiques' },
  { category: 'sea', topic: 'Seguretat al mar i banderes a les platges de Sant Feliu: com interpretar el vent i la maror' },
  // Història documentada de Sant Feliu de Guíxols i l'Ardenya
  { category: 'history', topic: 'El poblat ibèric dels Guíxols (el Fortim) i el món ibèric a l’Ardenya i la Vall d’Aro: els indigets, les sitges i el comerç marítim' },
  { category: 'history', topic: 'Prehistòria i patrimoni megalític al Massís de l’Ardenya: el Puig Gros, megàlits i l’arqueologia de l’entorn de Sant Feliu' },
  { category: 'history', topic: 'De les vil·les romanes al Monestir benedictí de Sant Feliu de Guíxols i la Porta Ferrada (segles I–XI)' },
  { category: 'history', topic: 'L’edat d’or del suro a Sant Feliu de Guíxols: fàbriques taperes, comerç internacional i arquitectura indiana i modernista' },
  { category: 'history', topic: 'La Caseta del Salvament Marítim (1890) al Fortim: història dels rescats a la costa ganxona' },
  { category: 'history', topic: 'El Carrilet (1892–1969): la història del ferrocarril de via estreta entre Sant Feliu de Guíxols i Girona' },
  { category: 'history', topic: 'El Nou Casino de la Constància («Casino dels Nois») i l’arquitectura singular del Passeig del Mar' },
  { category: 'history', topic: 'Els Banys de Sant Elm i l’origen del turisme de mar a Sant Feliu de Guíxols' },
  // Rutes de senderisme, natura i Wikiloc
  { category: 'routes', topic: 'Camí de Ronda (GR-92) de Sant Feliu de Guíxols a s’Agaró i la platja de Sa Conca: guia de senderisme i track a Wikiloc' },
  { category: 'routes', topic: 'Ruta circular per l’Ardenya: de Sant Feliu a Sant Amanç, Pedralta i l’ermita de Sant Elm' },
  { category: 'routes', topic: 'Senderisme i natura al Massís de l’Ardenya-Cadiretes: suredes, formes granítiques i fauna mediterrània' },
  { category: 'routes', topic: 'La Via Verda del Carrilet II a peu o en bicicleta: de Sant Feliu de Guíxols a Santa Cristina d’Aro i Girona' },
  { category: 'routes', topic: 'El GR-92 cap al sud des de Sant Feliu: cala Jonca, Sant Elm, mirador de les Penyes i cala del Vigatà' },
  { category: 'routes', topic: 'Ruta pel Puig de les Forques, cala Maset i les dunes protegides de Sant Pol: senderisme costaner i natura' },
  { category: 'routes', topic: 'Excursions a les Gavarres i itineraris megalítics de l’Ardenya-Gavarres des de Sant Feliu de Guíxols' },
  { category: 'live', topic: 'Empadronar-se a Sant Feliu de Guíxols pas a pas (també per a estrangers)' },
  { category: 'live', topic: 'Teletreballar des de Sant Feliu: coworkings, connexió i cafès' },
  { category: 'live', topic: 'Escoles, instituts i escoles bressol a Sant Feliu: guia per a famílies nouvingudes' },
  { category: 'live', topic: 'Sanitat a Sant Feliu: CAP, hospital, urgències i farmàcies de guàrdia' },
  { category: 'live', topic: 'Transport públic des de Sant Feliu: autobusos a Girona, Barcelona i l’aeroport' },
  { category: 'live', topic: 'Esport a Sant Feliu: piscina municipal, pavelló, pistes i clubs esportius' },
  { category: 'live', topic: 'Recollida de residus, deixalleria municipal i reciclatge a Sant Feliu de Guíxols' },
  { category: 'live', topic: 'Biblioteques, centres cívics i equipaments culturals per al dia a dia a Sant Feliu' },
  { category: 'live', topic: 'Aparcament i zones blava i verda a Sant Feliu de Guíxols: quan es paga i on aparcar' },
  { category: 'eat', topic: 'Forners, pastisseries i dolços típics de l’Empordà a Sant Feliu de Guíxols' },
  { category: 'eat', topic: 'Vins de la DO Empordà a taula: maridatges locals amb peix blau i arrossos' },
  { category: 'eat', topic: 'Ganxotapes i rutes de tapes a Sant Feliu de Guíxols: com funcionen i quan s’hi va' },
  { category: 'eat', topic: 'Productes de temporada del mercat de Sant Feliu: calendari de fruita, verdura i peix' },
  { category: 'events', topic: 'El Festival de la Porta Ferrada: història i què cal saber' },
  { category: 'events', topic: 'El Carnaval de Sant Feliu de Guíxols: colles, rues i com participar-hi' },
];

export function personaFor(category) {
  return (PERSONAS.find((p) => p.categories.includes(category)) ?? PERSONAS[2]).id;
}
