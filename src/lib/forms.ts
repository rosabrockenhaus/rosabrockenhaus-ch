import { z } from 'zod'

// Shared by the forms (client-side validation) and the Server Actions (the same rules again on the
// server, because anyone can POST to an action without going through the form).

// Honeypot: a field hidden from people. Bots that fill every input fill this one too.
const honeypot = z.string().max(500).optional()

export const contactSchema = z.object({
  name: z.string().trim().min(2, 'Name erforderlich').max(120),
  email: z.string().trim().email('Gültige E-Mail erforderlich').max(200),
  phone: z.string().trim().max(40).optional(),
  subject: z.string().trim().min(3, 'Betreff erforderlich').max(200),
  message: z.string().trim().min(10, 'Nachricht zu kurz (min. 10 Zeichen)').max(5000),
  website: honeypot,
})
export type ContactFormData = z.infer<typeof contactSchema>

export const quoteSchema = z.object({
  name: z.string().trim().min(2, 'Bitte geben Sie Ihren Namen ein').max(120),
  email: z.string().trim().email('Bitte geben Sie eine gültige E-Mail-Adresse ein').max(200),
  phone: z.string().trim().max(40).optional(),
  service: z.string().min(1, 'Bitte wählen Sie einen Service').max(100),
  date: z
    .string()
    .regex(/^(\d{4}-\d{2}-\d{2})?$/)
    .optional(),
  message: z.string().trim().min(10, 'Bitte beschreiben Sie Ihr Anliegen (min. 10 Zeichen)').max(5000),
  website: honeypot,
})
export type QuoteFormData = z.infer<typeof quoteSchema>

export type FormResult = { ok: true } | { ok: false; error: string }
