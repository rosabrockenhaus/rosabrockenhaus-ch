import 'server-only'
import fs from 'fs'
import path from 'path'
import matter from 'gray-matter'

// Team guides shown under /admin/handbuch/<slug> (sign-in required). Plain Markdown files in
// content/handbuch/, written by the developer, not edited in Keystatic. Frontmatter:
//   title, summary (one line on /admin), icon (see TEAM_ICON_OPTIONS), order (1 = first).

export type Guide = { slug: string; title: string; summary: string; icon: string; order: number; content: string }

const dir = path.join(process.cwd(), 'content', 'handbuch')

function readGuide(file: string): Guide {
  const { data, content } = matter(fs.readFileSync(path.join(dir, file), 'utf8'))
  return {
    slug: file.replace(/\.md$/, ''),
    title: String(data.title ?? ''),
    summary: String(data.summary ?? ''),
    icon: String(data.icon ?? 'help'),
    order: Number(data.order ?? 99),
    content: content.trim(),
  }
}

export function getGuides(): Guide[] {
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith('.md'))
    .map(readGuide)
    .sort((a, b) => a.order - b.order || a.title.localeCompare(b.title, 'de'))
}

export function getGuide(slug: string): Guide | undefined {
  return getGuides().find((g) => g.slug === slug)
}
