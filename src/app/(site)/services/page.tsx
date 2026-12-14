import type { Metadata } from 'next'
import ServicesPageClient from '@/components/services/ServicesPageClient'
import { getContact, getServices } from '@/lib/content'
import { JsonLd, absoluteUrl, breadcrumbJsonLd, servicePath } from '@/lib/seo'

export const metadata: Metadata = {
  title: 'Umzug, Räumung & Reinigung in Bern – Services',
  description:
    'Umzug, Wohnungsräumung, Endreinigung mit Abgabegarantie, Entsorgung und Abholung in Bern – vom gemeinnützigen Rosa Brockenhaus. Kostenlose Offerte anfragen.',
  alternates: { canonical: '/services' },
}

export default async function ServicesPage() {
  const [services, contact] = await Promise.all([getServices(), getContact()])
  return (
    <>
      <JsonLd
        data={[
          breadcrumbJsonLd([{ name: 'Services', path: '/services' }]),
          {
            '@context': 'https://schema.org',
            '@type': 'ItemList',
            name: 'Services des Rosa Brockenhaus Bern',
            itemListElement: services.map((s, i) => ({
              '@type': 'ListItem',
              position: i + 1,
              name: s.title,
              url: absoluteUrl(servicePath(s.id)),
            })),
          },
        ]}
      />
      <ServicesPageClient services={services} email={contact.email} />
    </>
  )
}
