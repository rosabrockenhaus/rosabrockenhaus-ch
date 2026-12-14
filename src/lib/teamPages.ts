// Team pages (sign-in required) that Keystatic may send the editor back to after signing in.
// Shared by the server check (editorAuth.ts) and the browser (keystatic/ReturnAfterSignIn.tsx),
// which only ever redirects to one of these: no open redirect.
export const RETURN_PAGES = ['/admin', '/qr'] as const
export type ReturnPage = (typeof RETURN_PAGES)[number]

export const isReturnPage = (value: string | null): value is ReturnPage =>
  (RETURN_PAGES as readonly string[]).includes(value ?? '')
