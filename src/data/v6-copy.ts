import type { Locale } from '../i18n/locales';

export interface V6Moment {
  tab: string;
  title: string;
  desc: string;
  cta: string;
  slug: string;
  image: string;
  alt: string;
  objPos: string;
  credit: string;
}

export interface V6Wind {
  name: string;
  from: string;
  deg: string;
  verdict: string;
  reason: string;
}

export interface V6Copy {
  home: string;
  backHome: string;
  heroTitle: string;
  heroPhotoCredit: string;
  dayHeading: string;
  dayAria: string;
  moments: [V6Moment, V6Moment, V6Moment, V6Moment];
  upcomingHeading: string;
  seeAllAgenda: string;
  today: string;
  tomorrow: string;
  tbcVenue: string;
  tbcTimeVenue: string;
  untilWord: string;
  kidsTitleLine1: string;
  kidsTitleLine2: string;
  kidsDesc: string;
  kidsCta: string;
  kidsCredit: string;
  h48Title: string;
  h48Desc: string;
  h48Open: string;
  h48Close: string;
  h48Credit: string;
  h48Days: [
    { title: string; rows: [string, string][] },
    { title: string; rows: [string, string][] },
  ];
  moreStories: string;
  keepGoing: string;
  agendaIntro: string;
  allYear: string;
  exhibitions: string;
  untilDatePrefix: string;
  footerColorNote: string;
  windTitle: string;
  windSub: string;
  windAria: string;
  winds: [V6Wind, V6Wind, V6Wind];
  aiInlineBadge: string;
}

const MOMENT_IMAGES = {
  morn: { image: '/images/v6/mussols.webp?v=hd2', objPos: '50% 50%', credit: 'Mirador de les Modistes · Jopparn, CC BY-SA 4.0', slug: 'cales-sant-feliu-guixols-guia-costa-accessos-consells' },
  noon: { image: '/images/v6/arros.webp?v=hd2', objPos: '50% 50%', credit: 'Arròs mariner · Kent Wang, CC BY-SA 2.0', slug: 'com-menjar-arros-costa-brava-tipus-ordre-costums' },
  aft: { image: '/images/v6/sagaro.webp?v=hd2', objPos: '55% 55%', credit: 'Camí de Ronda, s’Agaró · Jlmartir, CC BY-SA 4.0', slug: 'rutes-senderisme-sant-feliu-guixols-ardenya-wikiloc' },
  night: { image: '/images/v6/monestir-nit.webp?v=hd2', objPos: '65% 45%', credit: 'El Monestir · Vrac, CC BY-SA 4.0', slug: 'festival-porta-ferrada-historia-guia-practica' },
};

export const V6_COPY: Record<Locale, V6Copy> = {
  ca: {
    home: 'Portada',
    backHome: 'Tornar a la portada',
    heroTitle: 'Guia local de Sant Feliu de Guíxols',
    heroPhotoCredit: 'Badia de Sant Feliu · Sgroey, CC BY-SA 4.0',
    dayHeading: 'Un dia a Sant Feliu',
    dayAria: 'Moment del dia',
    moments: [
      { tab: 'Matí', title: 'Al matí, una cala', desc: 'Sis cales, de la del Molí a les Vigues: com baixar-hi, si hi ha sorra o roca i quin vent l’espatlla.', cta: 'Explorar les cales', alt: 'Velers i barques fondejats a la Cala dels Mussols', ...MOMENT_IMAGES.morn },
      { tab: 'Migdia', title: 'Al migdia, arròs', desc: 'Sec i amb socarrat, melós o de cullera. Es demana per a dos i triga uns vint minuts: si arriba en cinc, desconfia’n.', cta: 'Triar l’arròs', alt: 'Arròs acabat de fer amb musclos, cloïsses i calamar', ...MOMENT_IMAGES.noon },
      { tab: 'Tarda', title: 'De Sant Pol a s’Agaró, a peu', desc: 'El camí de ronda deixa enrere Sant Pol, voreja s’Agaró entre pins i miradors i acaba a sa Conca: poc més de 2 km, amples i fàcils.', cta: 'Veure el passeig', alt: 'Camí de ronda cap a la platja de Sant Pol', ...MOMENT_IMAGES.aft },
      { tab: 'Nit', title: 'El festival amb nom de porta', desc: 'La Porta Ferrada és el més antic que resta en peu del Monestir. Des dels anys cinquanta dona nom a les nits de música d’estiu.', cta: 'Llegir-ne la història', alt: 'El Monestir de Sant Feliu il·luminat de nit', ...MOMENT_IMAGES.night },
    ],
    upcomingHeading: 'Propers dies',
    seeAllAgenda: 'Veure tota l’agenda',
    today: 'Avui',
    tomorrow: 'Demà',
    tbcVenue: 'Lloc per confirmar',
    tbcTimeVenue: 'Hora i lloc per confirmar',
    untilWord: 'fins a les',
    kidsTitleLine1: 'Sant Feliu',
    kidsTitleLine2: 'amb nens',
    kidsDesc: 'Dues platges amb serveis, els Jardins Juli Garreta al costat del passeig i un Museu de la Joguina per quan plou.',
    kidsCta: 'Veure els plans en família',
    kidsCredit: 'Platja de Sant Pol · Beatriz Vidal, CC BY-SA 4.0',
    h48Title: 'hores a Sant Feliu',
    h48Desc: 'El Monestir, el port i Sant Elm el primer dia. El camí de ronda fins a s’Agaró, el segon.',
    h48Open: 'Veure l’itinerari',
    h48Close: 'Tancar l’itinerari',
    h48Credit: 'Platja de Sant Feliu · Kritzolina, CC BY-SA 4.0',
    h48Days: [
      {
        title: 'Dia 1, el centre i el port',
        rows: [
          ['Matí', 'El Monestir i la Porta Ferrada, i d’allà pels carrers del centre fins a la Rambla Vidal.'],
          ['Migdia', 'El Passeig del Mar i la badia. Per dinar, gairebé tot és entre el passeig i la Rambla.'],
          ['Tarda', 'El port i la pujada a Sant Elm, curta però dreta.'],
        ],
      },
      {
        title: 'Dia 2, el mar fins a s’Agaró',
        rows: [
          ['Matí', 'El camí de ronda, de Sant Pol a la platja de sa Conca. Porta aigua i una capa lleugera.'],
          ['Tarda', 'Alguna cosa tranquil·la: l’Espai Carmen Thyssen, si hi ha exposició, o el Museu de la Joguina.'],
          ['Al capvespre', 'De tornada al passeig o al moll, a veure com s’apaga la badia.'],
        ],
      },
    ],
    moreStories: 'Més històries',
    keepGoing: 'Continua per aquí',
    agendaIntro: 'De desembre a març. Els horaris poden canviar: confirma’ls a Visit Guíxols abans de sortir.',
    allYear: 'Tot l’any',
    exhibitions: 'Exposicions',
    untilDatePrefix: 'fins al',
    footerColorNote: 'Totes les fotos porten retoc de color.',
    windTitle: 'Mira el vent abans de baixar',
    windSub: 'A Sant Feliu, el vent decideix com està el mar. Tria el d’avui.',
    windAria: 'Vent d’avui',
    winds: [
      { name: 'Tramuntana', from: 'Tramuntana, del nord', deg: '0deg', verdict: 'Vés a ponent o busca una cala arrecerada.', reason: 'És on l’aigua acostuma a estar més tranquil·la i clara.' },
      { name: 'Llevant', from: 'Llevant, de l’est', deg: '90deg', verdict: 'Evita les cales estretes.', reason: 'La maror entra amb força contra les roques i pot fer perillós el bany en cales estretes.' },
      { name: 'Garbí', from: 'Garbí, del sud-oest', deg: '225deg', verdict: 'Evita les cales estretes.', reason: 'La maror entra amb força contra les roques i pot fer perillós el bany en cales estretes.' },
    ],
    aiInlineBadge: 'Generat amb IA, sense revisió humana',
  },
  es: {
    home: 'Portada',
    backHome: 'Volver a la portada',
    heroTitle: 'Guía local de Sant Feliu de Guíxols',
    heroPhotoCredit: 'Badia de Sant Feliu · Sgroey, CC BY-SA 4.0',
    dayHeading: 'Un día en Sant Feliu',
    dayAria: 'Momento del día',
    moments: [
      { tab: 'Mañana', title: 'Por la mañana, una cala', desc: 'Seis calas, de la del Molí a les Vigues: cómo bajar a cada una, si hay arena o roca y qué viento la estropea.', cta: 'Explorar las calas', alt: 'Veleros y barcas fondeados en la Cala dels Mussols', ...MOMENT_IMAGES.morn },
      { tab: 'Mediodía', title: 'A mediodía, arroz', desc: 'Seco y con socarrat, meloso o de cuchara. Se pide para dos y tarda unos veinte minutos: si llega en cinco, desconfía.', cta: 'Elegir el arroz', alt: 'Un arroz recién hecho con mejillones, almejas y calamar', ...MOMENT_IMAGES.noon },
      { tab: 'Tarde', title: 'De Sant Pol a s’Agaró, a pie', desc: 'El camí de ronda deja atrás la playa de Sant Pol, rodea s’Agaró entre pinos y miradores y acaba en sa Conca: algo más de 2 km, anchos y fáciles.', cta: 'Ver el paseo', alt: 'El camí de ronda baja hacia la playa de Sant Pol', ...MOMENT_IMAGES.aft },
      { tab: 'Noche', title: 'El festival con nombre de puerta', desc: 'La Porta Ferrada es lo más antiguo que queda en pie del Monestir. Desde los años cincuenta da nombre a las noches de música de julio y agosto.', cta: 'Leer su historia', alt: 'El Monestir de Sant Feliu iluminado de noche', ...MOMENT_IMAGES.night },
    ],
    upcomingHeading: 'Próximos días',
    seeAllAgenda: 'Ver toda la agenda',
    today: 'Hoy',
    tomorrow: 'Mañana',
    tbcVenue: 'Lugar por confirmar',
    tbcTimeVenue: 'Hora y lugar por confirmar',
    untilWord: 'hasta las',
    kidsTitleLine1: 'Sant Feliu',
    kidsTitleLine2: 'con niños',
    kidsDesc: 'Dos playas con servicios, los Jardins Juli Garreta junto al paseo y un museo del juguete para cuando llueve.',
    kidsCta: 'Ver los planes en familia',
    kidsCredit: 'Platja de Sant Pol · Beatriz Vidal, CC BY-SA 4.0',
    h48Title: 'horas en Sant Feliu',
    h48Desc: 'El Monestir, el puerto y Sant Elm el primer día. El camí de ronda hasta s’Agaró, el segundo.',
    h48Open: 'Ver el itinerario',
    h48Close: 'Cerrar el itinerario',
    h48Credit: 'Platja de Sant Feliu · Kritzolina, CC BY-SA 4.0',
    h48Days: [
      {
        title: 'Día 1, el centro y el puerto',
        rows: [
          ['Mañana', 'El Monestir y la Porta Ferrada, y de ahí por las calles del centro hasta la Rambla Vidal.'],
          ['Mediodía', 'El Passeig del Mar y la bahía. Para comer, casi todo está entre el paseo y la Rambla.'],
          ['Tarde', 'El puerto y la subida a Sant Elm, corta pero empinada.'],
        ],
      },
      {
        title: 'Día 2, el mar hasta s’Agaró',
        rows: [
          ['Mañana', 'El camí de ronda, de Sant Pol a la playa de sa Conca. Lleva agua y una capa ligera.'],
          ['Tarde', 'Algo tranquilo: el Espai Carmen Thyssen, si hay exposición, o el museo del juguete.'],
          ['Al caer el sol', 'De vuelta en el paseo o en el muelle, a ver cómo se apaga la bahía.'],
        ],
      },
    ],
    moreStories: 'Más historias',
    keepGoing: 'Sigue por aquí',
    agendaIntro: 'De diciembre a marzo. Los horarios pueden cambiar: confírmalos en Visit Guíxols antes de salir.',
    allYear: 'Todo el año',
    exhibitions: 'Exposiciones',
    untilDatePrefix: 'hasta el',
    footerColorNote: 'Todas las fotos llevan retoque de color.',
    windTitle: 'Mira el viento antes de bajar',
    windSub: 'En Sant Feliu, el viento decide cómo está el mar. Elige el de hoy.',
    windAria: 'Viento de hoy',
    winds: [
      { name: 'Tramuntana', from: 'Tramuntana, del norte', deg: '0deg', verdict: 'Ve a poniente o busca una cala resguardada.', reason: 'Es donde el agua suele estar más tranquila y clara.' },
      { name: 'Levante', from: 'Levante, del este', deg: '90deg', verdict: 'Evita las calas estrechas.', reason: 'La marejada entra con fuerza contra las rocas y puede hacer peligroso el baño en calas estrechas.' },
      { name: 'Garbí', from: 'Garbí, del suroeste', deg: '225deg', verdict: 'Evita las calas estrechas.', reason: 'La marejada entra con fuerza contra las rocas y puede hacer peligroso el baño en calas estrechas.' },
    ],
    aiInlineBadge: 'Generado con IA, sin revisión humana',
  },
  en: {
    home: 'Home',
    backHome: 'Back to home',
    heroTitle: 'Local guide to Sant Feliu de Guíxols',
    heroPhotoCredit: 'Badia de Sant Feliu · Sgroey, CC BY-SA 4.0',
    dayHeading: 'A day in Sant Feliu',
    dayAria: 'Time of day',
    moments: [
      { tab: 'Morning', title: 'Morning at a cove', desc: 'Six coves from El Molí to Les Vigues: how to get down, rock or sand, and which wind spoils the swim.', cta: 'Explore the coves', alt: 'Boats anchored in Cala dels Mussols', ...MOMENT_IMAGES.morn },
      { tab: 'Midday', title: 'Midday means rice', desc: 'Dry with socarrat, creamy or brothy. Ordered for two and cooked for twenty minutes: if it arrives in five, walk away.', cta: 'Choose your rice', alt: 'Freshly cooked seafood rice', ...MOMENT_IMAGES.noon },
      { tab: 'Afternoon', title: 'Sant Pol to s’Agaró on foot', desc: 'The coastal path leaves Sant Pol beach, curves around s’Agaró through pines and viewpoints and finishes at Sa Conca: just over 2 km, wide and easy.', cta: 'See the walk', alt: 'Coastal path overlooking Sant Pol beach', ...MOMENT_IMAGES.aft },
      { tab: 'Night', title: 'The festival named after a gate', desc: 'The Porta Ferrada is the oldest standing part of the Monastery. Since the 1950s it has lent its name to summer concert nights.', cta: 'Read its story', alt: 'Sant Feliu Monastery illuminated at night', ...MOMENT_IMAGES.night },
    ],
    upcomingHeading: 'Coming up',
    seeAllAgenda: 'See full calendar',
    today: 'Today',
    tomorrow: 'Tomorrow',
    tbcVenue: 'Venue TBC',
    tbcTimeVenue: 'Time & venue TBC',
    untilWord: 'until',
    kidsTitleLine1: 'Sant Feliu',
    kidsTitleLine2: 'with kids',
    kidsDesc: 'Two serviced beaches, the Juli Garreta gardens by the promenade, and a Toy Museum for rainy afternoons.',
    kidsCta: 'See family plans',
    kidsCredit: 'Platja de Sant Pol · Beatriz Vidal, CC BY-SA 4.0',
    h48Title: 'hours in Sant Feliu',
    h48Desc: 'The Monastery, the harbour and Sant Elm on day one. The coastal path to s’Agaró on day two.',
    h48Open: 'View itinerary',
    h48Close: 'Close itinerary',
    h48Credit: 'Platja de Sant Feliu · Kritzolina, CC BY-SA 4.0',
    h48Days: [
      {
        title: 'Day 1, town centre & harbour',
        rows: [
          ['Morning', 'The Monastery and Porta Ferrada, then stroll through town to Rambla Vidal.'],
          ['Midday', 'Passeig del Mar and the bay. Most lunch spots lie between the seafront and the Rambla.'],
          ['Afternoon', 'The fishing harbour and the short, steep climb up to Sant Elm.'],
        ],
      },
      {
        title: 'Day 2, coast to s’Agaró',
        rows: [
          ['Morning', 'The camí de ronda from Sant Pol to Sa Conca beach. Bring water and a light layer.'],
          ['Afternoon', 'Take it slow: Espai Carmen Thyssen when open, or the Toy Museum.'],
          ['Sunset', 'Back on the promenade or the pier to watch the bay fade into dusk.'],
        ],
      },
    ],
    moreStories: 'More stories',
    keepGoing: 'Keep exploring',
    agendaIntro: 'December through March. Times can change — double-check Visit Guíxols before heading out.',
    allYear: 'Year-round',
    exhibitions: 'Exhibitions',
    untilDatePrefix: 'until',
    footerColorNote: 'All photographs are color-graded.',
    windTitle: 'Check the wind before going down',
    windSub: 'In Sant Feliu, wind decides the sea state. Pick today’s wind.',
    windAria: 'Today’s wind',
    winds: [
      { name: 'Tramuntana', from: 'Tramuntana, from the north', deg: '0deg', verdict: 'Head west or pick a sheltered cove.', reason: 'That is where the water tends to stay calmest and clearest.' },
      { name: 'Levante', from: 'Levante, from the east', deg: '90deg', verdict: 'Skip narrow rocky coves.', reason: 'Swell pushes straight into the rocks and can make swimming in tight coves dangerous.' },
      { name: 'Garbí', from: 'Garbí, from the southwest', deg: '225deg', verdict: 'Skip narrow rocky coves.', reason: 'Swell pushes straight into the rocks and can make swimming in tight coves dangerous.' },
    ],
    aiInlineBadge: 'AI-generated, unreviewed',
  },
  fr: {
    home: 'Accueil',
    backHome: 'Retour à l’accueil',
    heroTitle: 'Guide local de Sant Feliu de Guíxols',
    heroPhotoCredit: 'Badia de Sant Feliu · Sgroey, CC BY-SA 4.0',
    dayHeading: 'Une journée à Sant Feliu',
    dayAria: 'Moment de la journée',
    moments: [
      { tab: 'Matin', title: 'Le matin, une crique', desc: 'Six criques, d’El Molí à Les Vigues : accès, sable ou roche, et quel vent gâche la baignade.', cta: 'Explorer les criques', alt: 'Voiliers à Cala dels Mussols', ...MOMENT_IMAGES.morn },
      { tab: 'Midi', title: 'À midi, du riz', desc: 'Sec au socarrat, crémeux ou en bouillon. Commandé pour deux, vingt minutes de cuisson.', cta: 'Choisir son riz', alt: 'Riz aux fruits de mer', ...MOMENT_IMAGES.noon },
      { tab: 'Après-midi', title: 'De Sant Pol à s’Agaró à pied', desc: 'Le sentier côtier quitte Sant Pol, longe s’Agaró entre pins et belvédères jusqu’à Sa Conca : un peu plus de 2 km faciles.', cta: 'Voir la balade', alt: 'Sentier côtier vers Sant Pol', ...MOMENT_IMAGES.aft },
      { tab: 'Soir', title: 'Le festival au nom de porte', desc: 'La Porta Ferrada est le plus ancien vestige du Monastère. Depuis les années 1950, elle donne son nom aux concerts d’été.', cta: 'Lire son histoire', alt: 'Le Monastère illuminé la nuit', ...MOMENT_IMAGES.night },
    ],
    upcomingHeading: 'Prochains jours',
    seeAllAgenda: 'Voir tout l’agenda',
    today: 'Aujourd’hui',
    tomorrow: 'Demain',
    tbcVenue: 'Lieu à confirmer',
    tbcTimeVenue: 'Horaire et lieu à confirmer',
    untilWord: 'jusqu’à',
    kidsTitleLine1: 'Sant Feliu',
    kidsTitleLine2: 'avec enfants',
    kidsDesc: 'Deux plages équipées, les Jardins Juli Garreta au bord de la promenade et un musée du jouet pour les jours de pluie.',
    kidsCta: 'Voir les plans en famille',
    kidsCredit: 'Platja de Sant Pol · Beatriz Vidal, CC BY-SA 4.0',
    h48Title: 'heures à Sant Feliu',
    h48Desc: 'Le Monastère, le port et Sant Elm le premier jour. Le sentier côtier jusqu’à s’Agaró le second.',
    h48Open: 'Voir l’itinéraire',
    h48Close: 'Fermer l’itinéraire',
    h48Credit: 'Platja de Sant Feliu · Kritzolina, CC BY-SA 4.0',
    h48Days: [
      {
        title: 'Jour 1, le centre et le port',
        rows: [
          ['Matin', 'Le Monastère et la Porta Ferrada, puis les ruelles du centre jusqu’à la Rambla Vidal.'],
          ['Midi', 'Le Passeig del Mar et la baie : la plupart des bonnes tables se trouvent entre mer et Rambla.'],
          ['Après-midi', 'Le port et la montée vers Sant Elm, courte mais raide.'],
        ],
      },
      {
        title: 'Jour 2, la côte vers s’Agaró',
        rows: [
          ['Matin', 'Le camí de ronda de Sant Pol à la plage de Sa Conca. Prenez de l’eau et une veste légère.'],
          ['Après-midi', 'Pause tranquille : l’Espai Carmen Thyssen ou le musée du jouet.'],
          ['Coucher du soleil', 'Retour sur la promenade ou la jetée pour voir la baie s’éteindre.'],
        ],
      },
    ],
    moreStories: 'Plus d’histoires',
    keepGoing: 'Continuer ici',
    agendaIntro: 'De décembre à mars. Les horaires peuvent évoluer : vérifiez sur Visit Guíxols avant de partir.',
    allYear: 'Toute l’année',
    exhibitions: 'Expositions',
    untilDatePrefix: 'jusqu’au',
    footerColorNote: 'Toutes les photos sont étalonnées.',
    windTitle: 'Regardez le vent avant de descendre',
    windSub: 'À Sant Feliu, le vent dicte l’état de la mer. Choisissez celui du jour.',
    windAria: 'Vent du jour',
    winds: [
      { name: 'Tramuntana', from: 'Tramontane, du nord', deg: '0deg', verdict: 'Allez vers l’ouest ou dans une crique abritée.', reason: 'L’eau y reste généralement plus calme et transparente.' },
      { name: 'Llevant', from: 'Levant, de l’est', deg: '90deg', verdict: 'Évitez les criques étroites.', reason: 'La houle frappe fort les rochers et rend la baignade dangereuse.' },
      { name: 'Garbí', from: 'Garbí, du sud-ouest', deg: '225deg', verdict: 'Évitez les criques étroites.', reason: 'La houle frappe fort les rochers et rend la baignade dangereuse.' },
    ],
    aiInlineBadge: 'Généré par IA, sans relecture humaine',
  },
  de: {
    home: 'Startseite',
    backHome: 'Zurück zur Startseite',
    heroTitle: 'Lokaler Guide für Sant Feliu de Guíxols',
    heroPhotoCredit: 'Badia de Sant Feliu · Sgroey, CC BY-SA 4.0',
    dayHeading: 'Ein Tag in Sant Feliu',
    dayAria: 'Tageszeit',
    moments: [
      { tab: 'Morgen', title: 'Morgens in eine Bucht', desc: 'Sechs Buchten von El Molí bis Les Vigues: Zugang, Sand oder Fels und welcher Wind stört.', cta: 'Buchten entdecken', alt: 'Boote in der Cala dels Mussols', ...MOMENT_IMAGES.morn },
      { tab: 'Mittag', title: 'Mittags gibt es Reis', desc: 'Trocken mit Socarrat, cremig oder mit Brühe. Für zwei bestellt und zwanzig Minuten gekocht.', cta: 'Reis wählen', alt: 'Frisch gekochter Meeresfrüchte-Reis', ...MOMENT_IMAGES.noon },
      { tab: 'Nachmittag', title: 'Zu Fuß von Sant Pol nach s’Agaró', desc: 'Der Küstenpfad führt ab Sant Pol durch Pinien und Aussichtspunkte bis Sa Conca: gut 2 km, breit und leicht.', cta: 'Spaziergang ansehen', alt: 'Küstenpfad bei Sant Pol', ...MOMENT_IMAGES.aft },
      { tab: 'Abend', title: 'Das Festival mit dem Namen eines Tors', desc: 'Die Porta Ferrada ist der älteste Teil des Klosters. Seit den 1950ern gibt sie den Sommerkonzerten ihren Namen.', cta: 'Geschichte lesen', alt: 'Kloster Sant Feliu bei Nacht', ...MOMENT_IMAGES.night },
    ],
    upcomingHeading: 'Nächste Tage',
    seeAllAgenda: 'Ganzen Kalender ansehen',
    today: 'Heute',
    tomorrow: 'Morgen',
    tbcVenue: 'Ort folgt',
    tbcTimeVenue: 'Zeit & Ort folgen',
    untilWord: 'bis',
    kidsTitleLine1: 'Sant Feliu',
    kidsTitleLine2: 'mit Kindern',
    kidsDesc: 'Zwei Strände mit Service, die Gärten Juli Garreta an der Promenade und ein Spielzeugmuseum für Regentage.',
    kidsCta: 'Familienpläne ansehen',
    kidsCredit: 'Platja de Sant Pol · Beatriz Vidal, CC BY-SA 4.0',
    h48Title: 'Stunden in Sant Feliu',
    h48Desc: 'Kloster, Hafen und Sant Elm am ersten Tag. Der Küstenpfad bis s’Agaró am zweiten.',
    h48Open: 'Reiseplan öffnen',
    h48Close: 'Reiseplan schließen',
    h48Credit: 'Platja de Sant Feliu · Kritzolina, CC BY-SA 4.0',
    h48Days: [
      {
        title: 'Tag 1, Zentrum & Hafen',
        rows: [
          ['Morgen', 'Kloster und Porta Ferrada, dann durch die Altstadt bis zur Rambla Vidal.'],
          ['Mittag', 'Passeig del Mar und die Bucht — fast alle Lokale liegen zwischen Promenade und Rambla.'],
          ['Nachmittag', 'Hafen und der kurze, steile Aufstieg nach Sant Elm.'],
        ],
      },
      {
        title: 'Tag 2, Küste nach s’Agaró',
        rows: [
          ['Morgen', 'Camí de ronda von Sant Pol bis Sa Conca. Wasser und leichte Jacke mitnehmen.'],
          ['Nachmittag', 'Ruhig ausklingen lassen: Espai Carmen Thyssen oder Spielzeugmuseum.'],
          ['Sonnenuntergang', 'Zurück an der Promenade oder Mole die Abendstimmung über der Bucht genießen.'],
        ],
      },
    ],
    moreStories: 'Weitere Geschichten',
    keepGoing: 'Hier weiterlesen',
    agendaIntro: 'Von Dezember bis März. Zeiten können sich ändern — bitte vorab bei Visit Guíxols prüfen.',
    allYear: 'Das ganze Jahr',
    exhibitions: 'Ausstellungen',
    untilDatePrefix: 'bis',
    footerColorNote: 'Alle Fotos sind farbbearbeitet.',
    windTitle: 'Prüfe den Wind vor dem Abstieg',
    windSub: 'In Sant Feliu bestimmt der Wind das Meer. Wähle den heutigen Wind.',
    windAria: 'Heutiger Wind',
    winds: [
      { name: 'Tramuntana', from: 'Tramuntana, aus Nord', deg: '0deg', verdict: 'Geh nach Westen oder in eine geschützte Bucht.', reason: 'Dort bleibt das Wasser meist am ruhigsten und klarsten.' },
      { name: 'Llevant', from: 'Llevant, aus Ost', deg: '90deg', verdict: 'Meide enge Felsbuchten.', reason: 'Die Dünung schlägt kräftig gegen die Felsen und macht das Baden riskant.' },
      { name: 'Garbí', from: 'Garbí, aus Südwest', deg: '225deg', verdict: 'Meide enge Felsbuchten.', reason: 'Die Dünung schlägt kräftig gegen die Felsen und macht das Baden riskant.' },
    ],
    aiInlineBadge: 'KI-generiert, ungeprüft',
  },
  'nl-be': {
    home: 'Startpagina',
    backHome: 'Terug naar startpagina',
    heroTitle: 'Lokale gids voor Sant Feliu de Guíxols',
    heroPhotoCredit: 'Badia de Sant Feliu · Sgroey, CC BY-SA 4.0',
    dayHeading: 'Een dag in Sant Feliu',
    dayAria: 'Moment van de dag',
    moments: [
      { tab: 'Ochtend', title: '’s Ochtends een baai', desc: 'Zes baaien van El Molí tot Les Vigues: hoe je er raakt, rots of zand, en welke wind stoort.', cta: 'Baaien ontdekken', alt: 'Boten in Cala dels Mussols', ...MOMENT_IMAGES.morn },
      { tab: 'Middag', title: '’s Middags rijst', desc: 'Droog met socarrat, romig of met bouillon. Per twee besteld en twintig minuten gegaard.', cta: 'Kies je rijst', alt: 'Verse zeevruchtenrijst', ...MOMENT_IMAGES.noon },
      { tab: 'Namiddag', title: 'Te voet van Sant Pol naar s’Agaró', desc: 'Het kustpad vertrekt aan Sant Pol, kronkelt langs pijnbomen en uitzichtpunten tot Sa Conca: iets meer dan 2 km.', cta: 'Bekijk de wandeling', alt: 'Kustpad naar Sant Pol', ...MOMENT_IMAGES.aft },
      { tab: 'Avond', title: 'Het festival genoemd naar een poort', desc: 'De Porta Ferrada is het oudste deel van het Klooster en geeft sinds de jaren 50 zijn naam aan de zomerconcerten.', cta: 'Lees het verhaal', alt: 'Het klooster ’s avonds verlicht', ...MOMENT_IMAGES.night },
    ],
    upcomingHeading: 'Komende dagen',
    seeAllAgenda: 'Volledige agenda bekijken',
    today: 'Vandaag',
    tomorrow: 'Morgen',
    tbcVenue: 'Locatie volgt',
    tbcTimeVenue: 'Uur en locatie volgen',
    untilWord: 'tot',
    kidsTitleLine1: 'Sant Feliu',
    kidsTitleLine2: 'met kinderen',
    kidsDesc: 'Twee stranden met voorzieningen, de Juli Garreta-tuinen aan de dijk en een speelgoedmuseum bij regen.',
    kidsCta: 'Bekijk gezinsplannen',
    kidsCredit: 'Platja de Sant Pol · Beatriz Vidal, CC BY-SA 4.0',
    h48Title: 'uur in Sant Feliu',
    h48Desc: 'Het Klooster, de haven en Sant Elm op dag één. Het kustpad naar s’Agaró op dag twee.',
    h48Open: 'Bekijk het programma',
    h48Close: 'Sluit het programma',
    h48Credit: 'Platja de Sant Feliu · Kritzolina, CC BY-SA 4.0',
    h48Days: [
      {
        title: 'Dag 1, centrum & haven',
        rows: [
          ['Ochtend', 'Het Klooster en de Porta Ferrada, daarna door de straatjes naar de Rambla Vidal.'],
          ['Middag', 'De Passeig del Mar en de baai. Lunchen doe je tussen de dijk en de Rambla.'],
          ['Namiddag', 'De haven en de korte, steile klim naar Sant Elm.'],
        ],
      },
      {
        title: 'Dag 2, langs zee naar s’Agaró',
        rows: [
          ['Ochtend', 'De camí de ronda van Sant Pol tot Sa Conca. Neem water en een licht laagje mee.'],
          ['Namiddag', 'Rustig aan: Espai Carmen Thyssen of het speelgoedmuseum.'],
          ['Zonsondergang', 'Terug aan de dijk of pier om de baai te zien verstommen.'],
        ],
      },
    ],
    moreStories: 'Meer verhalen',
    keepGoing: 'Lees verder',
    agendaIntro: 'Van december tot maart. Uren kunnen wijzigen: bevestig vooraf bij Visit Guíxols.',
    allYear: 'Het hele jaar door',
    exhibitions: 'Tentoonstellingen',
    untilDatePrefix: 'tot',
    footerColorNote: 'Alle foto’s zijn kleurbewerkt.',
    windTitle: 'Check de wind voor je afdaalt',
    windSub: 'In Sant Feliu bepaalt de wind de zee. Kies de wind van vandaag.',
    windAria: 'Wind van vandaag',
    winds: [
      { name: 'Tramuntana', from: 'Tramuntana, uit het noorden', deg: '0deg', verdict: 'Ga naar het westen of een beschutte baai.', reason: 'Daar blijft het water doorgaans het kalmst en helderst.' },
      { name: 'Llevant', from: 'Llevant, uit het oosten', deg: '90deg', verdict: 'Vermijd smalle rotsbaaien.', reason: 'De deining slaat krachtig tegen de rotsen en maakt zwemmen gevaarlijk.' },
      { name: 'Garbí', from: 'Garbí, uit het zuidwesten', deg: '225deg', verdict: 'Vermijd smalle rotsbaaien.', reason: 'De deining slaat krachtig tegen de rotsen en maakt zwemmen gevaarlijk.' },
    ],
    aiInlineBadge: 'Gemaakt met AI, niet menselijk nagelezen',
  },
  nl: {
    home: 'Home',
    backHome: 'Terug naar home',
    heroTitle: 'Lokale gids voor Sant Feliu de Guíxols',
    heroPhotoCredit: 'Badia de Sant Feliu · Sgroey, CC BY-SA 4.0',
    dayHeading: 'Een dag in Sant Feliu',
    dayAria: 'Moment van de dag',
    moments: [
      { tab: 'Ochtend', title: '’s Ochtends een baai', desc: 'Zes baaien van El Molí tot Les Vigues: bereikbaarheid, zand of rots en welke wind roet in het eten gooit.', cta: 'Baaien ontdekken', alt: 'Boten in Cala dels Mussols', ...MOMENT_IMAGES.morn },
      { tab: 'Middag', title: '’s Middags rijst', desc: 'Droog met socarrat, romig of met bouillon. Voor twee besteld en twintig minuten gegaard.', cta: 'Kies je rijst', alt: 'Verse zeevruchtenrijst', ...MOMENT_IMAGES.noon },
      { tab: 'Namiddag', title: 'Te voet van Sant Pol naar s’Agaró', desc: 'Het kustpad vertrekt vanaf Sant Pol langs pijnbomen en uitzichtpunten tot Sa Conca: ruim 2 km, breed en makkelijk.', cta: 'Bekijk de wandeling', alt: 'Kustpad naar Sant Pol', ...MOMENT_IMAGES.aft },
      { tab: 'Avond', title: 'Het festival genoemd naar een poort', desc: 'De Porta Ferrada is het oudste deel van het Klooster en geeft sinds de jaren 50 zijn naam aan de zomerconcerten.', cta: 'Lees het verhaal', alt: 'Het klooster ’s avonds verlicht', ...MOMENT_IMAGES.night },
    ],
    upcomingHeading: 'Komende dagen',
    seeAllAgenda: 'Volledige agenda bekijken',
    today: 'Vandaag',
    tomorrow: 'Morgen',
    tbcVenue: 'Locatie volgt',
    tbcTimeVenue: 'Tijd en locatie volgen',
    untilWord: 'tot',
    kidsTitleLine1: 'Sant Feliu',
    kidsTitleLine2: 'met kinderen',
    kidsDesc: 'Twee stranden met voorzieningen, de Juli Garreta-tuinen bij de boulevard en een speelgoedmuseum bij regen.',
    kidsCta: 'Bekijk gezinsplannen',
    kidsCredit: 'Platja de Sant Pol · Beatriz Vidal, CC BY-SA 4.0',
    h48Title: 'uur in Sant Feliu',
    h48Desc: 'Het Klooster, de haven en Sant Elm op dag één. Het kustpad naar s’Agaró op dag twee.',
    h48Open: 'Bekijk het programma',
    h48Close: 'Sluit het programma',
    h48Credit: 'Platja de Sant Feliu · Kritzolina, CC BY-SA 4.0',
    h48Days: [
      {
        title: 'Dag 1, centrum & haven',
        rows: [
          ['Ochtend', 'Het Klooster en de Porta Ferrada, daarna door het centrum naar de Rambla Vidal.'],
          ['Middag', 'De Passeig del Mar en de baai. Lunchen doe je tussen boulevard en Rambla.'],
          ['Namiddag', 'De haven en de korte, steile klim naar Sant Elm.'],
        ],
      },
      {
        title: 'Dag 2, langs zee naar s’Agaró',
        rows: [
          ['Ochtend', 'De camí de ronda van Sant Pol tot Sa Conca. Neem water en een licht vestje mee.'],
          ['Namiddag', 'Rustig aan: Espai Carmen Thyssen of het speelgoedmuseum.'],
          ['Zonsondergang', 'Terug aan de boulevard of pier om de avond over de baai te zien vallen.'],
        ],
      },
    ],
    moreStories: 'Meer verhalen',
    keepGoing: 'Lees verder',
    agendaIntro: 'Van december tot maart. Tijden kunnen wijzigen: check vooraf bij Visit Guíxols.',
    allYear: 'Het hele jaar door',
    exhibitions: 'Tentoonstellingen',
    untilDatePrefix: 'tot',
    footerColorNote: 'Alle foto’s zijn kleurbewerkt.',
    windTitle: 'Check de wind voor je afdaalt',
    windSub: 'In Sant Feliu bepaalt de wind de zee. Kies de wind van vandaag.',
    windAria: 'Wind van vandaag',
    winds: [
      { name: 'Tramuntana', from: 'Tramuntana, uit het noorden', deg: '0deg', verdict: 'Ga naar het westen of een beschutte baai.', reason: 'Daar blijft het water doorgaans het rustigst en helderst.' },
      { name: 'Llevant', from: 'Llevant, uit het oosten', deg: '90deg', verdict: 'Vermijd smalle rotsbaaien.', reason: 'De deining slaat hard tegen de rotsen en maakt zwemmen gevaarlijk.' },
      { name: 'Garbí', from: 'Garbí, uit het zuidwesten', deg: '225deg', verdict: 'Vermijd smalle rotsbaaien.', reason: 'De deining slaat hard tegen de rotsen en maakt zwemmen gevaarlijk.' },
    ],
    aiInlineBadge: 'AI-gegenereerd, niet menselijk gecontroleerd',
  },
  it: {
    home: 'Home',
    backHome: 'Torna alla home',
    heroTitle: 'Guida locale di Sant Feliu de Guíxols',
    heroPhotoCredit: 'Badia de Sant Feliu · Sgroey, CC BY-SA 4.0',
    dayHeading: 'Un giorno a Sant Feliu',
    dayAria: 'Momento della giornata',
    moments: [
      { tab: 'Mattina', title: 'Al mattino, una caletta', desc: 'Sei calette, da El Molí a Les Vigues: come scendere, sabbia o roccia e quale vento rovina il bagno.', cta: 'Esplora le calette', alt: 'Barche a Cala dels Mussols', ...MOMENT_IMAGES.morn },
      { tab: 'Mezzogiorno', title: 'A pranzo, riso', desc: 'Asciutto col socarrat, cremoso o brodoso. Si ordina per due e cuoce venti minuti.', cta: 'Scegli il riso', alt: 'Riso ai frutti di mare', ...MOMENT_IMAGES.noon },
      { tab: 'Pomeriggio', title: 'Da Sant Pol a s’Agaró a piedi', desc: 'Il sentiero costiero lascia Sant Pol, costeggia s’Agaró tra pini e belvedere fino a Sa Conca: poco più di 2 km facili.', cta: 'Vedi la passeggiata', alt: 'Sentiero costiero verso Sant Pol', ...MOMENT_IMAGES.aft },
      { tab: 'Sera', title: 'Il festival col nome di una porta', desc: 'La Porta Ferrada è la parte più antica del Monastero e dagli anni ’50 dà nome alle notti di musica estive.', cta: 'Leggi la storia', alt: 'Monastero di Sant Feliu di notte', ...MOMENT_IMAGES.night },
    ],
    upcomingHeading: 'Prossimi giorni',
    seeAllAgenda: 'Vedi tutta l’agenda',
    today: 'Oggi',
    tomorrow: 'Domani',
    tbcVenue: 'Luogo da confermare',
    tbcTimeVenue: 'Orario e luogo da confermare',
    untilWord: 'fino alle',
    kidsTitleLine1: 'Sant Feliu',
    kidsTitleLine2: 'con bambini',
    kidsDesc: 'Due spiagge attrezzate, i giardini Juli Garreta sul lungomare e un museo del giocattolo per i giorni di pioggia.',
    kidsCta: 'Vedi i piani in famiglia',
    kidsCredit: 'Platja de Sant Pol · Beatriz Vidal, CC BY-SA 4.0',
    h48Title: 'ore a Sant Feliu',
    h48Desc: 'Il Monastero, il porto e Sant Elm il primo giorno. Il camí de ronda fino a s’Agaró il secondo.',
    h48Open: 'Vedi l’itinerario',
    h48Close: 'Chiudi l’itinerario',
    h48Credit: 'Platja de Sant Feliu · Kritzolina, CC BY-SA 4.0',
    h48Days: [
      {
        title: 'Giorno 1, centro e porto',
        rows: [
          ['Mattina', 'Monastero e Porta Ferrada, poi tra le vie del centro fino alla Rambla Vidal.'],
          ['Mezzogiorno', 'Passeig del Mar e la baia: quasi tutti i ristoranti sono tra il lungomare e la Rambla.'],
          ['Pomeriggio', 'Il porto e la breve salita ripida fino a Sant Elm.'],
        ],
      },
      {
        title: 'Giorno 2, il mare verso s’Agaró',
        rows: [
          ['Mattina', 'Camí de ronda da Sant Pol a Sa Conca. Porta acqua e una giacca leggera.'],
          ['Pomeriggio', 'Ritmo lento: Espai Carmen Thyssen o il museo del giocattolo.'],
          ['Tramonto', 'Di ritorno sul lungomare o sul molo, a guardare la baia spegnersi.'],
        ],
      },
    ],
    moreStories: 'Altre storie',
    keepGoing: 'Continua da qui',
    agendaIntro: 'Da dicembre a marzo. Gli orari possono cambiare: confermali su Visit Guíxols prima di uscire.',
    allYear: 'Tutto l’anno',
    exhibitions: 'Mostre',
    untilDatePrefix: 'fino al',
    footerColorNote: 'Tutte le foto hanno ritocco colore.',
    windTitle: 'Guarda il vento prima di scendere',
    windSub: 'A Sant Feliu il vento decide lo stato del mare. Scegli quello di oggi.',
    windAria: 'Vento di oggi',
    winds: [
      { name: 'Tramuntana', from: 'Tramontana, da nord', deg: '0deg', verdict: 'Vai a ponente o cerca una cala riparata.', reason: 'È dove l’acqua resta più calma e trasparente.' },
      { name: 'Levante', from: 'Levante, da est', deg: '90deg', verdict: 'Evita le calette strette.', reason: 'La mareggiata spinge forte contro gli scogli e rende pericoloso il bagno.' },
      { name: 'Garbí', from: 'Garbí, da sud-ovest', deg: '225deg', verdict: 'Evita le calette strette.', reason: 'La mareggiata spinge forte contro gli scogli e rende pericoloso il bagno.' },
    ],
    aiInlineBadge: 'Generato con IA, senza revisione umana',
  },
  ar: {
    home: 'الرئيسية',
    backHome: 'العودة إلى الرئيسية',
    heroTitle: 'الدليل المحلي لسانت فيليو دي غيكسولس',
    heroPhotoCredit: 'Badia de Sant Feliu · Sgroey, CC BY-SA 4.0',
    dayHeading: 'يوم في سانت فيليو',
    dayAria: 'وقت اليوم',
    moments: [
      { tab: 'صباحًا', title: 'في الصباح، خليج هادئ', desc: 'ستة خلجان من إل مولي إلى ليس فيغيس: كيف تصل، رمل أم صخر، وأي ريح تفسد السباحة.', cta: 'استكشف الخلجان', alt: 'قوارب في خليج موسولس', ...MOMENT_IMAGES.morn },
      { tab: 'ظهرًا', title: 'عند الظهيرة، طبق أرز', desc: 'جاف أو كريمي أو بمرق، يُطلب لشخصين ويُطهى عشرين دقيقة.', cta: 'اختر طبق الأرز', alt: 'طبق أرز بالمأكولات البحرية', ...MOMENT_IMAGES.noon },
      { tab: 'عصرًا', title: 'سيرًا من سانت بول إلى ساغارو', desc: 'يمتد الممر الساحلي بين الصنوبر والمطلات حتى سا كونكا: أكثر من كيلومترين بقليل وسهل المشي.', cta: 'عرض المسار', alt: 'الممر الساحلي قرب سانت بول', ...MOMENT_IMAGES.aft },
      { tab: 'مساءً', title: 'مهرجان يحمل اسم بوابة', desc: 'بورتا فيرادا أقدم ما تبقّى من الدير، ومنذ الخمسينيات يمنح اسمه لليالي الموسيقى الصيفية.', cta: 'اقرأ القصة', alt: 'الدير مضاءً ليلًا', ...MOMENT_IMAGES.night },
    ],
    upcomingHeading: 'الأيام القادمة',
    seeAllAgenda: 'عرض الأجندة كاملة',
    today: 'اليوم',
    tomorrow: 'غدًا',
    tbcVenue: 'المكان قيد التأكيد',
    tbcTimeVenue: 'الوقت والمكان قيد التأكيد',
    untilWord: 'حتى',
    kidsTitleLine1: 'سانت فيليو',
    kidsTitleLine2: 'مع الأطفال',
    kidsDesc: 'شاطئان مخدومان، وحدائق جولي غاريتا بجوار الكورنيش، ومتحف للألعاب للأيام الممطرة.',
    kidsCta: 'خطط للعائلة',
    kidsCredit: 'Platja de Sant Pol · Beatriz Vidal, CC BY-SA 4.0',
    h48Title: 'ساعة في سانت فيليو',
    h48Desc: 'الدير والميناء وسانت إلم في اليوم الأول. الممر الساحلي إلى ساغارو في اليوم الثاني.',
    h48Open: 'عرض البرنامج',
    h48Close: 'إغلاق البرنامج',
    h48Credit: 'Platja de Sant Feliu · Kritzolina, CC BY-SA 4.0',
    h48Days: [
      {
        title: 'اليوم 1، المركز والميناء',
        rows: [
          ['الصباح', 'الدير وبورتا فيرادا ثم جولة في شوارع المركز حتى رامبلا فيدال.'],
          ['الظهيرة', 'كورنيش البحر والخليج؛ أغلب المطاعم بين الكورنيش والرامبلا.'],
          ['العصر', 'الميناء والصعود القصير الحاد إلى سانت إلم.'],
        ],
      },
      {
        title: 'اليوم 2، الساحل إلى ساغارو',
        rows: [
          ['الصباح', 'الممر الساحلي من سانت بول إلى سا كونكا. احمل ماءً وسترة خفيفة.'],
          ['العصر', 'جولة هادئة في فضاء كارمن تيسن أو متحف الألعاب.'],
          ['الغروب', 'العودة إلى الكورنيش أو الرصيف لمشاهدة غروب الخليج.'],
        ],
      },
    ],
    moreStories: 'مزيد من القصص',
    keepGoing: 'تابع من هنا',
    agendaIntro: 'من ديسمبر إلى مارس. قد تتغير المواعيد: تأكد عبر Visit Guíxols قبل الخروج.',
    allYear: 'طوال العام',
    exhibitions: 'المعارض',
    untilDatePrefix: 'حتى',
    footerColorNote: 'جميع الصور معدّلة لونيًا.',
    windTitle: 'راقب الريح قبل النزول',
    windSub: 'في سانت فيليو تحدد الريح حالة البحر. اختر ريح اليوم.',
    windAria: 'ريح اليوم',
    winds: [
      { name: 'ترامونتانا', from: 'ترامونتانا، من الشمال', deg: '0deg', verdict: 'اتجه غربًا أو اختر خليجًا محميًا.', reason: 'تبقى المياه هناك أكثر هدوءًا وصفاءً عادةً.' },
      { name: 'ليفانتي', from: 'ليفانتي، من الشرق', deg: '90deg', verdict: 'تجنّب الخلجان الضيقة.', reason: 'تضرب الأمواج الصخور بقوة وقد تجعل السباحة خطرة.' },
      { name: 'غاربي', from: 'غاربي، من الجنوب الغربي', deg: '225deg', verdict: 'تجنّب الخلجان الضيقة.', reason: 'تضرب الأمواج الصخور بقوة وقد تجعل السباحة خطرة.' },
    ],
    aiInlineBadge: 'مُولَّد بالذكاء الاصطناعي دون مراجعة بشرية',
  },
  zh: {
    home: '首页',
    backHome: '返回首页',
    heroTitle: '圣费柳德吉肖尔斯本地指南',
    heroPhotoCredit: 'Badia de Sant Feliu · Sgroey, CC BY-SA 4.0',
    dayHeading: '圣费柳的一天',
    dayAria: '一天中的时段',
    moments: [
      { tab: '上午', title: '上午去一处海湾', desc: '从 El Molí 到 Les Vigues 六处海湾：怎么下去、沙滩还是礁石、什么风向不适合下水。', cta: '探索海湾', alt: '停泊在 Mussols 海湾的帆船', ...MOMENT_IMAGES.morn },
      { tab: '中午', title: '中午吃一锅海鲜饭', desc: '干饭锅巴、半汤或汤饭。通常两人起订，现煮二十分钟。', cta: '怎么选米饭', alt: '新鲜出锅的海鲜饭', ...MOMENT_IMAGES.noon },
      { tab: '下午', title: '徒步从 Sant Pol 到 s’Agaró', desc: '海岸步道从 Sant Pol 出发，穿过松林和观景台到 Sa Conca，两公里多，宽敞好走。', cta: '查看路线', alt: '通往 Sant Pol 海滩的海岸步道', ...MOMENT_IMAGES.aft },
      { tab: '夜晚', title: '以古门命名的音乐节', desc: 'Porta Ferrada 是修道院现存最古老的建筑，自上世纪五十年代起赋予夏季音乐节之名。', cta: '阅读历史', alt: '夜晚点亮的修道院', ...MOMENT_IMAGES.night },
    ],
    upcomingHeading: '近期活动',
    seeAllAgenda: '查看完整日程',
    today: '今天',
    tomorrow: '明天',
    tbcVenue: '地点待定',
    tbcTimeVenue: '时间与地点待定',
    untilWord: '至',
    kidsTitleLine1: '带娃玩转',
    kidsTitleLine2: '圣费柳',
    kidsDesc: '两处配套完善的海滩、海滨大道旁的 Juli Garreta 花园，以及雨天好去处玩具博物馆。',
    kidsCta: '查看亲子攻略',
    kidsCredit: 'Platja de Sant Pol · Beatriz Vidal, CC BY-SA 4.0',
    h48Title: '小时玩转圣费柳',
    h48Desc: '第一天逛修道院、港口与 Sant Elm；第二天沿海岸步道走到 s’Agaró。',
    h48Open: '展开行程',
    h48Close: '收起行程',
    h48Credit: 'Platja de Sant Feliu · Kritzolina, CC BY-SA 4.0',
    h48Days: [
      {
        title: '第 1 天，老城与港口',
        rows: [
          ['上午', '参观修道院与 Porta Ferrada，穿行老城街巷至 Rambla Vidal。'],
          ['中午', '在海滨大道与海湾附近用午餐，大多数餐馆集中在这一带。'],
          ['下午', '逛渔港并登高 Sant Elm 观景台，路短但坡陡。'],
        ],
      },
      {
        title: '第 2 天，海岸步道至 s’Agaró',
        rows: [
          ['上午', '沿海岸步道从 Sant Pol 走到 Sa Conca 海滩，带水与薄外套。'],
          ['下午', '放慢节奏：参观蒂森艺术空间或玩具博物馆。'],
          ['日落', '回到海滨大道或防波堤，看海湾夜色降临。'],
        ],
      },
    ],
    moreStories: '更多故事',
    keepGoing: '继续浏览',
    agendaIntro: '12 月至 3 月活动日程。时间可能调整，出行前请于 Visit Guíxols 核实。',
    allYear: '全年常规',
    exhibitions: '展览信息',
    untilDatePrefix: '截至',
    footerColorNote: '所有照片均经过调色处理。',
    windTitle: '下海前先看风向',
    windSub: '在圣费柳，风向决定海况。选择今天的风向。',
    windAria: '今日风向',
    winds: [
      { name: '北风 Tramuntana', from: '北风 Tramuntana', deg: '0deg', verdict: '往西侧或避风海湾去。', reason: '那里海水通常最平静清澈。' },
      { name: '东风 Llevant', from: '东风 Llevant', deg: '90deg', verdict: '避开狭窄岩湾。', reason: '涌浪直拍礁石，狭窄海湾下水存在危险。' },
      { name: '西南风 Garbí', from: '西南风 Garbí', deg: '225deg', verdict: '避开狭窄岩湾。', reason: '涌浪直拍礁石，狭窄海湾下水存在危险。' },
    ],
    aiInlineBadge: 'AI 生成，未经人工审校',
  },
  ja: {
    home: 'ホーム',
    backHome: 'ホームに戻る',
    heroTitle: 'サン・フェリウ・デ・ギホルス 地元ガイド',
    heroPhotoCredit: 'Badia de Sant Feliu · Sgroey, CC BY-SA 4.0',
    dayHeading: 'サン・フェリウの一日',
    dayAria: '時間帯',
    moments: [
      { tab: '朝', title: '朝は入り江へ', desc: 'エル・モリからレス・ビゲスまで6つの入り江。行き方、砂か岩か、注意すべき風向き。', cta: '入り江を見る', alt: 'ムソルス入り江のヨット', ...MOMENT_IMAGES.morn },
      { tab: '昼', title: '昼はお米料理', desc: 'おこげ付き、とろみ、雑炊風。2人前から注文し20分かけて炊き上げます。', cta: 'お米料理の選び方', alt: '出来立ての魚介ライス', ...MOMENT_IMAGES.noon },
      { tab: '午後', title: 'サン・ポルからサガロへ歩く', desc: '松林と展望台を巡りサ・コンカまで続く海岸遊歩道。約2kmで歩きやすい道。', cta: '散歩コースを見る', alt: 'サン・ポルへ続く海岸遊歩道', ...MOMENT_IMAGES.aft },
      { tab: '夜', title: '門の名を持つ音楽祭', desc: 'ポルタ・フェラーダは修道院最古の遺構。1950年代から夏の音楽祭の名になっています。', cta: '歴史を読む', alt: '夜にライトアップされた修道院', ...MOMENT_IMAGES.night },
    ],
    upcomingHeading: '近日開催',
    seeAllAgenda: 'カレンダーをすべて見る',
    today: '今日',
    tomorrow: '明日',
    tbcVenue: '会場未定',
    tbcTimeVenue: '日時・会場未定',
    untilWord: 'まで',
    kidsTitleLine1: '子どもと行く',
    kidsTitleLine2: 'サン・フェリウ',
    kidsDesc: '設備の整った2つのビーチ、遊歩道そばの庭園、雨の日にも楽しいおもちゃ博物館。',
    kidsCta: 'ファミリー向けプランを見る',
    kidsCredit: 'Platja de Sant Pol · Beatriz Vidal, CC BY-SA 4.0',
    h48Title: '時間で巡るサン・フェリウ',
    h48Desc: '1日目は修道院、港、サン・エルムへ。2日目は海岸遊歩道でサガロまで。',
    h48Open: 'モデルコースを見る',
    h48Close: 'モデルコースを閉じる',
    h48Credit: 'Platja de Sant Feliu · Kritzolina, CC BY-SA 4.0',
    h48Days: [
      {
        title: '1日目、中心部と港',
        rows: [
          ['朝', '修道院とポルタ・フェラーダを見学し、中心街をランブラ・ビダルへ。'],
          ['昼', 'パセイジ・デル・マールと湾。ランチは海沿いとランブラの間が中心。'],
          ['午後', '港からサン・エルム展望台へ。距離は短いが急坂です。'],
        ],
      },
      {
        title: '2日目、海沿いにサガロへ',
        rows: [
          ['朝', 'サン・ポルからサ・コンカまで海岸遊歩道を散策。水と軽い羽織り物を。'],
          ['午後', 'ゆったりとティッセン美術館分館やおもちゃ博物館へ。'],
          ['夕暮れ', '遊歩道か防波堤に戻り、湾が暮れていくのを眺める。'],
        ],
      },
    ],
    moreStories: 'その他の記事',
    keepGoing: '続けて読む',
    agendaIntro: '12月から3月のイベント予定。変更になる場合があるため、お出かけ前に Visit Guíxols でご確認ください。',
    allYear: '通年イベント',
    exhibitions: '展覧会',
    untilDatePrefix: 'まで',
    footerColorNote: 'すべての写真に色調補正を行っています。',
    windTitle: '海へ下りる前に風をチェック',
    windSub: 'サン・フェリウでは風向きが海の状態を決めます。今日の風を選んでください。',
    windAria: '今日の風',
    winds: [
      { name: 'トラムンタナ', from: 'トラムンタナ（北風）', deg: '0deg', verdict: '西側か風よけのある入り江へ。', reason: '波が穏やかで透明度が高いことが多いです。' },
      { name: 'リェバン', from: 'リェバン（東風）', deg: '90deg', verdict: '狭い岩場の入り江は避けて。', reason: 'うねりが岩に強く打ちつけ、遊泳が危険になることがあります。' },
      { name: 'ガルビ', from: 'ガルビ（南西風）', deg: '225deg', verdict: '狭い岩場の入り江は避けて。', reason: 'うねりが岩に強く打ちつけ、遊泳が危険になることがあります。' },
    ],
    aiInlineBadge: 'AI生成・人間による校閲なし',
  },
};

export function v6(locale: Locale): V6Copy {
  return V6_COPY[locale];
}
