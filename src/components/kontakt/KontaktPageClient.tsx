'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Button } from '@/components/ui/button'
import { MapPin, Phone, Mail, Clock, Check, Loader2, Star } from 'lucide-react'
import { InstagramIcon, FacebookIcon } from '@/components/ui/SocialIcons'
import type { Contact, ShopHours } from '@/lib/content'
import { contactSchema, type ContactFormData } from '@/lib/forms'
import { sendContactMessage } from '@/lib/formActions'
import { startFillTimer } from '@/lib/fillTimer'
import { telHref } from '@/lib/utils'

export default function KontaktPageClient({
  contact,
  shopHours,
}: {
  contact: Contact
  shopHours: ShopHours
}) {
  const [submitted, setSubmitted] = useState(false)
  const [sendError, setSendError] = useState<string | null>(null)
  const [fillTime] = useState(startFillTimer)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<ContactFormData>({ resolver: zodResolver(contactSchema) })

  // Sent by the server (Server Action → Plunk). On failure the form keeps its content and offers
  // the e-mail address, so the message is never lost silently.
  const onSubmit = async (data: ContactFormData) => {
    setSendError(null)
    const result = await sendContactMessage(data, fillTime()).catch(() => ({
      ok: false as const,
      error: 'Die Verbindung ist fehlgeschlagen.',
    }))
    if (!result.ok) {
      setSendError(result.error)
      return
    }
    setSubmitted(true)
    reset()
  }

  return (
    <>
      {/* Hero */}
      <section className="pt-40 pb-12 bg-cream-50 border-b border-rosa-100">
        <div className="container-base">
          <p className="text-rosa-600 text-sm font-medium uppercase tracking-wider mb-2">
            Wir sind für Sie da
          </p>
          <h1 className="text-gray-900 mb-4">Kontakt</h1>
          <p className="text-gray-600 max-w-lg">
            Haben Sie Fragen, möchten einen Termin vereinbaren oder eine Offerte anfordern?
            Schreiben Sie uns.
          </p>
        </div>
      </section>

      <section className="section-padding bg-white">
        <div className="container-base">
          <div className="grid lg:grid-cols-5 gap-12">
            {/* Form */}
            <div className="lg:col-span-3">
              {submitted ? (
                <div className="bg-green-50 border border-green-200 rounded-2xl p-10 text-center">
                  <div className="w-14 h-14 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Check size={26} className="text-green-600" />
                  </div>
                  <h3 className="text-gray-900 mb-2">Vielen Dank für Ihre Nachricht</h3>
                  <p className="text-gray-600 text-sm mb-5">
                    Ihre Nachricht ist bei uns angekommen. Wir melden uns so bald wie möglich bei Ihnen.
                  </p>
                  <button
                    onClick={() => setSubmitted(false)}
                    className="text-rosa-600 text-sm font-medium hover:underline"
                  >
                    Neue Nachricht schreiben
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit(onSubmit)} className="relative space-y-5">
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
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">
                        Name *
                      </label>
                      <input
                        {...register('name')}
                        className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-rosa-400 focus:border-transparent"
                        placeholder="Ihr vollständiger Name"
                      />
                      {errors.name && (
                        <p className="mt-1 text-xs text-red-500">{errors.name.message}</p>
                      )}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">
                        E-Mail *
                      </label>
                      <input
                        {...register('email')}
                        type="email"
                        className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-rosa-400 focus:border-transparent"
                        placeholder="ihre@email.ch"
                      />
                      {errors.email && (
                        <p className="mt-1 text-xs text-red-500">{errors.email.message}</p>
                      )}
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">
                        Telefon
                      </label>
                      <input
                        {...register('phone')}
                        type="tel"
                        className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-rosa-400 focus:border-transparent"
                        placeholder="031 000 00 00"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">
                        Betreff *
                      </label>
                      <input
                        {...register('subject')}
                        className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-rosa-400 focus:border-transparent"
                        placeholder="z.B. Offerte Umzug"
                      />
                      {errors.subject && (
                        <p className="mt-1 text-xs text-red-500">{errors.subject.message}</p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      Nachricht *
                    </label>
                    <textarea
                      {...register('message')}
                      rows={5}
                      className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-rosa-400 focus:border-transparent resize-none"
                      placeholder="Beschreiben Sie Ihr Anliegen..."
                    />
                    {errors.message && (
                      <p className="mt-1 text-xs text-red-500">{errors.message.message}</p>
                    )}
                  </div>

                  {sendError && (
                    <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                      {sendError} Bitte versuchen Sie es noch einmal oder schreiben Sie uns direkt an{' '}
                      <a href={`mailto:${contact.email}`} className="font-medium underline underline-offset-2">
                        {contact.email}
                      </a>
                      .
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
                      'Nachricht senden'
                    )}
                  </Button>
                </form>
              )}
            </div>

            {/* Sidebar info */}
            <div className="lg:col-span-2 space-y-6">
              {/* Contact info */}
              <div className="bg-cream-50 border border-rosa-100 rounded-2xl p-6 space-y-4">
                <h3 className="text-gray-900 mb-2">Kontaktdaten</h3>
                <div className="space-y-3 text-sm">
                  <a
                    href={telHref(contact.phone)}
                    className="flex items-center gap-3 text-gray-700 hover:text-rosa-600 transition-colors"
                  >
                    <Phone size={15} className="text-rosa-400 shrink-0" />
                    {contact.phone}
                  </a>
                  <a
                    href={`mailto:${contact.email}`}
                    className="flex items-center gap-3 text-gray-700 hover:text-rosa-600 transition-colors"
                  >
                    <Mail size={15} className="text-rosa-400 shrink-0" />
                    {contact.email}
                  </a>
                  <a
                    href={contact.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-start gap-3 text-gray-700 hover:text-rosa-600 transition-colors"
                  >
                    <MapPin size={15} className="text-rosa-400 shrink-0 mt-0.5" />
                    <span>
                      {contact.addressLine1}
                      <br />
                      {contact.addressLine2}
                    </span>
                  </a>
                </div>
              </div>

              {/* Öffnungszeiten */}
              <div className="bg-white border border-rosa-100 rounded-2xl p-6">
                <div className="flex items-center gap-2 mb-4">
                  <Clock size={15} className="text-rosa-400" />
                  <h3 className="text-gray-900 text-sm font-medium">{shopHours.label}</h3>
                </div>
                <div className="space-y-2 text-sm">
                  {shopHours.hours.map((row) => (
                    <div key={row.days} className="flex justify-between text-gray-700">
                      <span>{row.days}</span>
                      <span
                        className={row.time === 'geschlossen' ? 'text-gray-400' : 'font-medium'}
                      >
                        {row.time}
                      </span>
                    </div>
                  ))}
                </div>
                <p className="mt-4 text-xs text-gray-500 whitespace-pre-line">{contact.serviceNote}</p>
              </div>

              {/* Social media */}
              <div className="bg-white border border-rosa-100 rounded-2xl p-6">
                <h3 className="text-gray-900 text-sm font-medium mb-1">Folgen Sie uns</h3>
                <p className="text-xs text-gray-500 mb-4">Neue Fundstücke und Aktuelles aus dem Brocki.</p>
                <div className="grid grid-cols-2 gap-3">
                  <a
                    href={contact.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2.5 rounded-xl border border-gray-100 px-4 py-3 text-sm font-medium text-gray-700 hover:border-rosa-300 hover:text-rosa-600 transition-colors min-h-[44px]"
                  >
                    <InstagramIcon size={16} />
                    Instagram
                  </a>
                  <a
                    href={contact.facebookUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2.5 rounded-xl border border-gray-100 px-4 py-3 text-sm font-medium text-gray-700 hover:border-rosa-300 hover:text-rosa-600 transition-colors min-h-[44px]"
                  >
                    <FacebookIcon size={16} />
                    Facebook
                  </a>
                </div>
              </div>

              {/* Google review: only when the editors entered the link from the Google profile */}
              {/^https:\/\/\S+$/.test(contact.googleReviewUrl) && (
                <div className="bg-white border border-rosa-100 rounded-2xl p-6">
                  <h3 className="text-gray-900 text-sm font-medium mb-1">Zufrieden mit uns?</h3>
                  <p className="text-xs text-gray-500 mb-4">
                    Eine Bewertung auf Google hilft anderen, uns zu finden – und unterstützt unsere Arbeit.
                  </p>
                  <a
                    href={contact.googleReviewUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 rounded-full bg-rosa-600 hover:bg-rosa-800 text-white px-5 py-3 text-sm font-medium transition-colors min-h-[44px]"
                  >
                    <Star size={15} />
                    Auf Google bewerten
                  </a>
                </div>
              )}

              {/* Map embed */}
              <div className="rounded-2xl overflow-hidden border border-rosa-100">
                <iframe
                  src={contact.mapEmbedUrl}
                  width="100%"
                  height="200"
                  style={{ border: 0 }}
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  title="Rosa Brockenhaus Standort"
                />
                <a
                  href={contact.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 bg-white border-t border-rosa-100 py-3 text-sm font-medium text-rosa-600 hover:bg-rosa-50 transition-colors"
                >
                  <MapPin size={14} />
                  In Google Maps öffnen
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
