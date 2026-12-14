import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import React from 'react'
import Markdoc, { type Config } from '@markdoc/markdoc'
import { ArrowLeft } from 'lucide-react'
import { StampLogo } from '@/components/ui/Logo'
import { TeamIconView } from '@/components/admin/teamIcons'
import { requireEditor } from '@/lib/editorAuth'
import { getGuide, getGuides } from '@/lib/handbuch'

// One guide of the team Handbuch (content/handbuch/<slug>.md). Same sign-in as /admin.
export const metadata: Metadata = {
  title: 'Handbuch',
  robots: { index: false, follow: false },
}

const markdocConfig: Config = { nodes: { link: { ...Markdoc.nodes.link, render: 'GuideLink' } } }

function GuideLink({ href, children }: { href: string; children: React.ReactNode }) {
  if (href.startsWith('/')) return <Link href={href}>{children}</Link>
  return (
    <a href={href} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  )
}

// Same look as the blog articles (the project has no typography plugin).
const textClass = [
  'text-gray-700 leading-relaxed space-y-4',
  '[&_h2]:text-gray-900 [&_h2]:font-display [&_h2]:text-xl [&_h2]:mt-10 [&_h2]:mb-3',
  '[&_ul]:list-disc [&_ul]:pl-5 [&_ul]:space-y-1.5 [&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:space-y-2',
  '[&_li>ul]:mt-1.5',
  '[&_strong]:text-gray-900 [&_strong]:font-medium',
  '[&_code]:rounded [&_code]:bg-gray-100 [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:text-sm [&_code]:text-gray-900',
  '[&_a]:text-rosa-600 [&_a]:underline [&_a]:underline-offset-2 hover:[&_a]:text-rosa-800',
].join(' ')

type Props = { params: Promise<{ slug: string }> }

export default async function GuidePage({ params }: Props) {
  const { slug } = await params
  await requireEditor(`/admin/handbuch/${slug}`)
  const guide = getGuide(slug)
  if (!guide) notFound()

  const content = Markdoc.transform(Markdoc.parse(guide.content), markdocConfig)
  const others = getGuides().filter((g) => g.slug !== guide.slug)

  return (
    <main className="flex-1 bg-cream-50">
      <div className="mx-auto max-w-2xl px-5 py-10">
        <div className="flex items-center justify-between gap-4">
          <Link href="/admin" className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-rosa-600">
            <ArrowLeft size={14} /> Zurück zur Übersicht
          </Link>
          <StampLogo size="xs" />
        </div>

        <article className="mt-8 rounded-3xl bg-white border border-gray-100 p-6 sm:p-10">
          <p className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-rosa-600">
            <TeamIconView name={guide.icon} size={14} /> Handbuch
          </p>
          <h1 className="mt-2 font-display text-3xl text-gray-900">{guide.title}</h1>
          {guide.summary && <p className="mt-3 text-gray-500">{guide.summary}</p>}
          <div className={`mt-8 ${textClass}`}>{Markdoc.renderers.react(content, React, { components: { GuideLink } })}</div>
        </article>

        {others.length > 0 && (
          <nav className="mt-10" aria-label="Weitere Anleitungen">
            <p className="mb-3 text-sm font-medium uppercase tracking-wider text-rosa-600">Weitere Anleitungen</p>
            <ul className="space-y-2">
              {others.map((g) => (
                <li key={g.slug}>
                  <Link href={`/admin/handbuch/${g.slug}`} className="text-gray-700 hover:text-rosa-600 underline-offset-2 hover:underline">
                    {g.title}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </div>
    </main>
  )
}
