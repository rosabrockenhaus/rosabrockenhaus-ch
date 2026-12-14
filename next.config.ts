import type { NextConfig } from "next";

// URLs of the previous websites, still known to Google, bookmarks and old links (found in the
// Wayback Machine, Dec 2026). Destination → old paths; each goes to the page that now covers the
// same topic. Wix = site until mid-2026, .php = site until 2021.
const legacyPaths: Record<string, string[]> = {
  '/blog': ['/aktuelles', '/news.php'],
  '/services': ['/service'],
  '/services/raeumung': ['/raeumungen.php'],
  '/services/reinigung': ['/reinigungen.php'],
  '/services/entsorgung': ['/entsorgungen.php'],
  '/services/abholung': ['/lieferungen.php'],
  '/brockenhaus': ['/brockenhaus-2', '/brockenhaus-title', '/cart-page', '/rosa-brocki.php', '/shop-3.php'],
  '/verein': ['/verein.php', '/ueber-uns.php', '/geschichte.php', '/statuten.php', '/mitgliedsformular.php', '/vernetzung.php'],
  '/verein#spenden': ['/spenden.php'],
  '/verein/angebot': ['/freiwilligenarbeit.php', '/praktikumsplaetze.php'],
  '/verein/werkstaette': [
    '/naehatelier.php', '/moebelwerkstatt.php', '/velowerkstatt.php', '/buecherwerkstatt.php',
    '/bilderwerkstatt.php', '/elektrowerkstatt.php', '/geschirratelier.php',
  ],
  '/kontakt': ['/contact', '/kontakformular.php', '/anfahrt-mit-oev.php', '/anfahrt-mit-auto.php', '/wichtiges.php'],
}

const legacyRedirects = [
  ...Object.entries(legacyPaths).flatMap(([destination, sources]) =>
    sources.map((source) => ({ source, destination, permanent: true }))
  ),
  // ~200 product pages of the old Wix shop and the 2020 Magento test shop: the items are sold in
  // the shop now, so the Brockenhaus page is the closest match.
  { source: '/product-page/:slug*', destination: '/brockenhaus', permanent: true },
  { source: '/magento/:path*', destination: '/brockenhaus', permanent: true },
]

const nextConfig: NextConfig = {
  // Pages are revalidated hourly at runtime (date-based banner and Aktuell posts), so the content
  // files read from disk (Keystatic Reader, gray-matter) must ship with the server functions.
  outputFileTracingIncludes: {
    '/**': ['./content/**/*'],
  },
  // Pages renamed: keep old URLs (bookmarks, search results, shared links) working.
  redirects() {
    return [
      { source: '/shop', destination: '/brockenhaus', permanent: true },
      { source: '/verein/werkstaetten', destination: '/verein/werkstaette', permanent: true },
      ...legacyRedirects,
      // Blog cleanup (Nov 2026): renamed post + event posts that were removed.
      { source: '/blog/neue-moebellieferung', destination: '/blog/neue-ware-fast-alle-tage', permanent: true },
      // Renamed in Keystatic (Nov 2026), before the blog URL was locked.
      { source: '/blog/neue-ware-alle-3-4-tage', destination: '/blog/neue-ware-fast-alle-tage', permanent: true },
      { source: '/blog/generalversammlung-2026', destination: '/verein', permanent: true },
      { source: '/blog/werkstatt-kurs-naehen', destination: '/verein/werkstaette', permanent: true },
    ]
  },
};

export default nextConfig;
