import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, ArrowRight, Check, ChevronDown, Phone } from 'lucide-react'
import { getContact, getServices } from '@/lib/content'
import { getAllBlogPosts } from '@/lib/blog'
import { telHref } from '@/lib/utils'
import { JsonLd, serviceArea, serviceDescription, serviceHeading, serviceJsonLd, servicePath } from '@/lib/seo'
import ServiceIcon from '@/components/services/ServiceIcon'
import ServicePhotos from '@/components/services/ServicePhotos'
import BeforeAfterShowcase from '@/components/services/BeforeAfterShowcase'
import QuoteForm from '@/components/services/QuoteForm'

// One page per service: its own URL, title and FAQ let Google and AI assistants answer
// "Wohnungsräumung Bern" or "Endreinigung mit Abgabegarantie" with this page. Rendered on the
// server without entrance animations, so every word is in the HTML crawlers read.

type Props = { params: Promise<{ slug: string }> }

export const dynamicParams = false

export async function generateStaticParams() {
  return (await getServices()).map((s) => ({ slug: s.id }))
}

async function findService(slug: string) {
  return (await getServices()).find((s) => s.id === slug)
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const service = await findService((await params).slug)
  if (!service) return {}
  const title = serviceHeading(service)
  const description = serviceDescription(service)
  return {
    title,
    description,
    alternates: { canonical: servicePath(service.id) },
    // A page's openGraph replaces the root one as a whole, so siteName/locale are repeated here.
    openGraph: { title, description, url: servicePath(service.id), siteName: 'Rosa Brockenhaus Bern', locale: 'de_CH', type: 'website' },
  }
}

export default async function ServicePage({ params }: Props) {
  const { slug } = await params
  const [services, contact] = await Promise.all([getServices(), getContact()])
  const service = services.find((s) => s.id === slug)
  if (!service) notFound()

  const others = services.filter((s) => s.id !== service.id)
  const articles = getAllBlogPosts().filter((p) => p.service === service.id).slice(0, 3)

  return (
    <>
      <JsonLd data={serviceJsonLd(service, contact)} />

      {/* Hero */}
      <section className="pt-40 pb-16 bg-rosa-50 border-b border-rosa-100">
        <div className="container-base max-w-4xl">
          <nav aria-label="Brotkrumen" className="mb-6 text-sm text-gray-500">
            <Link href="/services" className="inline-flex items-center gap-2 hover:text-rosa-600 transition-colors">
              <ArrowLeft size={14} />
              Alle Services
            </Link>
          </nav>
          <div className="w-14 h-14 rounded-2xl bg-rosa-100 flex items-center justify-center mb-6">
            <ServiceIcon name={service.icon} size={26} className="text-rosa-600" />
          </div>
          <h1 className="text-gray-900 mb-3">{serviceHeading(service)}</h1>
          <p className="text-rosa-600 font-medium text-lg mb-6">{service.subtitle}</p>
          {service.intro && (
            <div className="text-gray-700 leading-relaxed space-y-4 max-w-2xl">
              {service.intro.split(/\n\s*\n/).map((paragraph, i) => (
                <p key={i} className="whitespace-pre-line">{paragraph}</p>
              ))}
            </div>
          )}
          <div className="flex flex-wrap gap-3 mt-8">
            <a
              href="#anfrage"
              className="inline-flex items-center bg-rosa-600 hover:bg-rosa-800 text-white rounded-full px-7 py-2.5 text-sm font-medium transition-colors"
            >
              Kostenlose Offerte anfragen
            </a>
            <a
              href={telHref(contact.phone)}
              className="inline-flex items-center gap-2 border border-rosa-200 hover:border-rosa-400 text-rosa-700 rounded-full px-7 py-2.5 text-sm font-medium transition-colors"
            >
              <Phone size={14} />
              {contact.phone}
            </a>
          </div>
        </div>
      </section>

      {/* What's included + media */}
      <section className="section-padding bg-white">
        <div className="container-base grid lg:grid-cols-2 gap-12 items-start">
          <div>
            <h2 className="text-gray-900 mb-6">Das gehört dazu</h2>
            <ul className="space-y-3 mb-8">
              {service.features.map((feature) => (
                <li key={feature} className="flex items-start gap-3 text-gray-700">
                  <span className="w-5 h-5 rounded-full bg-rosa-100 flex items-center justify-center shrink-0 mt-0.5">
                    <Check size={12} className="text-rosa-600" />
                  </span>
                  {feature}
                </li>
              ))}
            </ul>
            <p className="text-sm text-gray-500">
              Einsatzgebiet: {serviceArea(contact)}. {contact.serviceNote}
            </p>
          </div>
          <div className="space-y-6">
            <ServicePhotos photos={service.photos} />
            <BeforeAfterShowcase showcase={service.showcase} />
          </div>
        </div>
      </section>

      {/* Steps */}
      {service.steps.length > 0 && (
        <section className="section-padding bg-cream-50">
          <div className="container-base max-w-4xl">
            <h2 className="text-gray-900 mb-8">So läuft es ab</h2>
            <ol className="grid sm:grid-cols-2 gap-5">
              {service.steps.map((step, i) => (
                <li key={i} className="bg-white border border-cream-200 rounded-2xl p-6">
                  <span className="inline-flex w-8 h-8 rounded-full bg-rosa-600 text-white text-sm font-medium items-center justify-center mb-3">
                    {i + 1}
                  </span>
                  <h3 className="text-gray-900 font-medium mb-1.5">{step.title}</h3>
                  <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-line">{step.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      {/* FAQ: native <details>, so every answer is in the HTML and readable without JavaScript */}
      {service.faq.length > 0 && (
        <section className="section-padding bg-white">
          <div className="container-base max-w-3xl">
            <h2 className="text-gray-900 mb-8">Häufige Fragen zu {service.title}</h2>
            <div className="space-y-3">
              {service.faq.map((item, i) => (
                <details key={i} className="group border border-rosa-100 rounded-xl px-5 bg-white open:bg-rosa-50/40">
                  <summary className="flex items-center justify-between gap-4 py-4 cursor-pointer list-none font-medium text-gray-900 hover:text-rosa-600 [&::-webkit-details-marker]:hidden">
                    <h3 className="text-base font-medium">{item.question}</h3>
                    <ChevronDown size={18} className="shrink-0 text-gray-400 transition-transform group-open:rotate-180" />
                  </summary>
                  <p className="pb-4 text-gray-600 leading-relaxed whitespace-pre-line">{item.answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Related guide articles */}
      {articles.length > 0 && (
        <section className="section-padding bg-cream-50">
          <div className="container-base max-w-4xl">
            <h2 className="text-gray-900 mb-6">Ratgeber</h2>
            <ul className="grid sm:grid-cols-3 gap-4">
              {articles.map((post) => (
                <li key={post.slug}>
                  <Link
                    href={`/blog/${post.slug}`}
                    className="block h-full bg-white border border-cream-200 rounded-2xl p-5 hover:border-rosa-200 hover:shadow-sm transition-all"
                  >
                    <span className="block font-medium text-gray-900 mb-1.5">{post.title}</span>
                    <span className="block text-sm text-gray-500 line-clamp-3">{post.excerpt}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <QuoteForm services={services} email={contact.email} defaultService={service.id} />

      {/* Other services: internal links between the service pages */}
      <section className="py-14 bg-white border-t border-gray-100">
        <div className="container-base">
          <p className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-4">Weitere Services</p>
          <ul className="flex flex-wrap gap-3">
            {others.map((s) => (
              <li key={s.id}>
                <Link
                  href={servicePath(s.id)}
                  className="inline-flex items-center gap-2 border border-rosa-100 hover:border-rosa-300 rounded-full px-5 py-2 text-sm text-gray-700 hover:text-rosa-700 transition-colors"
                >
                  {s.title}
                  <ArrowRight size={14} />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  )
}
