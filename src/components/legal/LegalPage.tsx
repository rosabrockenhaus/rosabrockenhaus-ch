import type { ReactNode } from 'react'

// Shared layout of the Impressum and Datenschutz pages: same header as the other content pages,
// then plain text styled without a typography plugin.
const textClass = [
  'text-gray-600 leading-relaxed space-y-4',
  '[&_h2]:text-gray-900 [&_h2]:font-display [&_h2]:text-xl [&_h2]:mt-10 [&_h2]:mb-3',
  '[&_ul]:list-disc [&_ul]:pl-5 [&_ul]:space-y-1',
  '[&_strong]:text-gray-900 [&_strong]:font-medium',
  '[&_a]:text-rosa-600 [&_a]:underline [&_a]:underline-offset-2 hover:[&_a]:text-rosa-800',
].join(' ')

export default function LegalPage({ title, updated, children }: { title: string; updated?: string; children: ReactNode }) {
  return (
    <>
      <section className="pt-40 pb-12 bg-cream-50 border-b border-rosa-100">
        <div className="container-base max-w-3xl">
          <p className="text-rosa-600 text-sm font-medium uppercase tracking-wider mb-2">Rechtliches</p>
          <h1 className="text-gray-900">{title}</h1>
          {updated && <p className="text-gray-500 text-sm mt-4">Stand: {updated}</p>}
        </div>
      </section>
      <section className="section-padding bg-white">
        <div className={`container-base max-w-3xl ${textClass}`}>{children}</div>
      </section>
    </>
  )
}
