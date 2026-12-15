'use server'

import { getServices } from '@/lib/content'
import { sendMail } from '@/lib/mail'
import { allowSend, MIN_FILL_MS } from '@/lib/spamGuard'
import { contactSchema, quoteSchema, type FormResult } from '@/lib/forms'

// Server Actions of the contact form (/kontakt) and the quote form (/services). Public entry points:
// anyone can POST to them, so every check happens here again, in this order:
//  1. bot traps (honeypot field, form sent faster than a person can type): fake success, nothing sent;
//  2. the input is validated against the same schema as the form;
//  3. rate limit per visitor and for the whole site;
//  4. the message goes to the fixed recipient (lib/mail.ts), never to an address from the browser.

const FAILED = 'Die Nachricht konnte nicht gesendet werden.'
const INVALID = 'Bitte prüfen Sie Ihre Angaben.'
const TOO_MANY = 'Sie haben in kurzer Zeit mehrere Nachrichten gesendet. Bitte versuchen Sie es später noch einmal.'

/** True when the request looks like a bot: honeypot filled, or form sent too fast. */
function isBot(input: unknown, fillMs: unknown): boolean {
  const honeypot = (input as { website?: unknown } | null)?.website
  if (typeof honeypot === 'string' && honeypot.length > 0) return true
  return typeof fillMs !== 'number' || !Number.isFinite(fillMs) || fillMs < MIN_FILL_MS
}

/**
 * @param fillMs Milliseconds between showing the form and sending it, measured in the browser.
 */
export async function sendContactMessage(input: unknown, fillMs: unknown): Promise<FormResult> {
  // Answer bots like a success, so they don't retry or learn which check caught them.
  if (isBot(input, fillMs)) return { ok: true }
  const parsed = contactSchema.safeParse(input)
  if (!parsed.success) return { ok: false, error: INVALID }
  if (!(await allowSend())) return { ok: false, error: TOO_MANY }
  const data = parsed.data

  const text = [
    `Name: ${data.name}`,
    `E-Mail: ${data.email}`,
    data.phone ? `Telefon: ${data.phone}` : null,
    '',
    data.message,
    '',
    '—',
    'Gesendet über das Kontaktformular auf rosabrockenhaus.ch',
  ].filter((line): line is string => line !== null)

  const sent = await sendMail({
    replyTo: data.email,
    subject: `Kontaktformular: ${data.subject}`,
    text: text.join('\n'),
  })
  return sent ? { ok: true } : { ok: false, error: FAILED }
}

/**
 * @param fillMs Milliseconds between showing the form and sending it, measured in the browser.
 */
export async function sendQuoteRequest(input: unknown, fillMs: unknown): Promise<FormResult> {
  if (isBot(input, fillMs)) return { ok: true }
  const parsed = quoteSchema.safeParse(input)
  if (!parsed.success) return { ok: false, error: INVALID }
  const data = parsed.data

  const services = await getServices()
  const serviceTitle = services.find((s) => s.id === data.service)?.title
  if (!serviceTitle) return { ok: false, error: 'Bitte wählen Sie einen Service.' }
  if (!(await allowSend())) return { ok: false, error: TOO_MANY }

  const date = data.date
    ? new Intl.DateTimeFormat('de-CH', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(`${data.date}T00:00:00Z`))
    : null
  const text = [
    `Service: ${serviceTitle}`,
    date ? `Gewünschtes Datum: ${date}` : null,
    `Name: ${data.name}`,
    `E-Mail: ${data.email}`,
    data.phone ? `Telefon: ${data.phone}` : null,
    '',
    data.message,
    '',
    '—',
    'Gesendet über das Offertformular auf rosabrockenhaus.ch',
  ].filter((line): line is string => line !== null)

  const sent = await sendMail({
    replyTo: data.email,
    subject: `Offertanfrage: ${serviceTitle}`,
    text: text.join('\n'),
  })
  return sent ? { ok: true } : { ok: false, error: FAILED }
}
