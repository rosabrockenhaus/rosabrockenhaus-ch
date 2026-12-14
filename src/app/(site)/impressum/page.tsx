import type { Metadata } from 'next'
import Link from 'next/link'
import LegalPage from '@/components/legal/LegalPage'
import { getContact, getTeam } from '@/lib/content'

export const metadata: Metadata = {
  title: 'Impressum',
  description: 'Impressum des Rosa Brockenhaus Hilfswerkverein, Bern.',
  alternates: { canonical: '/impressum' },
}

// Name and seat as in the Statuten (Art. 1). Address, contact and the president come from
// Keystatic (Kontaktdaten, Vorstand), so the page stays right when those change.
export default async function ImpressumPage() {
  const [contact, team] = await Promise.all([getContact(), getTeam()])
  const president = team.find((m) => /präsident/i.test(m.role))

  return (
    <LegalPage title="Impressum">
      <h2>Betreiber der Website</h2>
      <p>
        <strong>Rosa Brockenhaus Hilfswerkverein</strong>
        <br />
        Gemeinnütziger Verein mit Sitz in Bern
        <br />
        {contact.addressLine1}
        <br />
        {contact.addressLine2}
      </p>
      <p>
        Telefon: <a href={`tel:${contact.phone.replace(/\s/g, '')}`}>{contact.phone}</a>
        <br />
        E-Mail: <a href={`mailto:${contact.email}`}>{contact.email}</a>
      </p>

      {(contact.uid || contact.vatNumber) && (
        <p>
          {contact.uid && <>UID: {contact.uid}</>}
          {contact.uid && contact.vatNumber && <br />}
          {contact.vatNumber && <>MWST-Nr.: {contact.vatNumber}</>}
        </p>
      )}

      <h2>Vertretung</h2>
      <p>
        Der Verein wird durch seinen Vorstand vertreten
        {president ? (
          <>
            , Präsident: <strong>{president.name}</strong>.
          </>
        ) : (
          '.'
        )}
      </p>

      <h2>Haftungsausschluss</h2>
      <p>
        Wir prüfen die Inhalte dieser Website sorgfältig. Für die Richtigkeit, Vollständigkeit und Aktualität
        übernehmen wir jedoch keine Gewähr. Angaben zu Aktionen, Preisen und Öffnungszeiten können sich
        ändern. Haftungsansprüche wegen Schäden, die durch die Nutzung oder Nichtnutzung der Informationen
        entstehen, sind ausgeschlossen, soweit das Gesetz dies zulässt.
      </p>

      <h2>Links zu anderen Websites</h2>
      <p>
        Diese Website enthält Links zu Websites Dritter, z.B. Google Maps, Instagram und Facebook. Für deren
        Inhalte sind ausschliesslich die jeweiligen Betreiber verantwortlich.
      </p>

      <h2>Urheberrechte</h2>
      <p>
        Texte, Fotos und Logos auf dieser Website gehören dem Rosa Brockenhaus Hilfswerkverein oder werden mit
        Erlaubnis verwendet. Für eine Weiterverwendung braucht es unsere vorgängige schriftliche Zustimmung.
      </p>

      <h2>Datenschutz</h2>
      <p>
        Wie wir mit Personendaten umgehen, steht in der <Link href="/datenschutz">Datenschutzerklärung</Link>.
      </p>
    </LegalPage>
  )
}
