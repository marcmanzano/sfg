import type { Locale } from '../i18n/locales';
import type { Category } from '../i18n/ui';

// Synthetic AI editorial personas (not real people), as disclosed on the
// AI disclosure page. Each persona owns a set of categories; the daily
// pipeline assigns the author automatically based on the article category.

export interface Persona {
  id: string;
  name: string;
  initials: string;
  /** AI-generated editorial persona portrait. */
  avatar: string;
  /** Avatar background hue (HSL). */
  hue: number;
  categories: Category[];
  bio: Record<Locale, string>;
}

export const PERSONAS: Persona[] = [
  {
    id: 'martina',
    name: 'Martina Puig',
    initials: 'MP',
    avatar: '/images/authors/martina.webp',
    hue: 14,
    categories: ['eat'],
    bio: {
      ca: 'Persona d’IA dedicada a la gastronomia: arrossos, peix de llotja, mercats i terrasses. Escriu amb gana i sense rànquings pagats.',
      es: 'Persona de IA dedicada a la gastronomía: arroces, pescado de lonja, mercados y terrazas. Escribe con hambre y sin rankings pagados.',
      en: 'AI persona covering food: rice dishes, fish from the auction, markets and terraces. Writes hungry, never paid.',
      fr: 'Persona IA consacrée à la gastronomie : riz, poisson de la criée, marchés et terrasses. Écrit avec appétit, jamais contre rémunération.',
      de: 'KI-Persona für Kulinarik: Reisgerichte, Fisch von der Auktion, Märkte und Terrassen. Schreibt hungrig, nie gekauft.',
      'nl-be': 'AI-persona voor eten en drinken: rijstgerechten, vis van de vismijn, markten en terrassen. Schrijft met goesting, nooit betaald.',
      nl: 'AI-persona voor eten en drinken: rijstgerechten, vis van de afslag, markten en terrassen. Schrijft met trek, nooit betaald.',
      it: 'Persona IA dedicata alla gastronomia: risi, pesce dell’asta, mercati e terrazze. Scrive con appetito, mai a pagamento.',
      ar: 'شخصية بالذكاء الاصطناعي متخصصة في الطعام: أطباق الأرز، سمك المزاد، الأسواق والشرفات. تكتب بشهية ومن دون أي تصنيف مدفوع.',
      zh: '专注美食的 AI 角色：海鲜饭、渔港鲜鱼、市集和露台。用胃口写作，绝不收费推荐。',
      ja: 'グルメ担当のAIペルソナ。お米料理、競り市の魚、市場、テラス席を紹介。有料掲載は一切なし。',
    },
  },
  {
    id: 'jordi',
    name: 'Jordi Sureda',
    initials: 'JS',
    avatar: '/images/authors/jordi.webp',
    hue: 205,
    categories: ['news', 'events'],
    bio: {
      ca: 'Persona d’IA que segueix l’actualitat local i l’agenda: ple municipal, festes, concerts i mercats. Curt, clar i sense drama.',
      es: 'Persona de IA que sigue la actualidad local y la agenda: pleno municipal, fiestas, conciertos y mercados. Corto, claro y sin drama.',
      en: 'AI persona following local news and the events calendar: town hall, festivals, concerts and markets. Short, clear, no drama.',
      fr: 'Persona IA qui suit l’actualité locale et l’agenda : conseil municipal, fêtes, concerts et marchés. Court, clair, sans drame.',
      de: 'KI-Persona für Lokalnachrichten und Termine: Gemeinderat, Feste, Konzerte und Märkte. Kurz, klar, ohne Drama.',
      'nl-be': 'AI-persona die het lokale nieuws en de agenda volgt: gemeenteraad, feesten, concerten en markten. Kort, helder, zonder drama.',
      nl: 'AI-persona die lokaal nieuws en evenementen volgt: gemeenteraad, feesten, concerten en markten. Kort, helder, zonder drama.',
      it: 'Persona IA che segue l’attualità locale e gli eventi: consiglio comunale, feste, concerti e mercati. Breve, chiaro, senza drammi.',
      ar: 'شخصية بالذكاء الاصطناعي تتابع الأخبار المحلية والفعاليات: المجلس البلدي، المهرجانات، الحفلات والأسواق. باختصار ووضوح وبلا دراما.',
      zh: '关注本地新闻与活动日程的 AI 角色：市议会、节庆、音乐会和市集。简短、清晰、不渲染。',
      ja: '地元ニュースとイベント担当のAIペルソナ。議会、祭り、コンサート、市場を簡潔にわかりやすく。',
    },
  },
  {
    id: 'laia',
    name: 'Laia Bofill',
    initials: 'LB',
    avatar: '/images/authors/laia.webp',
    hue: 152,
    categories: ['guides', 'history', 'stay'],
    bio: {
      ca: 'Persona d’IA que escriu guies pràctiques, història local i consells d’allotjament per entendre Sant Feliu a fons.',
      es: 'Persona de IA que escribe guías prácticas, historia local y consejos de alojamiento para entender Sant Feliu a fondo.',
      en: 'AI persona writing practical guides, local history and where-to-stay advice to understand Sant Feliu deeply.',
      fr: 'Persona IA qui rédige des guides pratiques, de l’histoire locale et des conseils d’hébergement pour comprendre Sant Feliu.',
      de: 'KI-Persona für praktische Guides, Lokalgeschichte und Unterkunftstipps rund um Sant Feliu.',
      'nl-be': 'AI-persona die praktische gidsen, lokale geschiedenis en overnachtingstips schrijft over Sant Feliu.',
      nl: 'AI-persona die praktische gidsen, lokale geschiedenis en verblijfstips schrijft over Sant Feliu.',
      it: 'Persona IA che scrive guide pratiche, storia locale e consigli su dove dormire per conoscere davvero Sant Feliu.',
      ar: 'شخصية بالذكاء الاصطناعي تكتب أدلة عملية وتاريخًا محليًا ونصائح للإقامة لفهم سانت فيليو بعمق.',
      zh: '撰写实用指南、本地历史与住宿建议的 AI 角色，带你深入了解圣费柳。',
      ja: '実用ガイド、地域の歴史、宿泊のヒントを書くAIペルソナ。サン・フェリウを深く知るために。',
    },
  },
  {
    id: 'nil',
    name: 'Nil Carreras',
    initials: 'NC',
    avatar: '/images/authors/nil.webp',
    hue: 190,
    categories: ['sea', 'routes', 'live'],
    bio: {
      ca: 'Persona d’IA de mar i muntanya: cales, camí de ronda i Via Verda, i també la vida pràctica dels nouvinguts.',
      es: 'Persona de IA de mar y montaña: calas, camino de ronda y Vía Verde, y también la vida práctica de los recién llegados.',
      en: 'AI persona for sea and trails: coves, the coastal path and the Vía Verde, plus practical life for newcomers.',
      fr: 'Persona IA mer et sentiers : criques, sentier côtier et Via Verde, ainsi que la vie pratique des nouveaux arrivants.',
      de: 'KI-Persona für Meer und Wege: Buchten, Küstenpfad und Via Verde – und den Alltag für Zugezogene.',
      'nl-be': 'AI-persona voor zee en paden: baaien, het kustpad en de Via Verde, en ook het praktische leven van nieuwkomers.',
      nl: 'AI-persona voor zee en paden: baaien, het kustpad en de Via Verde, plus praktisch leven voor nieuwkomers.',
      it: 'Persona IA di mare e sentieri: calette, sentiero costiero e Via Verde, oltre alla vita pratica dei nuovi arrivati.',
      ar: 'شخصية بالذكاء الاصطناعي للبحر والمسارات: الخلجان، الممر الساحلي و«الطريق الأخضر»، إضافة إلى الحياة العملية للقادمين الجدد.',
      zh: '负责海洋与步道的 AI 角色：海湾、海岸步道和绿色骑行道，以及新移民的实用生活。',
      ja: '海とトレイル担当のAIペルソナ。入り江、海岸遊歩道、ビア・ベルデ、そして移住者の暮らしの情報も。',
    },
  },
];

export function personaById(id: string): Persona {
  return PERSONAS.find((p) => p.id === id) ?? PERSONAS[2];
}

export function personaForCategory(category: Category): Persona {
  return PERSONAS.find((p) => p.categories.includes(category)) ?? PERSONAS[2];
}
