import type { Metadata } from 'next'
import Link from 'next/link'
import type { ComponentType, ReactNode } from 'react'
import {
  Pencil,
  QrCode,
  Link2,
  ChartColumn,
  Search,
  MapPin,
  Mail,
  Star,
  Globe,
  ExternalLink,
  CalendarDays,
  Megaphone,
  ImagePlus,
  Clock,
} from 'lucide-react'
import { StampLogo } from '@/components/ui/Logo'
import { InstagramIcon, FacebookIcon } from '@/components/ui/SocialIcons'
import { getContact } from '@/lib/content'
import { isHttpsUrl } from '@/lib/seo'
import { requireEditor } from '@/lib/editorAuth'

// Team start page: every tool and account in one place, each with one line on what it is for.
// Same people as Keystatic (GitHub sign-in, see editorAuth.ts). The one address the team
// remembers: not signed in → Keystatic sign-in → back here; Keystatic has a button back too. Texts are German, for the team.
export const metadata: Metadata = {
  title: 'Werkzeuge & Links',
  robots: { index: false, follow: false },
}

type Item = {
  href: string
  title: string
  text: ReactNode
  icon: ComponentType<{ size?: number; className?: string }>
}

function Card({ href, title, text, icon: Icon }: Item) {
  const external = /^https?:\/\//.test(href)
  const className =
    'group flex gap-4 rounded-2xl bg-white border border-gray-100 p-5 hover:border-rosa-300 hover:shadow-md transition-all'
  const body = (
    <>
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rosa-50 text-rosa-600">
        <Icon size={20} />
      </span>
      <span className="min-w-0">
        <span className="flex items-center gap-1.5 font-medium text-gray-900 group-hover:text-rosa-700">
          {title}
          {external && <ExternalLink size={13} className="text-gray-400" />}
        </span>
        <span className="mt-1 block text-sm leading-relaxed text-gray-600">{text}</span>
      </span>
    </>
  )
  return external ? (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
      {body}
    </a>
  ) : (
    <Link href={href} className={className}>
      {body}
    </Link>
  )
}

function Section({ title, items }: { title: string; items: Item[] }) {
  return (
    <section className="mt-10">
      <h2 className="mb-4 text-sm font-medium uppercase tracking-wider text-rosa-600">{title}</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        {items.map((item) => (
          <Card key={item.title} {...item} />
        ))}
      </div>
    </section>
  )
}

const howTos: { icon: Item['icon']; title: string; steps: string }[] = [
  {
    icon: CalendarDays,
    title: 'Aktion oder Anlass veröffentlichen',
    steps:
      'Keystatic → Blog / Aktuelles → «Add». Art des Beitrags: «Aktuell», Datum setzen, «Letzter Tag» setzen, damit der Beitrag danach von selbst verschwindet. Optional ein Titelbild.',
  },
  {
    icon: Megaphone,
    title: 'Banner (Pop-up) für eine Aktion',
    steps:
      'Keystatic → Startseite → Ankündigungsbanner. «Banner anzeigen» an, Rabatt und Tag eintragen, optional den Blog-Beitrag verlinken. Ohne Enddatum verschwindet es nach dem Tag des Rabatts.',
  },
  {
    icon: ImagePlus,
    title: 'Foto zu einem Beitrag',
    steps:
      'Im Beitrag «Titelbild» wählen: erscheint in der Übersicht und oben im Beitrag. Fotos im Text gehen auch (Bild-Symbol im Editor). Querformat, am besten unter 1 MB.',
  },
  {
    icon: Clock,
    title: 'Öffnungszeiten oder Telefon ändern',
    steps:
      'Keystatic → Brockenhaus → Öffnungszeiten bzw. Allgemein → Kontaktdaten. Die Änderung gilt überall auf der Website, auch für Google.',
  },
]

export default async function AdminPage() {
  const [editor, contact] = await Promise.all([requireEditor('/admin'), getContact()])

  const website: Item[] = [
    {
      href: '/keystatic',
      title: 'Website bearbeiten (Keystatic)',
      text: 'Texte, Fotos, Öffnungszeiten, Services, Blog und Banner. Nach dem Speichern ist die Änderung nach wenigen Minuten online.',
      icon: Pencil,
    },
    {
      href: '/',
      title: 'Website ansehen',
      text: 'rosabrockenhaus.ch, so wie Besucherinnen und Besucher sie sehen.',
      icon: Globe,
    },
  ]

  const tools: Item[] = [
    {
      href: '/qr',
      title: 'QR-Code erstellen',
      text: 'Visitenkarten (10 pro A4) oder Plakat A4 mit QR-Code, zum Drucken oder als PDF zum Mailen. Z.B. für Google-Bewertungen nach einem Auftrag.',
      icon: QrCode,
    },
    {
      href: '/links',
      title: 'Links-Seite',
      text: (
        <>
          Für die Bio auf Instagram und Facebook: <strong className="font-medium">rosabrockenhaus.ch/links</strong>. Buttons
          ändern in Keystatic → Allgemein → «Links-Seite: Buttons».
        </>
      ),
      icon: Link2,
    },
  ]

  const google: Item[] = [
    {
      href: 'https://business.google.com',
      title: 'Google Unternehmensprofil',
      text: 'Eintrag in Google Maps und Suche: Öffnungszeiten, Fotos, Dienstleistungen, auf Bewertungen antworten.',
      icon: MapPin,
    },
    {
      href: 'https://search.google.com/search-console',
      title: 'Google Search Console',
      text: 'Wie die Website in Google gefunden wird: Suchbegriffe, Klicks, Fehler. Seiten zur Aufnahme einreichen.',
      icon: Search,
    },
    {
      href: 'https://vercel.com/dashboard',
      title: 'Besucherstatistik (Vercel)',
      text: 'Projekt öffnen → «Analytics»: Besucher pro Tag, meistbesuchte Seiten, woher die Besucher kommen.',
      icon: ChartColumn,
    },
    ...(isHttpsUrl(contact.googleReviewUrl)
      ? [
          {
            href: contact.googleReviewUrl,
            title: 'Bewertungslink',
            text: 'Diesen Link nach einem Auftrag per SMS oder E-Mail schicken. Oder einen QR-Code damit erstellen.',
            icon: Star,
          },
        ]
      : []),
  ]

  const communication: Item[] = [
    {
      href: 'https://app.useplunk.com',
      title: 'Newsletter (Plunk)',
      text: 'Newsletter schreiben und versenden, Abonnentinnen und Abonnenten verwalten.',
      icon: Mail,
    },
    { href: contact.instagramUrl, title: 'Instagram', text: 'Unser Profil. In der Bio: rosabrockenhaus.ch/links', icon: InstagramIcon },
    { href: contact.facebookUrl, title: 'Facebook', text: 'Unsere Seite. Im Profil: rosabrockenhaus.ch/links', icon: FacebookIcon },
  ]

  return (
    <main className="flex-1 bg-cream-50">
      <div className="mx-auto max-w-4xl px-5 py-10">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <StampLogo size="sm" />
            <div>
              <h1 className="font-display text-2xl text-gray-900">Werkzeuge & Links</h1>
              <p className="text-sm text-gray-500">
                Alles fürs Team an einem Ort. Diese Adresse merken:{' '}
                <strong className="font-medium text-gray-700">rosabrockenhaus.ch/admin</strong>
              </p>
            </div>
          </div>
          <p className="text-sm text-gray-500">
            Angemeldet als <strong className="font-medium text-gray-700">{editor.login}</strong>
          </p>
        </header>

        {!isHttpsUrl(contact.googleReviewUrl) && (
          <p className="mt-8 flex gap-2 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
            <Star size={16} className="mt-0.5 shrink-0" />
            Der Google-Bewertungslink fehlt noch. Im Unternehmensprofil «Mehr Rezensionen erhalten» → Link kopieren →
            Keystatic → Kontaktdaten → Google-Bewertungslink. Danach gibt es ihn auf der Website, der Links-Seite und als
            QR-Code.
          </p>
        )}

        <Section title="Website" items={website} />
        <Section title="Werkzeuge" items={tools} />
        <Section title="Google & Statistik" items={google} />
        <Section title="Kommunikation" items={communication} />

        <section className="mt-10">
          <h2 className="mb-4 text-sm font-medium uppercase tracking-wider text-rosa-600">So geht&apos;s</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {howTos.map(({ icon: Icon, title, steps }) => (
              <div key={title} className="rounded-2xl border border-gray-100 bg-white p-5">
                <p className="flex items-center gap-2 font-medium text-gray-900">
                  <Icon size={16} className="text-rosa-600" /> {title}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-gray-600">{steps}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  )
}
