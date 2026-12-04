'use client'

import Link from 'next/link'
import { motion, useReducedMotion } from 'framer-motion'
import { Check, ArrowRight } from 'lucide-react'
import type { Service } from '@/lib/content'
import { fadeUpVariant, staggerContainer, viewportOnce, noAnimation } from '@/lib/animations'
import QuoteForm from '@/components/services/QuoteForm'
import ServiceIcon from '@/components/services/ServiceIcon'

// Overview of all services. Each one has its own page (/services/<id>) with the details, photos and
// FAQ, so search engines can rank "Räumung Bern" and "Endreinigung Bern" separately. The sections
// keep their #id so old links like /services#raeumung still land on the right service.
export default function ServicesPageClient({ services, email }: { services: readonly Service[]; email: string }) {
  const prefersReducedMotion = useReducedMotion()

  return (
    <>
      <section className="pt-40 pb-16 bg-rosa-50 border-b border-rosa-100">
        <div className="container-base">
          <motion.div
            variants={prefersReducedMotion ? noAnimation : staggerContainer}
            initial="hidden"
            animate="visible"
            className="max-w-2xl"
          >
            <motion.p
              variants={prefersReducedMotion ? noAnimation : fadeUpVariant}
              className="text-rosa-600 text-sm font-medium uppercase tracking-wider mb-2"
            >
              Professionell & zuverlässig
            </motion.p>
            <motion.h1 variants={prefersReducedMotion ? noAnimation : fadeUpVariant} className="text-gray-900 mb-4">
              Umzug, Räumung & Reinigung in Bern
            </motion.h1>
            <motion.p variants={prefersReducedMotion ? noAnimation : fadeUpVariant} className="text-gray-600">
              Umzug, Räumung, Reinigung, Entsorgung, Abholung – wir helfen Ihnen, Ihren Alltag zu erleichtern.
              Sozial. Nachhaltig. Zuverlässig. Als gemeinnütziger Verein geben wir Brauchbarem ein zweites
              Leben in unserem Brockenhaus.
            </motion.p>
          </motion.div>
        </div>
      </section>

      {services.map((service, index) => {
        const href = `/services/${service.id}`

        return (
          <section
            key={service.id}
            id={service.id}
            className={`section-padding scroll-mt-24 ${index % 2 === 0 ? 'bg-white' : 'bg-cream-50'}`}
          >
            <div className="container-base">
              <motion.div
                variants={prefersReducedMotion ? noAnimation : staggerContainer}
                initial="hidden"
                whileInView="visible"
                viewport={viewportOnce}
                className="grid lg:grid-cols-2 gap-10 items-start"
              >
                <div>
                  <motion.div
                    variants={prefersReducedMotion ? noAnimation : fadeUpVariant}
                    className="w-14 h-14 rounded-2xl bg-rosa-100 flex items-center justify-center mb-6"
                  >
                    <ServiceIcon name={service.icon} size={26} className="text-rosa-600" />
                  </motion.div>
                  <motion.h2 variants={prefersReducedMotion ? noAnimation : fadeUpVariant} className="text-gray-900 mb-2">
                    <Link href={href} className="hover:text-rosa-600 transition-colors">
                      {service.title}
                    </Link>
                  </motion.h2>
                  <motion.p variants={prefersReducedMotion ? noAnimation : fadeUpVariant} className="text-rosa-600 font-medium mb-6">
                    {service.subtitle}
                  </motion.p>
                  <motion.div variants={prefersReducedMotion ? noAnimation : fadeUpVariant} className="flex flex-wrap gap-3">
                    <Link
                      href={href}
                      className="inline-flex items-center gap-2 bg-rosa-600 hover:bg-rosa-800 text-white rounded-full px-7 py-2.5 text-sm font-medium transition-colors"
                    >
                      Mehr zu {service.title}
                      <ArrowRight size={15} />
                    </Link>
                    <a
                      href="#anfrage"
                      className="inline-flex items-center border border-rosa-200 hover:border-rosa-400 text-rosa-700 rounded-full px-7 py-2.5 text-sm font-medium transition-colors"
                    >
                      Jetzt anfragen
                    </a>
                  </motion.div>
                </div>

                <motion.ul variants={prefersReducedMotion ? noAnimation : staggerContainer} className="space-y-2.5 lg:pt-20">
                  {service.features.map((feature) => (
                    <motion.li
                      key={feature}
                      variants={prefersReducedMotion ? noAnimation : fadeUpVariant}
                      className="flex items-start gap-3 text-sm text-gray-700"
                    >
                      <span className="w-5 h-5 rounded-full bg-rosa-100 flex items-center justify-center shrink-0 mt-0.5">
                        <Check size={12} className="text-rosa-600" />
                      </span>
                      {feature}
                    </motion.li>
                  ))}
                </motion.ul>
              </motion.div>
            </div>
          </section>
        )
      })}

      <QuoteForm services={services} email={email} />
    </>
  )
}
