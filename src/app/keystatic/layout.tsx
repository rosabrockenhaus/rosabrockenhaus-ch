import { notFound } from 'next/navigation'
import KeystaticApp from './keystatic'
import ReturnAfterSignIn from './ReturnAfterSignIn'
import { isGithubStorageConfigured } from '../../../keystatic.config'

export default function Layout() {
  // In production, 'local' storage means no auth at all — hide the admin UI entirely until the
  // GitHub App credentials are actually set (see keystatic.config.ts). Local dev always allows it.
  if (process.env.NODE_ENV === 'production' && !isGithubStorageConfigured) {
    notFound()
  }

  // /admin is the one address the team remembers. Keystatic's dashboard can't hold custom content,
  // so a floating button leads back there, and editors sent here to sign in return automatically.
  // A plain <a>: /admin is a different app section with its own layout.
  return (
    <>
      <KeystaticApp />
      <ReturnAfterSignIn />
      <a
        href="/admin"
        className="fixed bottom-4 right-4 z-50 inline-flex items-center gap-2 rounded-full bg-rosa-600 px-4 py-2.5 text-sm font-medium text-white shadow-lg hover:bg-rosa-800"
      >
        ← Übersicht (/admin)
      </a>
    </>
  )
}
