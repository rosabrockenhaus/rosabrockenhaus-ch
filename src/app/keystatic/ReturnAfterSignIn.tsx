'use client'

import { useEffect } from 'react'
import { isReturnPage } from '@/lib/teamPages'

// /admin and /qr send editors who are not signed in to /keystatic?zurueck=/admin. Keystatic's
// GitHub sign-in leaves the site and comes back to plain /keystatic, so the wish to return is kept
// in sessionStorage. As soon as Keystatic has set its session cookie (after signing in, or after
// refreshing an expired token in the background), the editor goes back to that page.
const KEY = 'rosa-zurueck-nach-anmeldung'
const COOKIE = 'keystatic-gh-access-token='

export default function ReturnAfterSignIn() {
  useEffect(() => {
    try {
      const wanted = new URLSearchParams(window.location.search).get('zurueck')
      if (isReturnPage(wanted)) sessionStorage.setItem(KEY, wanted)
    } catch {}

    const check = () => {
      let target: string | null = null
      try {
        target = sessionStorage.getItem(KEY)
      } catch {}
      if (!isReturnPage(target)) return true // nothing to do: stop checking
      if (!document.cookie.split('; ').some((c) => c.startsWith(COOKIE))) return false
      try {
        sessionStorage.removeItem(KEY) // once only, so it can never loop
      } catch {}
      window.location.replace(target)
      return true
    }

    if (check()) return
    // Waiting for the sign-in or the token refresh; give up after 10 minutes.
    const timer = window.setInterval(() => check() && window.clearInterval(timer), 1000)
    const stop = window.setTimeout(() => window.clearInterval(timer), 10 * 60 * 1000)
    return () => {
      window.clearInterval(timer)
      window.clearTimeout(stop)
    }
  }, [])

  return null
}
