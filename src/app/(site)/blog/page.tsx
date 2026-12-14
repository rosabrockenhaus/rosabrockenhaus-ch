import type { Metadata } from 'next'
import Link from 'next/link'
import Image from 'next/image'
import { Clock, CalendarDays } from 'lucide-react'
import { getAllBlogPosts } from '@/lib/blog'

export const metadata: Metadata = {
  title: 'Blog – Ratgeber zu Umzug, Räumung, Reinigung & Secondhand',
  description:
    'Tipps und Checklisten zu Umzug, Wohnungsräumung, Endreinigung und Entsorgung in Bern – dazu Aktuelles aus dem Rosa Brockenhaus.',
  alternates: { canonical: '/blog' },
}

const categoryColors: Record<string, string> = {
  Brockenhaus: 'bg-blue-50 text-blue-700',
  Nachhaltigkeit: 'bg-green-50 text-green-700',
  Verein: 'bg-rosa-50 text-rosa-700',
  Werkstätte: 'bg-amber-50 text-amber-700',
  'Umzug & Räumung': 'bg-rosa-100 text-rosa-800',
  Reinigung: 'bg-sky-50 text-sky-700',
  Entsorgung: 'bg-emerald-50 text-emerald-700',
}

const categoryEmoji: Record<string, string> = {
  Brockenhaus: '🛋️',
  Nachhaltigkeit: '🌱',
  Verein: '🤝',
  Werkstätte: '🧵',
  'Umzug & Räumung': '🚚',
  Reinigung: '✨',
  Entsorgung: '♻️',
}

export default function BlogPage() {
  const blogPosts = getAllBlogPosts()

  return (
    <>
      {/* Hero */}
      <section className="pt-40 pb-12 bg-cream-50 border-b border-rosa-100">
        <div className="container-base">
          <p className="text-rosa-600 text-sm font-medium uppercase tracking-wider mb-2">
            Blog
          </p>
          <h1 className="text-gray-900 mb-4">Rund ums Brockenhaus</h1>
          <p className="text-gray-600 max-w-lg">
            Ratgeber zu Umzug, Räumung, Reinigung und Entsorgung in Bern – dazu Aktionen, Anlässe
            und Wissenswertes rund um Secondhand und das Rosa Brockenhaus.
          </p>
        </div>
      </section>

      <section className="section-padding bg-white">
        <div className="container-base">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {blogPosts.map((post) => (
              <article
                key={post.slug}
                className="group bg-white border border-gray-100 rounded-2xl overflow-hidden hover:border-rosa-200 hover:shadow-md transition-all duration-300 flex flex-col"
              >
                {/* Image: the cover photo if set; otherwise Aktuell posts show their date, Ratgeber posts the category emoji */}
                {post.image ? (
                  <div className="relative aspect-video bg-cream-100">
                    <Image
                      src={post.image}
                      alt={post.imageAlt}
                      fill
                      className="object-cover"
                      sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 400px"
                    />
                    {post.kind === 'aktuell' && (
                      <span className="absolute left-3 bottom-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rosa-600 text-white text-xs font-medium shadow-sm">
                        <CalendarDays size={12} />
                        {post.dateLabel}
                        {post.time && ` · ${post.time}`}
                      </span>
                    )}
                  </div>
                ) : post.kind === 'aktuell' ? (
                  <div className="aspect-video bg-gradient-to-br from-rosa-500 to-rosa-700 text-white flex flex-col items-center justify-center gap-1 px-4 text-center">
                    <span className="text-xs font-medium uppercase tracking-wider text-rosa-100">Aktuell</span>
                    <span className="font-display text-2xl leading-tight">{post.dateLabel}</span>
                    {post.time && <span className="text-sm text-rosa-100">{post.time}</span>}
                  </div>
                ) : (
                  <div className="aspect-video bg-gradient-to-br from-cream-100 to-cream-200 flex items-center justify-center text-4xl">
                    {categoryEmoji[post.category] ?? '📝'}
                  </div>
                )}

                <div className="p-5 flex flex-col flex-1">
                  <div className="flex items-center gap-3 mb-3">
                    <span
                      className={`text-xs font-medium px-2.5 py-0.5 rounded-full ${categoryColors[post.category] ?? 'bg-gray-100 text-gray-600'}`}
                    >
                      {post.category}
                    </span>
                    {post.kind === 'aktuell' && (
                      <span className="flex items-center gap-1 text-xs text-rosa-600 font-medium">
                        <CalendarDays size={12} />
                        Aktuell
                      </span>
                    )}
                  </div>
                  <h3 className="text-gray-900 text-base leading-snug mb-2">{post.title}</h3>
                  <p className="text-gray-500 text-sm leading-relaxed line-clamp-3 flex-1 mb-4 whitespace-pre-line">
                    {post.excerpt}
                  </p>
                  <div className="flex items-center justify-between mt-auto pt-3 border-t border-gray-100">
                    <span className="flex items-center gap-1 text-xs text-gray-400">
                      <Clock size={11} />
                      {post.readingTime} Min. Lesezeit
                    </span>
                    <Link
                      href={`/blog/${post.slug}`}
                      className="text-rosa-600 text-sm font-medium group-hover:underline"
                    >
                      Weiterlesen →
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
