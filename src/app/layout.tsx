import type { Metadata } from 'next'
import { Geist, Geist_Mono, Playfair_Display, Inter } from 'next/font/google'
import localFont from 'next/font/local'
import { Analytics } from '@vercel/analytics/next'
import './globals.css'

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
})

/* Inter: humanist sans-serif — body text, high readability */
const inter = Inter({
  variable: '--font-sans',
  subsets: ['latin'],
  weight: ['300', '400', '500', '600'],
})

/* Playfair Display: elegant serif — display headings only */
const playfair = Playfair_Display({
  variable: '--font-display',
  subsets: ['latin'],
  weight: ['400', '500', '600'],
})

/* Roughneck (brand font) — logo stamp wordmark */
const roughneck = localFont({
  src: [
    { path: '../../public/fonts/rosa_brockenhaus.ttf',         weight: '400', style: 'normal' },
    { path: '../../public/fonts/rosa_brockenhaus_punktlos.ttf', weight: '300', style: 'normal' },
  ],
  variable: '--font-stamp',
  display: 'block',
})

export const metadata: Metadata = {
  metadataBase: new URL('https://www.rosabrockenhaus.ch'),
  title: {
    default: 'Rosa Brockenhaus Bern – Umzug, Räumung, Reinigung & Brockenhaus',
    template: '%s | Rosa Brockenhaus Bern',
  },
  description:
    'Umzug, Wohnungsräumung, Endreinigung mit Abgabegarantie, Entsorgung und Abholung in Bern – vom gemeinnützigen Rosa Brockenhaus. Dazu Secondhand im Brockenhaus.',
  openGraph: {
    siteName: 'Rosa Brockenhaus Bern',
    locale: 'de_CH',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    site: '@rosabrockenhaus',
  },
  robots: {
    index: true,
    follow: true,
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="de"
      className={`${inter.variable} ${playfair.variable} ${geistMono.variable} ${roughneck.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col font-sans">
        {children}
        <Analytics />
      </body>
    </html>
  )
}
