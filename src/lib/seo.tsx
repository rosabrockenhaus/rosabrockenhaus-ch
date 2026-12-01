import 'server-only'
import type { Contact, Service, ShopHours } from '@/lib/content'

// Everything search engines and AI assistants read besides the visible text: absolute URLs and
// schema.org JSON-LD. Built from the Keystatic content, so a changed phone number or a new FAQ
// answer reaches Google, Bing and ChatGPT & co. without touching code.

export const SITE_URL = 'https://www.rosabrockenhaus.ch'
export const SITE_NAME = 'Rosa Brockenhaus Bern'

// The Google Business Profile (same place as the Maps link in Keystatic). Naming it in `sameAs`
// tells Google and AI assistants that this website and that profile, with its reviews, are one
// business. These ids never change, so they live here rather than in the CMS.
const GOOGLE_KNOWLEDGE_GRAPH_URL = 'https://www.google.com/search?kgmid=/g/11c1l72dtn'
const GOOGLE_MAPS_URL = 'https://maps.google.com/?cid=18113295358235775365'
const GEO = { '@type': 'GeoCoordinates', latitude: 46.9647374, longitude: 7.4571713 }

/** A link only counts when the editor entered a full https:// URL. */
export const isHttpsUrl = (url: string | undefined): url is string => Boolean(url && /^https:\/\/\S+$/.test(url))

/** Stable id of the organisation node, so every page's JSON-LD points at the same business. */
export const ORG_ID = `${SITE_URL}/#organization`

export const absoluteUrl = (path: string) => `${SITE_URL}${path === '/' ? '' : path}`

/** Detail page of a service, e.g. /services/raeumung. The id is a fixed Keystatic dropdown. */
export const servicePath = (id: string) => `/services/${id}`

/** Where the services are offered: the editor's text, or the city as a safe default. */
export const serviceArea = (contact: Contact) => contact.serviceArea || 'Bern'

/** Title used on the service's own page and in Google, e.g. "Wohnungsräumung in Bern". */
export const serviceHeading = (service: Service) => service.seoTitle || `${service.title} in Bern`

export const serviceDescription = (service: Service) =>
  service.metaDescription ||
  `${service.title} in Bern vom gemeinnützigen Rosa Brockenhaus: ${service.features.slice(0, 3).join(', ')}. Jetzt Offerte anfragen.`

const DAY_CODES: Record<string, string> = {
  mo: 'Monday', di: 'Tuesday', mi: 'Wednesday', do: 'Thursday', fr: 'Friday', sa: 'Saturday', so: 'Sunday',
}
const WEEK = Object.values(DAY_CODES)

/**
 * The hours are free text in Keystatic ("Mo–Fr" / "12:00–18:00"). Rows that don't read as a day
 * range and a time range (e.g. "geschlossen") are left out rather than guessed.
 */
export function openingHoursSpecification(hours: ShopHours) {
  return hours.hours.flatMap(({ days, time }) => {
    const t = time.match(/(\d{1,2})[:.](\d{2})\s*[–-]\s*(\d{1,2})[:.](\d{2})/)
    const d = days.toLowerCase().match(/^(mo|di|mi|do|fr|sa|so)\w*\.?\s*(?:[–-]\s*(mo|di|mi|do|fr|sa|so)\w*\.?)?$/)
    if (!t || !d) return []
    const from = WEEK.indexOf(DAY_CODES[d[1]])
    const to = d[2] ? WEEK.indexOf(DAY_CODES[d[2]]) : from
    if (to < from) return []
    return [{
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: WEEK.slice(from, to + 1),
      opens: `${t[1].padStart(2, '0')}:${t[2]}`,
      closes: `${t[3].padStart(2, '0')}:${t[4]}`,
    }]
  })
}

function postalAddress(contact: Contact) {
  const [postalCode, ...city] = contact.addressLine2.split(' ')
  return {
    '@type': 'PostalAddress',
    streetAddress: contact.addressLine1,
    postalCode,
    addressLocality: city.join(' ') || 'Bern',
    addressCountry: 'CH',
  }
}

/** The business itself: on every page, so each one tells crawlers who, what and where. */
export function organizationJsonLd(contact: Contact, hours: ShopHours, services: readonly Service[]) {
  return {
    '@context': 'https://schema.org',
    '@type': ['LocalBusiness', 'NGO'],
    '@id': ORG_ID,
    name: 'Rosa Brockenhaus',
    alternateName: ['Rosa Brockenhaus Bern', 'Rosa Brocki'],
    legalName: 'Rosa Brockenhaus Hilfswerkverein',
    description:
      'Gemeinnütziger Verein in Bern: Umzug, Räumung, Reinigung mit Abgabegarantie, Entsorgung und Abholung – dazu ein Brockenhaus mit Secondhand-Ware und eine Werkstätte für die berufliche Wiedereingliederung.',
    url: SITE_URL,
    logo: `${SITE_URL}/icon.jpg`,
    image: `${SITE_URL}/icon.jpg`,
    telephone: contact.phone.replace(/\s/g, ''),
    email: contact.email,
    address: postalAddress(contact),
    geo: GEO,
    hasMap: GOOGLE_MAPS_URL,
    areaServed: serviceArea(contact),
    openingHoursSpecification: openingHoursSpecification(hours),
    sameAs: [GOOGLE_KNOWLEDGE_GRAPH_URL, GOOGLE_MAPS_URL, contact.instagramUrl, contact.facebookUrl],
    foundingDate: '2010',
    knowsLanguage: 'de',
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'Services',
      itemListElement: services.map((s) => ({
        '@type': 'Offer',
        itemOffered: { '@type': 'Service', name: s.title, url: absoluteUrl(servicePath(s.id)) },
      })),
    },
  }
}

/** One service page: the service, its FAQ and where it sits in the site. */
export function serviceJsonLd(service: Service, contact: Contact) {
  const url = absoluteUrl(servicePath(service.id))
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'Service',
      '@id': `${url}#service`,
      name: serviceHeading(service),
      serviceType: service.title,
      description: serviceDescription(service),
      url,
      provider: { '@id': ORG_ID },
      areaServed: serviceArea(contact),
    },
    ...(service.faq.length
      ? [{
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: service.faq.map((item) => ({
            '@type': 'Question',
            name: item.question,
            acceptedAnswer: { '@type': 'Answer', text: item.answer },
          })),
        }]
      : []),
    breadcrumbJsonLd([
      { name: 'Services', path: '/services' },
      { name: service.title, path: servicePath(service.id) },
    ]),
  ]
}

export function breadcrumbJsonLd(trail: { name: string; path: string }[]) {
  const items = [{ name: 'Startseite', path: '/' }, ...trail]
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  }
}

/** `<` escaped so text from the CMS can never close the script tag. */
export function JsonLd({ data }: { data: unknown }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }}
    />
  )
}
