import { getContact, getServices, getShopHours } from '@/lib/content'
import { getAllBlogPosts } from '@/lib/blog'
import { absoluteUrl, serviceArea, serviceHeading, servicePath } from '@/lib/seo'

// /llms.txt (llmstxt.org): a plain Markdown summary of the business for AI assistants, so they can
// answer "who does house clearances in Bern?" accurately and link to the right page. Built from the
// Keystatic content at build time (the site redeploys on every content change).
export const dynamic = 'force-static'

export async function GET() {
  const [contact, hours, services] = await Promise.all([getContact(), getShopHours(), getServices()])
  const guides = getAllBlogPosts().filter((p) => p.kind === 'ratgeber')

  const lines = [
    '# Rosa Brockenhaus Bern',
    '',
    `> Gemeinnütziger Verein (Rosa Brockenhaus Hilfswerkverein) in Bern, Schweiz. Hauptangebot: ${services
      .map((s) => s.title)
      .join(', ')} in ${serviceArea(contact)}. Dazu ein Brockenhaus (Secondhand-Laden) und eine Werkstätte. Die Arbeit schafft Plätze für Menschen in der beruflichen Wiedereingliederung; brauchbare Gegenstände aus Räumungen werden im Brockenhaus wiederverkauft.`,
    '',
    `- Adresse: ${contact.addressLine1}, ${contact.addressLine2}, Schweiz`,
    `- Telefon: ${contact.phone}`,
    `- E-Mail: ${contact.email}`,
    `- Einsatzgebiet der Services: ${serviceArea(contact)}`,
    `- ${hours.label}: ${hours.hours.map((h) => `${h.days} ${h.time}`).join(', ')}`,
    ...(hours.note ? [`- ${hours.note}`] : []),
    `- Offerte anfragen: ${absoluteUrl('/services')}#anfrage`,
    '',
    '## Services',
    '',
    ...services.flatMap((s) => [
      `### [${serviceHeading(s)}](${absoluteUrl(servicePath(s.id))})`,
      '',
      s.subtitle.trim(),
      '',
      ...(s.intro ? [s.intro.trim(), ''] : []),
      ...s.features.map((f) => `- ${f}`),
      '',
      ...s.faq.flatMap((q) => [`**${q.question}** ${q.answer.replace(/\s+/g, ' ').trim()}`, '']),
    ]),
    '## Weitere Seiten',
    '',
    `- [Brockenhaus](${absoluteUrl('/brockenhaus')}): Secondhand-Möbel, Kleidung, Bücher, Elektronik, Velos; fast täglich neue Ware`,
    `- [Verein](${absoluteUrl('/verein')}): der gemeinnützige Verein, Transparenz, Spenden, Mitgliedschaft`,
    `- [Werkstätte](${absoluteUrl('/verein/werkstaette')}): Textil, Elektro, Möbel, Geschirr und Velo`,
    `- [Angebot](${absoluteUrl('/verein/angebot')}): Arbeits- und Praktikumsplätze in der Wiedereingliederung`,
    `- [Kontakt](${absoluteUrl('/kontakt')})`,
    '',
    ...(guides.length
      ? ['## Ratgeber', '', ...guides.map((p) => `- [${p.title}](${absoluteUrl(`/blog/${p.slug}`)}): ${p.excerpt.replace(/\s+/g, ' ').trim()}`), '']
      : []),
  ]

  return new Response(lines.join('\n'), {
    headers: { 'Content-Type': 'text/markdown; charset=utf-8' },
  })
}
