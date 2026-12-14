import 'server-only'
import { cookies } from 'next/headers'
import { notFound, redirect } from 'next/navigation'
import { GITHUB_REPO, isGithubStorageConfigured } from '../../keystatic.config'
import { isReturnPage } from './teamPages'

// Gate for the team pages (/admin, /qr): the same people who can edit the site in Keystatic.
// Signing in to Keystatic with GitHub leaves the `keystatic-gh-access-token` cookie (path /,
// ~8 h); we ask GitHub whether that user may push to the site's repository. No token → /keystatic
// to sign in (or refresh the token), which then returns to the page (keystatic/ReturnAfterSignIn).

export type Editor = { login: string }

async function githubEditor(token: string): Promise<Editor | null> {
  const headers = { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json' }
  try {
    const [userRes, repoRes] = await Promise.all([
      fetch('https://api.github.com/user', { headers, cache: 'no-store' }),
      fetch(`https://api.github.com/repos/${GITHUB_REPO.owner}/${GITHUB_REPO.name}`, { headers, cache: 'no-store' }),
    ])
    if (!userRes.ok || !repoRes.ok) return null
    const user = (await userRes.json()) as { login?: string }
    const repo = (await repoRes.json()) as { permissions?: { push?: boolean } }
    return repo.permissions?.push && user.login ? { login: user.login } : null
  } catch {
    return null
  }
}

/** Returns the signed-in editor, or redirects to Keystatic's sign-in (and back to `page` afterwards). */
export async function requireEditor(page: string): Promise<Editor> {
  // Read first, in every case: it makes the page render per request, never as a static page.
  const token = (await cookies()).get('keystatic-gh-access-token')?.value
  if (!isGithubStorageConfigured) {
    // Same rule as /keystatic: local storage has no sign-in, so only on a developer's machine.
    if (process.env.NODE_ENV === 'production') notFound()
    return { login: 'lokal' }
  }
  // Not signed in: sign in on /keystatic, which then sends the editor back here. Signed in but
  // without access to the repository: plain /keystatic, without coming back (that would loop).
  if (!token) redirect(isReturnPage(page) ? `/keystatic?zurueck=${encodeURIComponent(page)}` : '/keystatic')
  const editor = await githubEditor(token)
  if (!editor) redirect('/keystatic')
  return editor
}
