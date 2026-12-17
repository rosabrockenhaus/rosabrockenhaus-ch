'use client'

import { useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Check, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { fadeUpVariant, staggerContainer, viewportOnce, noAnimation } from '@/lib/animations'
import { quoteSchema, type QuoteFormData } from '@/lib/forms'
import { sendQuoteRequest } from '@/lib/formActions'
import { startFillTimer } from '@/lib/fillTimer'

const inputClass =
  'w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-rosa-400 focus:border-transparent'

type Props = {
  services: readonly { id: string; title: string }[]
  /** Contact e-mail (Keystatic), offered when sending fails */
  email: string
  /** Pre-selected service, on a service's own page */
  defaultService?: string
}

// Sent by the server (Server Action → Plunk), to the Keystatic contact e-mail. On failure the
// form keeps its content and offers the e-mail address, so nothing is lost silently.
export default function QuoteForm({ services, email, defaultService = '' }: Props) {
  const prefersReducedMotion = useReducedMotion()
  const [submitted, setSubmitted] = useState(false)
  const [sendError, setSendError] = useState<string | null>(null)
  const [fillTime] = useState(startFillTimer)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<QuoteFormData>({ resolver: zodResolver(quoteSchema), defaultValues: { service: defaultService } })

  const onSubmit = async (data: QuoteFormData) => {
    setSendError(null)
    const result = await sendQuoteRequest(data, fillTime()).catch(() => ({
      ok: false as const,
      error: 'Die Verbindung ist fehlgeschlagen.',
    }))
    if (!result.ok) {
      setSendError(result.error)
      return
    }
    setSubmitted(true)
    reset({ service: defaultService })
  }

  return (
    <section id="anfrage" className="section-padding bg-rosa-50 scroll-mt-24">
      <div className="container-base">
        <div className="max-w-2xl mx-auto">
          <motion.div
            variants={prefersReducedMotion ? noAnimation : staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={viewportOnce}
            className="mb-10 text-center"
          >
            <motion.h2 variants={prefersReducedMotion ? noAnimation : fadeUpVariant} className="text-gray-900 mb-3">
              Offerte anfragen
            </motion.h2>
            <motion.p variants={prefersReducedMotion ? noAnimation : fadeUpVariant} className="text-gray-600">
              Schildern Sie uns Ihr Anliegen – wir melden uns innerhalb von 24 Stunden.
            </motion.p>
          </motion.div>

          {submitted ? (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white border border-rosa-100 rounded-2xl p-8 text-center"
            >
              <div className="w-12 h-12 bg-rosa-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Check size={22} className="text-rosa-600" />
              </div>
              <h3 className="text-gray-900 mb-2">Vielen Dank für Ihre Anfrage</h3>
              <p className="text-gray-600 text-sm">
                Ihre Anfrage ist bei uns angekommen. Wir melden uns innerhalb von 24 Stunden bei Ihnen.
              </p>
              <button
                onClick={() => setSubmitted(false)}
                className="mt-5 text-rosa-600 text-sm font-medium hover:underline"
              >
                Neue Anfrage stellen
              </button>
            </motion.div>
          ) : (
            <motion.form
              variants={prefersReducedMotion ? noAnimation : fadeUpVariant}
              initial="hidden"
              whileInView="visible"
              viewport={viewportOnce}
              onSubmit={handleSubmit(onSubmit)}
              className="relative bg-white border border-rosa-100 rounded-2xl p-8 space-y-5"
            >
              {/* Honeypot for bots: hidden from people and screen readers */}
              <input
                {...register('website')}
                type="text"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                className="absolute -left-[9999px] h-px w-px opacity-0"
              />
              <div className="grid sm:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="quote-name" className="block text-sm font-medium text-gray-700 mb-1.5">Name *</label>
                  <input id="quote-name" {...register('name')} autoComplete="name" className={inputClass} placeholder="Ihr vollständiger Name" />
                  {errors.name && <p className="mt-1 text-xs text-red-500">{errors.name.message}</p>}
                </div>
                <div>
                  <label htmlFor="quote-email" className="block text-sm font-medium text-gray-700 mb-1.5">E-Mail *</label>
                  <input id="quote-email" {...register('email')} type="email" autoComplete="email" className={inputClass} placeholder="ihre@email.ch" />
                  {errors.email && <p className="mt-1 text-xs text-red-500">{errors.email.message}</p>}
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="quote-phone" className="block text-sm font-medium text-gray-700 mb-1.5">Telefon</label>
                  <input id="quote-phone" {...register('phone')} type="tel" autoComplete="tel" className={inputClass} placeholder="031 000 00 00" />
                </div>
                <div>
                  <label htmlFor="quote-service" className="block text-sm font-medium text-gray-700 mb-1.5">Service *</label>
                  <select id="quote-service" {...register('service')} className={inputClass}>
                    <option value="">Bitte wählen...</option>
                    {services.map((s) => (
                      <option key={s.id} value={s.id}>{s.title}</option>
                    ))}
                  </select>
                  {errors.service && <p className="mt-1 text-xs text-red-500">{errors.service.message}</p>}
                </div>
              </div>

              <div>
                <label htmlFor="quote-date" className="block text-sm font-medium text-gray-700 mb-1.5">Gewünschtes Datum</label>
                <input id="quote-date" {...register('date')} type="date" className={inputClass} />
              </div>

              <div>
                <label htmlFor="quote-message" className="block text-sm font-medium text-gray-700 mb-1.5">Beschreibung *</label>
                <textarea
                  id="quote-message"
                  {...register('message')}
                  rows={4}
                  className={`${inputClass} resize-none`}
                  placeholder="z.B. 3-Zimmer-Wohnung in Bern, 2. Stock ohne Lift, Räumung bis Ende Monat…"
                />
                {errors.message && <p className="mt-1 text-xs text-red-500">{errors.message.message}</p>}
              </div>

              {sendError && (
                <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                  {sendError} Bitte versuchen Sie es noch einmal oder schreiben Sie uns direkt an{' '}
                  <a href={`mailto:${email}`} className="font-medium underline underline-offset-2">{email}</a>.
                </div>
              )}

              <Button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-rosa-600 hover:bg-rosa-800 text-white rounded-full py-6 font-medium disabled:opacity-60"
              >
                {isSubmitting ? (
                  <span className="flex items-center gap-2">
                    <Loader2 size={16} className="animate-spin" />
                    Wird gesendet...
                  </span>
                ) : (
                  <>
                    <Check size={16} className="mr-2" />
                    Offerte anfordern
                  </>
                )}
              </Button>
            </motion.form>
          )}
        </div>
      </div>
    </section>
  )
}
