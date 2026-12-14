'use client'

import { useEffect, useState } from 'react'
import QRCode from 'qrcode'
import { Printer, Download, Info } from 'lucide-react'
import { StampLogo } from '@/components/ui/Logo'

export type QrTarget = {
  id: string
  label: string
  /** '' = not available yet (review link not set) or to be typed (custom) */
  url: string
  /** Short address printed under the QR code */
  display: string
  title: string
  text: string
}

export type Format = 'cards' | 'poster'

const FORMATS: { id: Format; label: string; hint: string }[] = [
  { id: 'cards', label: 'Visitenkarten (10 pro A4)', hint: 'Zum Mitgeben nach einem Auftrag. Entlang der Linien schneiden.' },
  { id: 'poster', label: 'Plakat A4', hint: 'Für die Theke, das Schaufenster oder den Lieferwagen.' },
]

// Remembers which URL the SVG was made for, so a stale code never shows while the next one renders.
function useQrSvg(url: string) {
  const [result, setResult] = useState({ url: '', svg: '' })
  useEffect(() => {
    if (!url) return
    let alive = true
    QRCode.toString(url, { type: 'svg', margin: 0, errorCorrectionLevel: 'M', color: { dark: '#111111', light: '#ffffff' } })
      .then((svg) => alive && setResult({ url, svg }))
      .catch(() => alive && setResult({ url, svg: '' }))
    return () => {
      alive = false
    }
  }, [url])
  return url && result.url === url ? result.svg : ''
}

function Qr({ svg, className }: { svg: string; className: string }) {
  return <div className={`${className} [&_svg]:w-full [&_svg]:h-full`} dangerouslySetInnerHTML={{ __html: svg }} />
}

export default function QrStudio({
  targets,
  contact,
  initialTarget,
  initialFormat,
}: {
  targets: QrTarget[]
  contact: { phone: string; address: string }
  /** From ?ziel=… (bookmarkable); otherwise the first target that has a link */
  initialTarget?: string
  initialFormat?: Format
}) {
  const [targetId, setTargetId] = useState(
    () => targets.find((t) => t.id === initialTarget)?.id ?? targets.find((t) => t.url)?.id ?? targets[0].id
  )
  const target = targets.find((t) => t.id === targetId) ?? targets[0]
  const [format, setFormat] = useState<Format>(initialFormat ?? 'cards')
  const [customUrl, setCustomUrl] = useState('')
  const [title, setTitle] = useState(target.title)
  const [text, setText] = useState(target.text)

  const isCustom = target.id === 'custom'
  const url = isCustom ? (/^https?:\/\/\S+\.\S+/.test(customUrl) ? customUrl : '') : target.url
  const display = isCustom ? customUrl.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '') : target.display
  const svg = useQrSvg(url)

  const chooseTarget = (id: string) => {
    const t = targets.find((x) => x.id === id) ?? targets[0]
    setTargetId(t.id)
    setTitle(t.title)
    setText(t.text)
  }

  const downloadPng = async () => {
    if (!url) return
    const dataUrl = await QRCode.toDataURL(url, { width: 1200, margin: 2, errorCorrectionLevel: 'M' })
    const a = document.createElement('a')
    a.href = dataUrl
    a.download = `qr-rosa-brockenhaus-${target.id}.png`
    a.click()
  }

  const field = 'w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm focus:outline-none focus:border-rosa-400'

  return (
    <main className="flex-1 bg-gray-100 print:bg-white">
      {/* A4 without browser margins; colours (pink logo) kept when printing */}
      <style>{`@page { size: A4; margin: 0 } @media print { html, body { -webkit-print-color-adjust: exact; print-color-adjust: exact } }`}</style>

      <div className="mx-auto max-w-6xl px-4 py-8 grid gap-8 lg:grid-cols-[340px_1fr] print:block print:p-0 print:max-w-none">
        {/* Controls */}
        <aside className="space-y-5 print:hidden">
          <div>
            <StampLogo size="sm" />
            <h1 className="mt-4 text-2xl text-gray-900 font-display">QR-Code erstellen</h1>
            <p className="mt-1 text-sm text-gray-600">Ziel wählen, Text anpassen, drucken oder als PDF speichern.</p>
          </div>

          <label className="block">
            <span className="block text-sm font-medium text-gray-900 mb-1.5">Wohin führt der QR-Code?</span>
            <select className={field} value={targetId} onChange={(e) => chooseTarget(e.target.value)}>
              {targets.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.label}
                </option>
              ))}
            </select>
          </label>

          {target.id === 'review' && !target.url && (
            <p className="flex gap-2 rounded-xl bg-amber-50 border border-amber-200 p-3 text-sm text-amber-900">
              <Info size={16} className="shrink-0 mt-0.5" />
              Der Google-Bewertungslink fehlt noch. In Keystatic unter «Kontaktdaten → Google-Bewertungslink» eintragen.
            </p>
          )}

          {isCustom && (
            <label className="block">
              <span className="block text-sm font-medium text-gray-900 mb-1.5">Link</span>
              <input className={field} placeholder="https://…" value={customUrl} onChange={(e) => setCustomUrl(e.target.value.trim())} />
            </label>
          )}

          <fieldset>
            <legend className="text-sm font-medium text-gray-900 mb-1.5">Format</legend>
            <div className="space-y-2">
              {FORMATS.map((f) => (
                <label
                  key={f.id}
                  className={`flex gap-3 rounded-xl border p-3 cursor-pointer ${format === f.id ? 'border-rosa-400 bg-rosa-50' : 'border-gray-200 bg-white'}`}
                >
                  <input type="radio" name="format" checked={format === f.id} onChange={() => setFormat(f.id)} className="mt-1 accent-rosa-600" />
                  <span>
                    <span className="block text-sm font-medium text-gray-900">{f.label}</span>
                    <span className="block text-xs text-gray-500">{f.hint}</span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          <label className="block">
            <span className="block text-sm font-medium text-gray-900 mb-1.5">Titel</span>
            <input className={field} value={title} maxLength={60} onChange={(e) => setTitle(e.target.value)} />
          </label>
          <label className="block">
            <span className="block text-sm font-medium text-gray-900 mb-1.5">Text</span>
            <textarea className={field} rows={4} value={text} maxLength={180} onChange={(e) => setText(e.target.value)} />
          </label>

          <div className="space-y-2">
            <button
              type="button"
              disabled={!svg}
              onClick={() => window.print()}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-rosa-600 px-5 py-3 text-sm font-medium text-white hover:bg-rosa-800 disabled:opacity-40"
            >
              <Printer size={16} /> Drucken oder als PDF speichern
            </button>
            <button
              type="button"
              disabled={!svg}
              onClick={downloadPng}
              className="flex w-full items-center justify-center gap-2 rounded-full border border-rosa-300 bg-white px-5 py-3 text-sm font-medium text-rosa-700 hover:bg-rosa-50 disabled:opacity-40"
            >
              <Download size={16} /> Nur QR-Code als Bild (PNG)
            </button>
            <p className="text-xs text-gray-500 leading-relaxed">
              <strong className="font-medium text-gray-700">Als PDF (zum Mailen):</strong> im Druckfenster als Drucker
              «Als PDF speichern» wählen. Papier A4, Ränder «Keine», «Kopf- und Fusszeilen» aus,
              «Hintergrundgrafiken» an.
            </p>
          </div>
        </aside>

        {/* Preview = printout */}
        <div className="overflow-x-auto print:overflow-visible">
          {!svg ? (
            <div className="flex h-64 items-center justify-center rounded-2xl border-2 border-dashed border-gray-300 text-sm text-gray-500 print:hidden">
              {isCustom ? 'Link eingeben, um die Vorschau zu sehen.' : 'Kein Link für dieses Ziel.'}
            </div>
          ) : format === 'cards' ? (
            <CardsSheet svg={svg} title={title} text={text} display={display} />
          ) : (
            <Poster svg={svg} title={title} text={text} display={display} contact={contact} />
          )}
        </div>
      </div>
    </main>
  )
}

const sheet = 'mx-auto bg-white shadow-lg print:shadow-none w-[210mm] h-[297mm] overflow-hidden'

function CardsSheet({ svg, title, text, display }: { svg: string; title: string; text: string; display: string }) {
  return (
    <div className={`${sheet} grid content-center justify-center`} style={{ gridTemplateColumns: 'repeat(2, 85mm)', gridAutoRows: '55mm' }}>
      {Array.from({ length: 10 }, (_, i) => (
        // Dashed outline = cutting guide
        <div key={i} className="flex items-center gap-[4mm] p-[4.5mm] outline outline-[0.2mm] outline-dashed outline-gray-300">
          <Qr svg={svg} className="w-[33mm] h-[33mm] shrink-0" />
          <div className="min-w-0 flex flex-col gap-[1.6mm]">
            <StampLogo size="xs" className="self-start" />
            <p className="font-display text-[11pt] leading-tight text-gray-900">{title}</p>
            {text && <p className="text-[6.8pt] leading-snug text-gray-600">{text}</p>}
            {display && <p className="text-[6.5pt] font-medium text-rosa-600 break-all">{display}</p>}
          </div>
        </div>
      ))}
    </div>
  )
}

function Poster({
  svg,
  title,
  text,
  display,
  contact,
}: {
  svg: string
  title: string
  text: string
  display: string
  contact: { phone: string; address: string }
}) {
  return (
    <div className={`${sheet} flex flex-col items-center justify-between px-[22mm] py-[20mm] text-center`}>
      <StampLogo size="lg" />
      <div className="flex flex-col items-center">
        <p className="font-display text-[34pt] leading-tight text-gray-900">{title}</p>
        {text && <p className="mt-[5mm] max-w-[150mm] text-[15pt] leading-snug text-gray-600">{text}</p>}
        <div className="mt-[10mm] rounded-[6mm] border-[1.5mm] border-[#FF3DC8] p-[6mm]">
          <Qr svg={svg} className="w-[95mm] h-[95mm]" />
        </div>
        {display && <p className="mt-[5mm] text-[15pt] font-medium text-rosa-600">{display}</p>}
      </div>
      <p className="text-[11pt] text-gray-500">
        {contact.address} · {contact.phone}
      </p>
    </div>
  )
}
