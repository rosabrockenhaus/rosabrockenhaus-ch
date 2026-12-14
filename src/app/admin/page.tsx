import type { Metadata } from 'next'
import Link from 'next/link'
import { ExternalLink, Pencil, Star, Info, BookOpen } from 'lucide-react'
import { StampLogo } from '@/components/ui/Logo'
import { TeamIconView } from '@/components/admin/teamIcons'
import { getContact, getTeamPage, type Contact } from '@/lib/content'
import { isHttpsUrl } from '@/lib/seo'
import { requireEditor } from '@/lib/editorAuth'
import { getGuides } from '@/lib/handbuch'

// Team start page, the one address the team remembers. Same people as Keystatic (GitHub sign-in,
// see editorAuth.ts): not signed in → Keystatic sign-in → back here.
//  - Edited in Keystatic (Team → Team-Seite): the notice at the top, the categories and their links.
//  - Fixed here, so nobody can lock themselves out: header, the Keystatic card, the notice while
//    the Google review link is missing, and the Handbuch (content/handbuch/*.md).
export const metadata: Metadata = {
  title: 'Werkzeuge & Links',
  robots: { index: false, follow: false },
}

type CardProps = { href: string; title: string; text?: string; icon: string }

function Card({ href, title, text, icon }: CardProps) {
  const external = /^https?:\/\//.test(href)
  const className =
    'group flex gap-4 rounded-2xl bg-white border border-gray-100 p-5 hover:border-rosa-300 hover:shadow-md transition-all'
  const body = (
    <>
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rosa-50 text-rosa-600">
        <TeamIconView name={icon} size={20} />
      </span>
      <span className="min-w-0">
        <span className="flex items-center gap-1.5 font-medium text-gray-900 group-hover:text-rosa-700">
          {title}
          {external && <ExternalLink size={13} className="text-gray-400" />}
        </span>
        {text && <span className="mt-1 block text-sm leading-relaxed text-gray-600 whitespace-pre-line">{text}</span>}
      </span>
    </>
  )
  if (external) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
        {body}
      </a>
    )
  }
  return (
    <Link href={href} className={className}>
      {body}
    </Link>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-10">
      <h2 className="mb-4 text-sm font-medium uppercase tracking-wider text-rosa-600">{title}</h2>
      <div className="grid gap-4 sm:grid-cols-2">{children}</div>
    </section>
  )
}

type TeamLinkTarget =
  | { discriminant: 'page'; value: string }
  | { discriminant: 'url'; value: string }
  | { discriminant: 'kontakt'; value: string }

/** Where a card from Keystatic points; '' = link not available (e.g. empty in Kontaktdaten). */
function resolveHref(target: TeamLinkTarget, contact: Contact): string {
  if (target.discriminant !== 'kontakt') return target.value
  const fromContact: Record<string, string | undefined> = {
    instagram: contact.instagramUrl,
    facebook: contact.facebookUrl,
    googleReview: contact.googleReviewUrl,
    maps: contact.mapsUrl,
  }
  const url = fromContact[target.value]
  return isHttpsUrl(url) ? url : ''
}

export default async function AdminPage() {
  const [editor, contact, page] = await Promise.all([requireEditor('/admin'), getContact(), getTeamPage()])
  const guides = getGuides()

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

        {page.intro && (
          <p className="mt-8 flex gap-2 rounded-2xl border border-rosa-200 bg-rosa-50 p-4 text-sm text-gray-800 whitespace-pre-line">
            <Info size={16} className="mt-0.5 shrink-0 text-rosa-600" />
            {page.intro}
          </p>
        )}

        {!isHttpsUrl(contact.googleReviewUrl) && (
          <p className="mt-4 flex gap-2 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
            <Star size={16} className="mt-0.5 shrink-0" />
            Der Google-Bewertungslink fehlt noch. Anleitung: «Google-Bewertungen sammeln» weiter unten.
          </p>
        )}

        {/* Fixed: the way into Keystatic can't be deleted by mistake. */}
        <section className="mt-10">
          <Link
            href="/keystatic"
            className="group flex items-center gap-4 rounded-2xl bg-rosa-600 p-5 text-white hover:bg-rosa-800 transition-colors"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/15">
              <Pencil size={20} />
            </span>
            <span>
              <span className="block font-medium">Website bearbeiten (Keystatic)</span>
              <span className="mt-0.5 block text-sm text-rosa-100">
                Texte, Fotos, Öffnungszeiten, Services, Blog, Banner und diese Seite. Nach dem Speichern ist die Änderung
                nach wenigen Minuten online.
              </span>
            </span>
          </Link>
        </section>

        {page.sections.map((section) => {
          const cards = section.links
            .map((link) => ({ ...link, href: resolveHref(link.target, contact) }))
            .filter((link) => link.href)
          if (cards.length === 0) return null
          return (
            <Section key={section.title} title={section.title}>
              {cards.map((c) => (
                <Card key={`${c.title}-${c.href}`} href={c.href} title={c.title} text={c.description} icon={c.icon} />
              ))}
            </Section>
          )
        })}

        {guides.length > 0 && (
          <Section title="Handbuch: So geht's">
            {guides.map((g) => (
              <Card key={g.slug} href={`/admin/handbuch/${g.slug}`} title={g.title} text={g.summary} icon={g.icon} />
            ))}
          </Section>
        )}

        <p className="mt-12 flex items-center gap-2 text-xs text-gray-400">
          <BookOpen size={13} /> Karten und Kategorien dieser Seite: Keystatic → Team → Team-Seite (/admin).
        </p>
      </div>
    </main>
  )
}
