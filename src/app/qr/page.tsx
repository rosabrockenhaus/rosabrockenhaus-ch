import type { Metadata } from 'next'
import QrStudio, { type QrTarget } from '@/components/qr/QrStudio'
import { getContact, getServices } from '@/lib/content'
import { isHttpsUrl, SITE_URL, servicePath } from '@/lib/seo'
import { requireEditor } from '@/lib/editorAuth'

// Internal tool for the team: QR codes on business cards or an A4 poster, printed or saved as PDF.
// Outside the (site) group so the printout has no navbar/footer. Team only (GitHub sign-in, see
// editorAuth.ts), reached from /admin; not indexed.
export const metadata: Metadata = {
  title: 'QR-Code erstellen',
  robots: { index: false, follow: false },
}

type Props = { searchParams: Promise<{ ziel?: string; format?: string }> }

// /qr?ziel=links&format=plakat opens with that choice, e.g. as a bookmark.
export default async function QrPage({ searchParams }: Props) {
  await requireEditor('/qr')
  const { ziel, format } = await searchParams
  const [contact, services] = await Promise.all([getContact(), getServices()])

  const targets: QrTarget[] = [
    {
      id: 'review',
      label: 'Google-Bewertung',
      url: isHttpsUrl(contact.googleReviewUrl) ? contact.googleReviewUrl : '',
      display: 'Bewertung auf Google',
      title: 'Danke für Ihr Vertrauen!',
      text: 'Wie zufrieden waren Sie mit uns? Bewerten Sie uns auf Google – es dauert nur eine Minute und hilft unserem Verein sehr.',
    },
    {
      id: 'links',
      label: 'Links-Seite (alles auf einen Blick)',
      url: `${SITE_URL}/links`,
      display: 'rosabrockenhaus.ch/links',
      title: 'Alles auf einen Blick',
      text: 'Aktionen, Öffnungszeiten, Offerte für Umzug, Räumung & Reinigung und unser Instagram.',
    },
    {
      id: 'home',
      label: 'Website (Startseite)',
      url: SITE_URL,
      display: 'rosabrockenhaus.ch',
      title: 'Rosa Brockenhaus Bern',
      text: 'Brockenhaus, Umzug, Räumung, Reinigung und Entsorgung – gemeinnützig.',
    },
    ...services.map((s) => ({
      id: `service-${s.id}`,
      label: `Service: ${s.title}`,
      url: `${SITE_URL}${servicePath(s.id)}`,
      display: `rosabrockenhaus.ch${servicePath(s.id)}`,
      title: s.title,
      // The Google description is written to stand alone; the subtitle is not.
      text: s.metaDescription || `${s.title} in Bern – jetzt kostenlose Offerte anfragen.`,
    })),
    {
      id: 'custom',
      label: 'Eigener Link…',
      url: '',
      display: '',
      title: 'Rosa Brockenhaus',
      text: '',
    },
  ]

  return (
    <QrStudio
      targets={targets}
      contact={{ phone: contact.phone, address: `${contact.addressLine1}, ${contact.addressLine2}` }}
      initialTarget={ziel}
      initialFormat={format === 'plakat' ? 'poster' : format === 'karten' ? 'cards' : undefined}
    />
  )
}
