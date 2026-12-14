import fs from 'fs'
import path from 'path'
import matter from 'gray-matter'

// Two kinds of posts (chosen in Keystatic under "Art des Beitrags"):
//  - ratgeber: evergreen info about the shop ("Neue Ware alle 3–4 Tage"), no date, ordered by hand;
//  - aktuell: a dated offer or event ("50% am 12.12."), always listed before Ratgeber posts.
//    With a "Letzter Tag" it drops from all lists once that day has passed (the page itself stays,
//    marked as over); without one it stays listed.
// Pages using this are revalidated hourly (see (site)/layout.tsx), so expiry needs no redeploy.

type PostBase = {
  slug: string
  title: string
  excerpt: string
  content: string
  category: string
  readingTime: number
  /** Id of the related service ('' = none), set under "Passender Service" in Keystatic */
  service: string
  /** Cover photo, a public path like /media/blog/<slug>/image.jpg ('' = none) */
  image: string
  imageAlt: string
}

export type RatgeberPost = PostBase & { kind: 'ratgeber'; order: number }
export type AktuellPost = PostBase & {
  kind: 'aktuell'
  /** First day, YYYY-MM-DD */
  date: string
  /** Last day, YYYY-MM-DD, or '' when open-ended (stays listed until an end date is set) */
  endDate: string
  /** Free text, e.g. "10–17 Uhr" */
  time: string
  /** Ready to display, e.g. "Sa., 12. Dezember 2026" (computed on the server for client cards) */
  dateLabel: string
  /** Last day has passed (Swiss time) */
  expired: boolean
}
export type BlogPost = RatgeberPost | AktuellPost

const blogDir = path.join(process.cwd(), 'content', 'blog')

/** Today's date in Bern as YYYY-MM-DD (servers run in UTC). */
export function todayInBern(): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Zurich' }).format(new Date())
}

// YAML turns unquoted 2026-12-12 into a Date; normalise back to the string Keystatic wrote.
function isoDay(value: unknown): string {
  if (value instanceof Date) return value.toISOString().slice(0, 10)
  return typeof value === 'string' ? value : ''
}

/**
 * An image path the site can actually serve: a file in public/, i.e. starting with "/" (Keystatic
 * writes /media/blog/…). Anything else, e.g. a bare "IMG_8819.jpeg" that Keystatic once stored next
 * to the post outside public/, would be a broken image, so it is dropped.
 */
export function publicImage(value: unknown): string {
  if (typeof value !== 'string') return ''
  return /^\/(?!\/)/.test(value) ? value : ''
}

function parsePost(file: string, today: string): BlogPost {
  const slug = file.replace(/\.md$/, '')
  const { data, content } = matter(fs.readFileSync(path.join(blogDir, file), 'utf8'))
  const base: PostBase = {
    slug,
    title: String(data.title ?? ''),
    excerpt: String(data.excerpt ?? ''),
    content: content.trim(),
    category: String(data.category ?? ''),
    readingTime: Number(data.readingTime ?? 1),
    service: String(data.service ?? ''),
    image: publicImage(data.image),
    imageAlt: String(data.imageAlt ?? ''),
  }
  const kind = data.kind as { discriminant?: string; value?: Record<string, unknown> } | undefined

  if (kind?.discriminant === 'aktuell') {
    const date = isoDay(kind.value?.date)
    // No end date = open-ended: the post stays listed until editors set one (or delete it).
    const endDate = isoDay(kind.value?.endDate)
    return {
      ...base,
      kind: 'aktuell',
      date,
      endDate,
      time: String(kind.value?.time ?? ''),
      dateLabel: date ? formatDayRange(date, endDate || date) : '',
      expired: endDate !== '' && endDate < today,
    }
  }
  return { ...base, kind: 'ratgeber', order: Number(kind?.value?.order ?? 10) }
}

function readPosts(): BlogPost[] {
  const today = todayInBern()
  return fs
    .readdirSync(blogDir)
    .filter((file) => file.endsWith('.md'))
    .map((file) => parsePost(file, today))
}

/** Posts to list: current Aktuell posts first (most recent date first), then Ratgeber by hand-picked order. */
export function getAllBlogPosts(): BlogPost[] {
  const posts = readPosts()
  const aktuell = posts
    .filter((p): p is AktuellPost => p.kind === 'aktuell' && !p.expired)
    .sort((a, b) => b.date.localeCompare(a.date))
  const ratgeber = posts
    .filter((p): p is RatgeberPost => p.kind === 'ratgeber')
    .sort((a, b) => a.order - b.order || a.title.localeCompare(b.title, 'de'))
  return [...aktuell, ...ratgeber]
}

/** Any post including expired ones, so old shared links still open (with a "vorbei" notice). */
export function getBlogPost(slug: string): BlogPost | undefined {
  return readPosts().find((post) => post.slug === slug)
}

export function getAllBlogSlugs(): string[] {
  return readPosts().map((post) => post.slug)
}

const dayFormat = new Intl.DateTimeFormat('de-CH', {
  weekday: 'short',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
})

/** "Sa., 12. Dezember 2026", or a range for multi-day events */
function formatDayRange(start: string, end: string): string {
  const from = new Date(`${start}T00:00:00Z`)
  if (end === start) return dayFormat.format(from)
  return dayFormat.formatRange(from, new Date(`${end}T00:00:00Z`))
}
