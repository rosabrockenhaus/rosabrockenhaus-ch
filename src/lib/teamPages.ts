// Team pages (sign-in required) that Keystatic may send the editor back to after signing in:
// /admin, its guides (/admin/handbuch/<slug>) and /qr. Shared by the server check (editorAuth.ts)
// and the browser (keystatic/ReturnAfterSignIn.tsx), which only ever redirects to one of these:
// no open redirect.
const RETURN_PAGE = /^\/(admin(\/handbuch\/[a-z0-9-]+)?|qr)$/

export const isReturnPage = (value: string | null | undefined): value is string => RETURN_PAGE.test(value ?? '')

/** Pages of the team area an /admin card may point to (Keystatic "Team-Seite"). */
export const TEAM_PAGES = [
  { label: 'Team – QR-Code erstellen', value: '/qr' },
  { label: 'Team – Links-Seite', value: '/links' },
  { label: 'Team – Keystatic', value: '/keystatic' },
]

/** Icons an /admin card can show. Values are mapped to icons in src/components/admin/teamIcons.tsx. */
export const TEAM_ICON_OPTIONS = [
  { label: 'Link', value: 'link' },
  { label: 'Stift (bearbeiten)', value: 'pencil' },
  { label: 'Weltkugel (Website)', value: 'globe' },
  { label: 'QR-Code', value: 'qr' },
  { label: 'Statistik', value: 'chart' },
  { label: 'Lupe (Google-Suche)', value: 'search' },
  { label: 'Karte / Standort', value: 'map' },
  { label: 'Stern (Bewertungen)', value: 'star' },
  { label: 'Brief (E-Mail, Newsletter)', value: 'mail' },
  { label: 'Instagram', value: 'instagram' },
  { label: 'Facebook', value: 'facebook' },
  { label: 'Kalender', value: 'calendar' },
  { label: 'Megafon (Aktion)', value: 'megaphone' },
  { label: 'Bild', value: 'image' },
  { label: 'Uhr', value: 'clock' },
  { label: 'Ordner / Dokument', value: 'file' },
  { label: 'Telefon', value: 'phone' },
  { label: 'Hilfe', value: 'help' },
] as const

export type TeamIcon = (typeof TEAM_ICON_OPTIONS)[number]['value']
