import type { Metadata } from 'next'
import Link from 'next/link'
import { Phone, MapPin, Star, Clock, CalendarDays, ArrowRight } from 'lucide-react'
import { StampLogo } from '@/components/ui/Logo'
import { InstagramIcon, FacebookIcon } from '@/components/ui/SocialIcons'
import { getContact, getLinksPage, getShopHours } from '@/lib/content'
import { getAllBlogPosts } from '@/lib/blog'
import { telHref } from '@/lib/utils'
import { isHttpsUrl } from '@/lib/seo'

// "Link in bio" page for Instagram/Facebook and the QR codes. Outside the (site) group on purpose:
// no navbar or footer, just the essentials on one phone screen. Buttons are edited in Keystatic
// (Links-Seite: Buttons); phone, route, review, socials and hours come from the other singletons.
// Colours of the logo stamp: pink background, black text, white buttons, black for highlights.
// (White text on this pink would be too faint to read.)
export const revalidate = 3600

export const metadata: Metadata = {
  title: 'Links',
  description: 'Alle wichtigen Links des Rosa Brockenhaus Bern auf einen Blick.',
  alternates: { canonical: '/links' },
  // A hub of links to the real pages: useful for visitors, nothing new for search engines.
  robots: { index: false, follow: true },
}

const STAMP_PINK = '#FF3DC8'

const buttonBase =
  'flex items-center justify-between gap-3 w-full rounded-2xl px-5 py-4 min-h-[56px] font-medium transition-all'

export default async function LinksPage() {
  const [page, contact, hours] = await Promise.all([getLinksPage(), getContact(), getShopHours()])
  const aktuell = page.showAktuell ? getAllBlogPosts().find((p) => p.kind === 'aktuell') : undefined

  return (
    <main className="flex-1 min-h-screen" style={{ backgroundColor: STAMP_PINK }}>
      <div className="mx-auto max-w-md px-5 py-10 flex flex-col items-center text-center">
        <Link href="/" aria-label="Zur Website">
          <StampLogo size="lg" className="ring-4 ring-white shadow-lg" />
        </Link>
        {page.intro && <p className="mt-6 text-gray-950 font-medium">{page.intro}</p>}

        <div className="mt-6 flex gap-3">
          <a
            href={telHref(contact.phone)}
            className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-sm font-medium text-gray-950 shadow-sm hover:bg-gray-950 hover:text-white"
          >
            <Phone size={15} /> Anrufen
          </a>
          <a
            href={contact.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-sm font-medium text-gray-950 shadow-sm hover:bg-gray-950 hover:text-white"
          >
            <MapPin size={15} /> Route
          </a>
        </div>

        <nav className="mt-8 w-full space-y-3 text-left" aria-label="Links">
          {aktuell && aktuell.kind === 'aktuell' && (
            <Link href={`/blog/${aktuell.slug}`} className={`${buttonBase} bg-gray-950 text-white hover:bg-black hover:-translate-y-0.5`}>
              <span>
                <span className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-[#FF3DC8]">
                  <CalendarDays size={12} /> Aktuell · {aktuell.dateLabel}
                </span>
                <span className="block mt-0.5">{aktuell.title}</span>
              </span>
              <ArrowRight size={18} className="shrink-0" />
            </Link>
          )}

          {page.buttons.map((b) => {
            const style = b.highlight
              ? 'bg-gray-950 text-white hover:bg-black hover:-translate-y-0.5'
              : 'bg-white text-gray-950 shadow-sm hover:-translate-y-0.5 hover:shadow-md'
            const content = (
              <>
                <span>{b.label}</span>
                <ArrowRight size={18} className="shrink-0" />
              </>
            )
            return b.target.discriminant === 'page' ? (
              <Link key={b.label} href={b.target.value} className={`${buttonBase} ${style}`}>
                {content}
              </Link>
            ) : (
              <a key={b.label} href={b.target.value} target="_blank" rel="noopener noreferrer" className={`${buttonBase} ${style}`}>
                {content}
              </a>
            )
          })}

          {isHttpsUrl(contact.googleReviewUrl) && (
            <a
              href={contact.googleReviewUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`${buttonBase} bg-white text-gray-950 shadow-sm hover:-translate-y-0.5 hover:shadow-md`}
            >
              <span className="flex items-center gap-2">
                <Star size={18} className="text-amber-500 fill-amber-400" /> Auf Google bewerten
              </span>
              <ArrowRight size={18} className="shrink-0" />
            </a>
          )}
        </nav>

        <div className="mt-8 w-full rounded-2xl bg-white p-5 text-left shadow-sm">
          <p className="flex items-center gap-2 font-medium text-gray-900 mb-3">
            <Clock size={16} /> {hours.label}
          </p>
          <dl className="space-y-1.5 text-sm">
            {hours.hours.map((h) => (
              <div key={h.days} className="flex justify-between gap-4">
                <dt className="text-gray-600">{h.days}</dt>
                <dd className="text-gray-900">{h.time}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-3 text-sm text-gray-500">
            {contact.addressLine1}, {contact.addressLine2}
          </p>
        </div>

        <div className="mt-8 flex gap-5 text-gray-950">
          <a href={contact.instagramUrl} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="hover:opacity-70">
            <InstagramIcon size={22} />
          </a>
          <a href={contact.facebookUrl} target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="hover:opacity-70">
            <FacebookIcon size={22} />
          </a>
        </div>
        <Link href="/" className="mt-6 text-sm font-medium text-gray-950 underline underline-offset-4 hover:opacity-70">
          www.rosabrockenhaus.ch
        </Link>
      </div>
    </main>
  )
}
