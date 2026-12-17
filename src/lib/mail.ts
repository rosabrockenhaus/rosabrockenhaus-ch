import 'server-only'

// Sends the website's form messages through Plunk (https://www.useplunk.com), the service that
// also sends the newsletter, over its REST API, so no SDK is needed. Configured with environment
// variables (Vercel → Project Settings → Environment Variables, see .env.local.example):
//   PLUNK_SECRET_KEY    secret API key (sk_…) of the Plunk project
//   CONTACT_FORM_FROM   sender on a domain verified in Plunk, e.g. formular@info.rosabrockenhaus.ch
//   CONTACT_FORM_TO     optional: recipient; defaults to mail@rosabrockenhaus.ch
// The recipient is fixed here, on the server: nothing a visitor sends can change it, so the forms
// can't be used to send mail to anyone else. The visitor's address only goes into Reply-To, so
// "Reply" in the mailbox answers the visitor directly.

const PLUNK_SEND_URL = 'https://next-api.useplunk.com/v1/send'
const SENDER_NAME = 'Website Rosa Brockenhaus'
const DEFAULT_RECIPIENT = 'mail@rosabrockenhaus.ch'

/** CONTACT_FORM_TO when it is one valid address, else the default. */
function recipient(): string {
  const configured = process.env.CONTACT_FORM_TO?.trim()
  if (configured && /^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(configured)) return configured
  if (configured) console.error('[mail] CONTACT_FORM_TO is not a single valid address: using the default')
  return DEFAULT_RECIPIENT
}

type Mail = {
  replyTo: string
  subject: string
  text: string
}

/** Strips line breaks so a value can't spill into other header lines. */
const oneLine = (value: string) => value.replace(/[\r\n]+/g, ' ').trim()

const escapeHtml = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

/** Plunk takes an HTML body (it derives the plain-text part itself): keep the text's line breaks. */
const toHtml = (text: string) =>
  `<div style="font-family:sans-serif;font-size:14px;line-height:1.5;white-space:pre-wrap">${escapeHtml(text)}</div>`

export async function sendMail({ replyTo, subject, text }: Mail): Promise<boolean> {
  const apiKey = process.env.PLUNK_SECRET_KEY
  const from = process.env.CONTACT_FORM_FROM
  const to = recipient()

  if (!apiKey || !from) {
    if (process.env.NODE_ENV !== 'production') {
      // Local development without a key: show the message instead of sending it.
      console.info(`[mail] PLUNK_SECRET_KEY/CONTACT_FORM_FROM not set, not sent:\nTo: ${to}\nReply-To: ${replyTo}\nSubject: ${subject}\n\n${text}`)
      return true
    }
    console.error('[mail] PLUNK_SECRET_KEY or CONTACT_FORM_FROM is not set: form message not sent')
    return false
  }

  try {
    const res = await fetch(PLUNK_SEND_URL, {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        to,
        from: { name: SENDER_NAME, email: from },
        reply: oneLine(replyTo),
        subject: oneLine(subject),
        body: toHtml(text),
        // No `subscribed`: Plunk adds the recipient (the shop's address) as a contact, unsubscribed
        // when new; sending `false` would unsubscribe it from the newsletter if it already is.
      }),
      signal: AbortSignal.timeout(10_000),
    })
    if (!res.ok) {
      console.error(`[mail] Plunk answered ${res.status}: ${await res.text()}`)
      return false
    }
    return true
  } catch (error) {
    console.error('[mail] Sending failed', error)
    return false
  }
}
