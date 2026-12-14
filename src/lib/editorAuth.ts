import 'server-only'
import { cookies } from 'next/headers'
import { notFound, redirect } from 'next/navigation'
import { GITHUB_REPO, isGithubStorageConfigured } from '../../keystatic.config'

// Gate for the team pages (/admin, /qr): the same people who can edit the site in Keystatic.
// Signing in to Keystatic with GitHub leaves the `keystatic-gh-access-token` cookie (path /,
// ~8 h); we ask GitHub whether that user may push to the site's repository. No token or no
// access → back to /keystatic, which signs in or refreshes the token, and offers the
// "Werkzeuge & Links" button to come back here.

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

/** Returns the signed-in editor, or redirects to Keystatic's sign-in. */
export async function requireEditor(): Promise<Editor> {
  // Read first, in every case: it makes the page render per request, never as a static page.
  const token = (await cookies()).get('keystatic-gh-access-token')?.value
  if (!isGithubStorageConfigured) {
    // Same rule as /keystatic: local storage has no sign-in, so only on a developer's machine.
    if (process.env.NODE_ENV === 'production') notFound()
    return { login: 'lokal' }
  }
  const editor = token ? await githubEditor(token) : null
  if (!editor) redirect('/keystatic')
  return editor
}
