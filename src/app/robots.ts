import type { MetadataRoute } from 'next'
import { absoluteUrl } from '@/lib/seo'

// Search engines and AI assistants are welcome: being quoted by ChatGPT, Claude, Perplexity or
// Gemini is part of the goal. They are named explicitly so the intent is clear to anyone reading
// this file, even though the wildcard rule already allows them. Only the CMS and the team pages are off limits.
const AI_CRAWLERS = [
  'GPTBot', // OpenAI (training)
  'OAI-SearchBot', // ChatGPT search
  'ChatGPT-User', // ChatGPT browsing on a user's behalf
  'ClaudeBot', // Anthropic
  'Claude-SearchBot',
  'Claude-User',
  'PerplexityBot',
  'Perplexity-User',
  'Google-Extended', // Gemini
  'Applebot-Extended', // Apple Intelligence
  'CCBot', // Common Crawl, used by many models
]

// Team pages (sign-in required) are listed too, so crawlers don't waste time on redirects.
const disallow = ['/keystatic', '/api/', '/admin', '/qr']

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: '*', allow: '/', disallow },
      { userAgent: AI_CRAWLERS, allow: '/', disallow },
    ],
    sitemap: absoluteUrl('/sitemap.xml'),
    host: absoluteUrl('/'),
  }
}
