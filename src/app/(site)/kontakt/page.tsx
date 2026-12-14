import type { Metadata } from 'next'
import KontaktPageClient from '@/components/kontakt/KontaktPageClient'
import { getContact, getShopHours } from '@/lib/content'

export const metadata: Metadata = {
  title: 'Kontakt & Öffnungszeiten',
  description:
    'Rosa Brockenhaus, Wankdorffeldstrasse 96, 3014 Bern. Öffnungszeiten, Telefon und E-Mail – für Brockenhaus, Umzug, Räumung, Reinigung und Abholung.',
  alternates: { canonical: '/kontakt' },
}

export default async function KontaktPage() {
  const [contact, shopHours] = await Promise.all([getContact(), getShopHours()])
  return <KontaktPageClient contact={contact} shopHours={shopHours} />
}
