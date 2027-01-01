import { LOCALE_META, type Locale } from '../i18n/locales';
import type { Category, UIStrings } from '../i18n/ui';
import type { Persona } from '../data/personas';
import type { AgendaEvent } from '../data/agenda';
import { imageUrl, paths, type LocalizedArticle } from './content';
import { SITE } from '../site';

export const PLACE_ID = `${SITE.url}/#sant-feliu-de-guixols`;
export const ORG_ID = `${SITE.url}/#organization`;
export const WEBSITE_ID = `${SITE.url}/#website`;

export const SANT_FELIU_PLACE = {
  '@type': ['City', 'TouristDestination'],
  '@id': PLACE_ID,
  name: SITE.town,
  alternateName: ['Sant Feliu', 'Guíxols'],
  url: 'https://visitguixols.com/',
  sameAs: [
    'https://www.wikidata.org/wiki/Q13521',
    'https://ca.wikipedia.org/wiki/Sant_Feliu_de_Gu%C3%ADxols',
    'https://en.wikipedia.org/wiki/Sant_Feliu_de_Gu%C3%ADxols',
    'https://visitguixols.com/',
  ],
  geo: {
    '@type': 'GeoCoordinates',
    latitude: SITE.lat,
    longitude: SITE.lon,
  },
  address: {
    '@type': 'PostalAddress',
    addressLocality: SITE.town,
    addressRegion: 'Girona, Catalonia',
    postalCode: '17220',
    addressCountry: 'ES',
  },
  containedInPlace: {
    '@type': 'AdministrativeArea',
    name: 'Baix Empordà, Costa Brava, Catalonia, Spain',
  },
};

export const PUBLISHER_ORG = {
  '@type': 'NewsMediaOrganization',
  '@id': ORG_ID,
  name: SITE.name,
  url: `${SITE.url}/`,
  email: SITE.email,
  logo: {
    '@type': 'ImageObject',
    url: `${SITE.url}/favicon-192x192.png`,
    width: 192,
    height: 192,
  },
  publishingPrinciples: `${SITE.url}/en/legal/ai-disclosure/`,
  areaServed: { '@id': PLACE_ID },
};

export function buildBreadcrumb(items: { name: string; url: string }[]) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

export function buildHomeJsonLd(locale: Locale, ui: UIStrings, articles: LocalizedArticle[]) {
  const pageUrl = `${SITE.url}/${locale}/`;
  const lang = LOCALE_META[locale].hreflang;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      SANT_FELIU_PLACE,
      PUBLISHER_ORG,
      {
        '@type': 'WebSite',
        '@id': WEBSITE_ID,
        name: SITE.name,
        url: `${SITE.url}/`,
        inLanguage: lang,
        description: ui.metaDescription,
        publisher: { '@id': ORG_ID },
        about: { '@id': PLACE_ID },
        potentialAction: {
          '@type': 'SearchAction',
          target: {
            '@type': 'EntryPoint',
            urlTemplate: `${SITE.url}/${locale}/?q={search_term_string}`,
          },
          'query-input': 'required name=search_term_string',
        },
      },
      {
        '@type': 'CollectionPage',
        '@id': `${pageUrl}#webpage`,
        url: pageUrl,
        name: `${SITE.name} — ${ui.tagline}`,
        description: ui.metaDescription,
        inLanguage: lang,
        isPartOf: { '@id': WEBSITE_ID },
        about: { '@id': PLACE_ID },
        mainEntity: {
          '@type': 'ItemList',
          numberOfItems: Math.min(articles.length, 10),
          itemListElement: articles.slice(0, 10).map((a, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            url: `${SITE.url}${paths.article(locale, a.slug)}`,
            name: a.entry.data.title,
          })),
        },
      },
    ],
  };
}

function madridOffset(isoDate: string): string {
  // CET (+01:00) in winter, CEST (+02:00) from 2027-03-28 (last Sunday of March)
  return isoDate >= '2027-03-28' && isoDate < '2027-10-31' ? '+02:00' : '+01:00';
}

function padTime(hhmm: string): string {
  const [h = '00', m = '00'] = hhmm.split(':');
  return `${h.padStart(2, '0')}:${m.padStart(2, '0')}:00`;
}

export function buildCategoryJsonLd(
  locale: Locale,
  category: Category,
  ui: UIStrings,
  articles: LocalizedArticle[],
  agendaEvents: AgendaEvent[] = [],
) {
  const pageUrl = `${SITE.url}${paths.category(locale, category)}`;
  const lang = LOCALE_META[locale].hreflang;
  const todayIso = new Intl.DateTimeFormat('en-CA', { timeZone: SITE.timezone }).format(new Date());
  const upcomingEvents =
    category === 'events'
      ? agendaEvents
          .filter((ev) => ev.date >= todayIso)
          .map((ev) => {
            const offset = madridOffset(ev.date);
            const startDate = ev.start ? `${ev.date}T${padTime(ev.start)}${offset}` : ev.date;
            const endDate = ev.end ? `${ev.date}T${padTime(ev.end)}${offset}` : undefined;
            const numericPrice = ev.price ? ev.price.replace(/[^\d.,]/g, '').replace(',', '.') : '';
            return {
              '@type': 'Event',
              '@id': `${pageUrl}#agenda-${ev.id}`,
              name: ev.title,
              description: ev.desc[locale] ?? ev.desc.en,
              startDate,
              ...(endDate ? { endDate } : {}),
              eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
              eventStatus: 'https://schema.org/EventScheduled',
              url: `${pageUrl}#agenda-${ev.id}`,
              inLanguage: lang,
              location: {
                '@type': 'Place',
                name: ev.venue || SITE.town,
                address: {
                  '@type': 'PostalAddress',
                  addressLocality: SITE.town,
                  addressRegion: 'Girona',
                  postalCode: '17220',
                  addressCountry: 'ES',
                },
              },
              ...(numericPrice
                ? {
                    offers: {
                      '@type': 'Offer',
                      price: numericPrice,
                      priceCurrency: 'EUR',
                      url: `${pageUrl}#agenda-${ev.id}`,
                    },
                  }
                : {}),
            };
          })
      : [];

  return {
    '@context': 'https://schema.org',
    '@graph': [
      SANT_FELIU_PLACE,
      PUBLISHER_ORG,
      {
        '@type': 'CollectionPage',
        '@id': `${pageUrl}#webpage`,
        url: pageUrl,
        name: `${ui.nav[category]} · ${SITE.name}`,
        description: ui.catDesc[category],
        inLanguage: lang,
        isPartOf: { '@id': WEBSITE_ID },
        about: { '@id': PLACE_ID },
        mainEntity: {
          '@type': 'ItemList',
          numberOfItems: articles.length,
          itemListElement: articles.slice(0, 20).map((a, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            url: `${SITE.url}${paths.article(locale, a.slug)}`,
            name: a.entry.data.title,
          })),
        },
      },
      ...upcomingEvents,
      buildBreadcrumb([
        { name: SITE.name, url: `${SITE.url}/${locale}/` },
        { name: ui.nav[category], url: pageUrl },
      ]),
    ],
  };
}

export function buildArticleJsonLd(opts: {
  locale: Locale;
  slug: string;
  article: LocalizedArticle;
  persona: Persona;
  ui: UIStrings;
}) {
  const { locale, slug, article, persona, ui } = opts;
  const { entry, lang } = article;
  const { data, body } = entry;
  const contentLang = LOCALE_META[lang].hreflang;
  const pageUrl = `${SITE.url}${paths.article(locale, slug)}`;
  const catUrl = `${SITE.url}${paths.category(locale, data.category)}`;
  const imgAbs = new URL(imageUrl(data.image), SITE.url).href;
  const words = body.trim().split(/\s+/).filter(Boolean).length;
  const isoDate = data.date.toISOString();

  return {
    '@context': 'https://schema.org',
    '@graph': [
      SANT_FELIU_PLACE,
      PUBLISHER_ORG,
      {
        '@type': data.category === 'news' ? 'NewsArticle' : 'Article',
        '@id': `${pageUrl}#article`,
        mainEntityOfPage: { '@type': 'WebPage', '@id': pageUrl },
        url: pageUrl,
        headline: data.title,
        description: data.description,
        image: {
          '@type': 'ImageObject',
          url: imgAbs,
          width: 1600,
          height: 1000,
          caption: data.imageAlt,
        },
        datePublished: isoDate,
        dateModified: isoDate,
        inLanguage: contentLang,
        articleSection: ui.nav[data.category],
        keywords: data.tags?.join(', '),
        wordCount: words,
        isAccessibleForFree: true,
        creativeWorkStatus: 'Published',
        spatialCoverage: { '@id': PLACE_ID },
        contentLocation: { '@id': PLACE_ID },
        about: [
          { '@id': PLACE_ID },
          { '@type': 'Thing', name: ui.nav[data.category] },
        ],
        author: {
          '@type': 'Person',
          name: persona.name,
          description: ui.aiPersona,
          url: `${SITE.url}${paths.authors(locale)}#${persona.id}`,
          image: new URL(persona.avatar, SITE.url).href,
        },
        publisher: { '@id': ORG_ID },
        sdPublisher: { '@id': ORG_ID },
        citation: data.sources.map((s) => s.url),
        speakable: {
          '@type': 'SpeakableSpecification',
          cssSelector: ['article h1', 'article .en'],
        },
      },
      buildBreadcrumb([
        { name: SITE.name, url: `${SITE.url}/${locale}/` },
        { name: ui.nav[data.category], url: catUrl },
        { name: data.title, url: pageUrl },
      ]),
    ],
  };
}

export function buildAuthorsJsonLd(locale: Locale, ui: UIStrings, personas: Persona[]) {
  const pageUrl = `${SITE.url}${paths.authors(locale)}`;
  const lang = LOCALE_META[locale].hreflang;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      SANT_FELIU_PLACE,
      PUBLISHER_ORG,
      {
        '@type': 'ProfilePage',
        '@id': `${pageUrl}#webpage`,
        url: pageUrl,
        name: `${ui.authorsTitle} · ${SITE.name}`,
        description: ui.authorsSub,
        inLanguage: lang,
        isPartOf: { '@id': WEBSITE_ID },
        mainEntity: {
          '@type': 'ItemList',
          itemListElement: personas.map((p, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            item: {
              '@type': 'Person',
              name: p.name,
              description: p.bio[locale],
              jobTitle: ui.aiPersona,
              url: `${pageUrl}#${p.id}`,
              image: new URL(p.avatar, SITE.url).href,
              worksFor: { '@id': ORG_ID },
            },
          })),
        },
      },
      buildBreadcrumb([
        { name: SITE.name, url: `${SITE.url}/${locale}/` },
        { name: ui.authorsTitle, url: pageUrl },
      ]),
    ],
  };
}

export function buildLegalJsonLd(opts: {
  locale: Locale;
  page: string;
  title: string;
  description?: string;
  updated?: Date;
}) {
  const { locale, page, title, description, updated } = opts;
  const pageUrl = `${SITE.url}${paths.page(locale, page)}`;
  const lang = LOCALE_META[locale].hreflang;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      PUBLISHER_ORG,
      {
        '@type': 'WebPage',
        '@id': `${pageUrl}#webpage`,
        url: pageUrl,
        name: `${title} · ${SITE.name}`,
        description,
        inLanguage: lang,
        dateModified: updated?.toISOString(),
        isPartOf: { '@id': WEBSITE_ID },
        publisher: { '@id': ORG_ID },
      },
      buildBreadcrumb([
        { name: SITE.name, url: `${SITE.url}/${locale}/` },
        { name: title, url: pageUrl },
      ]),
    ],
  };
}
