import 'server-only'
import { headers } from 'next/headers'

// Rate limits for the website forms, kept in the memory of the server function. On Vercel several
// instances may run at once, each with its own counters, so this is a brake, not a hard limit:
// it stops a single bot hammering the form and caps how much of the Plunk quota a flood can burn.
// For a hard limit across instances, add a rate-limit rule in Vercel → Firewall.

const MINUTE = 60_000

/** Per visitor (IP address): at most 3 messages in 10 minutes. */
const PER_IP = { max: 3, windowMs: 10 * MINUTE }
/** Whole site, per instance: at most 20 messages an hour. */
const GLOBAL = { max: 20, windowMs: 60 * MINUTE }

const byIp = new Map<string, number[]>()
let global: number[] = []

const recent = (times: number[], windowMs: number, now: number) => times.filter((t) => now - t < windowMs)

async function clientIp(): Promise<string> {
  const h = await headers()
  // Set by Vercel's edge from the real connection, so a visitor can't choose it.
  return h.get('x-real-ip') || h.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown'
}

/** Counts one send attempt; false when the visitor or the site is over its limit. */
export async function allowSend(): Promise<boolean> {
  const now = Date.now()
  const ip = await clientIp()

  global = recent(global, GLOBAL.windowMs, now)
  const mine = recent(byIp.get(ip) ?? [], PER_IP.windowMs, now)
  if (mine.length >= PER_IP.max || global.length >= GLOBAL.max) {
    byIp.set(ip, mine)
    return false
  }

  mine.push(now)
  global.push(now)
  byIp.set(ip, mine)

  // Drop visitors whose window has passed, so the map doesn't grow without end.
  if (byIp.size > 1000) {
    for (const [key, times] of byIp) {
      if (!recent(times, PER_IP.windowMs, now).length) byIp.delete(key)
    }
  }
  return true
}

/** A person needs a few seconds to fill in a form; a bot posts it at once. */
export const MIN_FILL_MS = 3000
