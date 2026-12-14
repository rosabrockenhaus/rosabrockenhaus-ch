import type { MetadataRoute } from 'next'
import { getServices } from '@/lib/content'
import { getAllBlogPosts } from '@/lib/blog'
import { absoluteUrl, servicePath } from '@/lib/seo'

// Every page search engines should know about. Services first: they are the core business.
// Expired Aktuell posts are left out (they are noindex, see blog/[slug]/page.tsx).
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const services = await getServices()
  const page = (path: string, priority: number): MetadataRoute.Sitemap[number] => ({
    url: absoluteUrl(path),
    priority,
  })

  return [
    page('/', 1),
    page('/services', 0.9),
    ...services.map((s) => page(servicePath(s.id), 0.9)),
    page('/brockenhaus', 0.7),
    page('/kontakt', 0.7),
    page('/blog', 0.6),
    ...getAllBlogPosts().map((p) => page(`/blog/${p.slug}`, p.service ? 0.6 : 0.5)),
    page('/verein', 0.5),
    page('/verein/angebot', 0.4),
    page('/verein/werkstaette', 0.4),
  ]
}
