import type { Metadata } from 'next'
import Link from 'next/link'
import LegalPage from '@/components/legal/LegalPage'
import { getContact } from '@/lib/content'

export const metadata: Metadata = {
  title: 'Datenschutzerklärung',
  description: 'Wie der Rosa Brockenhaus Hilfswerkverein Personendaten auf dieser Website bearbeitet.',
  alternates: { canonical: '/datenschutz' },
}

// Based on the Swiss data protection act (nDSG). Describes what the site actually does: Vercel
// hosting + cookieless Web Analytics, a Google Maps embed on /kontakt, forms sent via Plunk,
// self-hosted fonts, links (no embeds) to social media, sessionStorage for the banner, and the
// Plunk newsletter. Update this page when one of these changes.
export default async function DatenschutzPage() {
  const contact = await getContact()

  return (
    <LegalPage title="Datenschutzerklärung" updated="Dezember 2026">
      <p>
        In dieser Datenschutzerklärung erklären wir, welche Personendaten wir bearbeiten, wenn Sie unsere
        Website besuchen oder mit uns Kontakt aufnehmen, und zu welchem Zweck. Sie richtet sich nach dem
        Schweizer Datenschutzgesetz (DSG).
      </p>

      <h2>Verantwortlich</h2>
      <p>
        Rosa Brockenhaus Hilfswerkverein
        <br />
        {contact.addressLine1}, {contact.addressLine2}
        <br />
        <a href={`mailto:${contact.email}`}>{contact.email}</a>
      </p>
      <p>Bei Fragen zum Datenschutz erreichen Sie uns unter dieser Adresse.</p>

      <h2>Besuch der Website</h2>
      <p>
        Unsere Website wird bei <strong>Vercel Inc.</strong> (USA) betrieben. Bei jedem Aufruf werden
        technische Daten verarbeitet, z.B. IP-Adresse, Datum und Uhrzeit, aufgerufene Seite und verwendeter
        Browser. Diese Daten sind nötig, um die Website auszuliefern und vor Missbrauch zu schützen. Vercel
        speichert sie nur kurz.
      </p>
      <p>
        Für die Besucherstatistik nutzen wir <strong>Vercel Web Analytics</strong>. Es setzt keine Cookies
        und erstellt keine Profile über verschiedene Websites hinweg. Wir sehen nur zusammengefasste Zahlen,
        z.B. wie oft eine Seite besucht wurde, aber nicht, wer sie besucht hat.
      </p>
      <p>
        Die Schriftarten sind auf unserer Website gespeichert. Ihr Browser lädt sie nicht von Google oder
        anderen Anbietern.
      </p>

      <h2>Cookies und Speicher im Browser</h2>
      <p>
        Wir setzen keine Cookies für Werbung oder Statistik. Schliessen Sie das Ankündigungsfenster auf der
        Startseite, merkt sich Ihr Browser das bis zum Ende der Sitzung (Session Storage), damit es nicht
        erneut erscheint. Diese Angabe verlässt Ihr Gerät nicht.
      </p>

      <h2>Karte von Google Maps</h2>
      <p>
        Auf der <Link href="/kontakt">Kontaktseite</Link> zeigen wir eine Karte von Google Maps (Google LLC,
        USA). Beim Laden der Karte übermittelt Ihr Browser Daten an Google, insbesondere Ihre IP-Adresse.
        Google kann dabei auch Cookies setzen. Die Bearbeitung durch Google richtet sich nach der{' '}
        <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">
          Datenschutzerklärung von Google
        </a>
        .
      </p>

      <h2>Kontakt und Offertanfragen</h2>
      <p>
        Wenn Sie uns per E-Mail oder Telefon kontaktieren, bearbeiten wir Ihre Angaben, um Ihre Anfrage zu
        beantworten und eine Offerte zu erstellen. Das gilt auch für das Kontakt- und das Offertformular auf
        unserer Website: Ihre Angaben (Name, E-Mail, Telefon, Nachricht) werden nicht auf der Website
        gespeichert, sondern als E-Mail an uns weitergeleitet. Für den Versand nutzen wir, wie für den
        Newsletter, den Dienst <strong>Plunk</strong>, der die Nachricht in unserem Auftrag übermittelt.
      </p>
      <p>
        Wir bewahren diese Daten auf, solange es für die Anfrage oder den Auftrag nötig ist und gesetzliche
        Aufbewahrungspflichten (z.B. für die Buchhaltung) es verlangen.
      </p>

      <h2>Newsletter</h2>
      <p>
        Wenn Sie sich für unseren Newsletter angemeldet haben, bearbeiten wir Ihre E-Mail-Adresse und
        gegebenenfalls Ihren Namen, um Ihnen Informationen über Aktionen und Neuigkeiten zu senden. Für den
        Versand nutzen wir den Dienst <strong>Plunk</strong>. Sie können sich jederzeit über den Link in
        jeder E-Mail oder mit einer Nachricht an uns abmelden.
      </p>

      <h2>Soziale Netzwerke</h2>
      <p>
        Wir verlinken auf unsere Seiten bei Instagram und Facebook (Meta). Diese Inhalte sind nicht in unsere
        Website eingebettet: Daten werden erst an Meta übermittelt, wenn Sie einen der Links anklicken.
      </p>

      <h2>Bekanntgabe ins Ausland</h2>
      <p>
        Einige der genannten Anbieter bearbeiten Daten auch ausserhalb der Schweiz, insbesondere in den USA.
        Wir achten darauf, dass dabei ein angemessener Schutz gewährleistet ist, z.B. durch die
        Standardvertragsklauseln der EU-Kommission oder eine Zertifizierung nach dem Swiss-U.S. Data Privacy
        Framework.
      </p>

      <h2>Ihre Rechte</h2>
      <p>Sie haben das Recht,</p>
      <ul>
        <li>Auskunft über Ihre bei uns gespeicherten Personendaten zu verlangen;</li>
        <li>falsche Daten berichtigen zu lassen;</li>
        <li>die Löschung Ihrer Daten zu verlangen, soweit keine Aufbewahrungspflicht besteht;</li>
        <li>einer Bearbeitung zu widersprechen, z.B. dem Erhalt des Newsletters.</li>
      </ul>
      <p>
        Schreiben Sie uns dazu an <a href={`mailto:${contact.email}`}>{contact.email}</a>. Sie können sich
        zudem beim Eidgenössischen Datenschutz- und Öffentlichkeitsbeauftragten (EDÖB) beschweren.
      </p>

      <h2>Änderungen</h2>
      <p>
        Wir passen diese Datenschutzerklärung an, wenn sich unsere Website oder unsere Abläufe ändern. Es gilt
        die jeweils hier veröffentlichte Fassung.
      </p>
    </LegalPage>
  )
}
