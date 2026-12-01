'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { Menu, ChevronDown } from 'lucide-react'
import { Sheet, SheetContent, SheetTrigger, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { cn } from '@/lib/utils'
import { StampLogo } from '@/components/ui/Logo'

function WordmarkLogo({ onDark = false }: { onDark?: boolean }) {
  return (
    <span className="flex flex-col" aria-label="Rosa Brockenhaus — Gemeinnütziger Verein, Bern">
      <span
        className={cn('flex flex-col leading-[0.9] tracking-tight', onDark ? 'text-rosa-400' : 'text-rosa-600')}
        style={{ fontFamily: 'var(--font-stamp, sans-serif)', fontSize: '0.875rem' }}
      >
        <span>ROSA</span>
        <span>BROCKEN</span>
        <span>HAUS</span>
      </span>
      <span
        className={cn(
          'text-[10px] font-sans tracking-wide leading-none mt-0.5',
          onDark ? 'text-gray-300' : 'text-gray-400'
        )}
      >
        Gemeinnütziger Verein
      </span>
    </span>
  )
}

type NavLink = { href: string; label: string; children?: { href: string; label: string }[] }

// Services come from Keystatic (passed in by the layout), so a renamed service shows up here too.
const buildNavLinks = (services: readonly { href: string; label: string }[]): NavLink[] => [
  { href: '/', label: 'Home' },
  {
    href: '/services',
    label: 'Services',
    children: [{ href: '/services', label: 'Alle Services' }, ...services],
  },
  { href: '/brockenhaus', label: 'Brockenhaus' },
  {
    href: '/verein',
    label: 'Verein',
    children: [
      { href: '/verein', label: 'Über uns' },
      { href: '/verein/werkstaette', label: 'Werkstätte' },
      { href: '/verein/angebot', label: 'Angebot' },
      { href: '/blog', label: 'Blog' },
    ],
  },
]

export default function Navbar({ services }: { services: readonly { href: string; label: string }[] }) {
  const navLinks = buildNavLinks(services)
  const [scrolled, setScrolled] = useState(false)
  // Which dropdown is open (its href), if any. Hover opens it; click and keyboard work too, so it
  // is usable on touch tablets and without a mouse.
  const [openMenu, setOpenMenu] = useState<string | null>(null)
  const [mobileOpen, setMobileOpen] = useState(false)
  const pathname = usePathname()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!openMenu) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpenMenu(null)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [openMenu])

  const isActive = (href: string) =>
    href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`)

  // A dropdown is active when any of its pages is (e.g. /blog lights up "Verein").
  const isLinkActive = (link: NavLink) =>
    link.children ? link.children.some((child) => isActive(child.href)) : isActive(link.href)

  return (
    <motion.header
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: [0.0, 0.0, 0.2, 1.0] }}
      className={cn(
        'fixed top-0 left-0 right-0 z-50 bg-black transition-shadow duration-300',
        scrolled && 'shadow-lg'
      )}
    >
      <div className="container-base">
        <div className="flex items-center justify-between py-2">

          {/* Logo */}
          <Link
            href="/"
            className="flex items-center min-h-[44px] py-1 focus-visible:outline-2 focus-visible:outline-rosa-600"
            aria-label="Rosa Brockenhaus — Startseite"
          >
            <WordmarkLogo onDark />
          </Link>

          {/* Desktop nav */}
          <nav className="hidden lg:flex items-center gap-1" aria-label="Hauptnavigation">
            {navLinks.map((link) =>
              link.children ? (
                <div
                  key={link.href}
                  className="relative"
                  onMouseEnter={() => setOpenMenu(link.href)}
                  onMouseLeave={() => setOpenMenu(null)}
                  onBlur={(e) => {
                    if (!e.currentTarget.contains(e.relatedTarget)) setOpenMenu(null)
                  }}
                >
                  <button
                    type="button"
                    aria-haspopup="true"
                    aria-expanded={openMenu === link.href}
                    onClick={() => setOpenMenu(openMenu === link.href ? null : link.href)}
                    className={cn(
                      'flex items-center gap-1 px-3 py-2 rounded-lg text-sm font-medium transition-colors min-h-[44px]',
                      isLinkActive(link)
                        ? 'text-white bg-white/15'
                        : 'text-gray-200 hover:text-white hover:bg-white/10'
                    )}
                  >
                    {link.label}
                    <ChevronDown
                      size={14}
                      className={cn('transition-transform duration-200', openMenu === link.href && 'rotate-180')}
                    />
                  </button>
                  <AnimatePresence>
                    {openMenu === link.href && (
                      <motion.div
                        initial={{ opacity: 0, y: 6, scale: 0.97 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 6, scale: 0.97 }}
                        transition={{ duration: 0.14, ease: [0.0, 0.0, 0.2, 1.0] }}
                        className="absolute top-full left-0 mt-1 w-52 bg-white border border-rosa-100 rounded-xl shadow-xl overflow-hidden"
                      >
                        {link.children.map((child) => (
                          <Link
                            key={child.href}
                            href={child.href}
                            onClick={() => setOpenMenu(null)}
                            aria-current={pathname === child.href ? 'page' : undefined}
                            className={cn(
                              'block px-4 py-2.5 text-sm hover:bg-rosa-50 hover:text-rosa-700 transition-colors min-h-[44px] flex items-center',
                              pathname === child.href ? 'text-rosa-700 bg-rosa-50/60 font-medium' : 'text-gray-700'
                            )}
                          >
                            {child.label}
                          </Link>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ) : (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    'relative px-3 py-2 rounded-lg text-sm font-medium transition-colors min-h-[44px] flex items-center',
                    isActive(link.href)
                      ? 'text-white'
                      : 'text-gray-200 hover:text-white hover:bg-white/10'
                  )}
                >
                  {link.label}
                  {isActive(link.href) && (
                    <motion.span
                      layoutId="nav-pill"
                      className="absolute inset-0 bg-white/15 rounded-lg -z-10"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    />
                  )}
                </Link>
              )
            )}
          </nav>

          {/* Right side: CTA + contact + mobile */}
          <div className="flex items-center gap-2">
            <Link
              href="/kontakt"
              className="hidden sm:inline-flex items-center text-sm text-gray-200 hover:text-white font-medium px-3 py-2 transition-colors min-h-[44px]"
            >
              Kontakt
            </Link>
            <Link
              href="/services#anfrage"
              className="hidden sm:inline-flex items-center bg-rosa-600 hover:bg-rosa-800 text-white rounded-full px-5 py-2.5 text-sm font-medium transition-all duration-200 hover:shadow-md min-h-[44px]"
            >
              Offerte anfragen
            </Link>

            {/* Mobile menu */}
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger className="lg:hidden p-2.5 rounded-lg text-white hover:bg-white/10 transition-colors bg-transparent border-0 cursor-pointer min-h-[44px] min-w-[44px] flex items-center justify-center">
                <Menu size={20} />
                <span className="sr-only">Menü öffnen</span>
              </SheetTrigger>
              <SheetContent side="right" className="w-[300px]">
                <SheetHeader>
                  <SheetTitle className="text-left">
                    <WordmarkLogo />
                  </SheetTitle>
                </SheetHeader>
                <nav className="mt-8 flex flex-col gap-1">
                  {navLinks.map((link) =>
                    link.children ? (
                      <div key={link.href}>
                        <p className="px-3 pt-4 pb-1 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                          {link.label}
                        </p>
                        {link.children.map((child) => (
                          <Link
                            key={child.href}
                            href={child.href}
                            onClick={() => setMobileOpen(false)}
                            aria-current={pathname === child.href ? 'page' : undefined}
                            className={cn(
                              'block px-5 py-2.5 text-sm hover:text-rosa-600 hover:bg-rosa-50 rounded-lg transition-colors min-h-[44px] flex items-center',
                              pathname === child.href ? 'text-rosa-600 bg-rosa-50 font-medium' : 'text-gray-600'
                            )}
                          >
                            {child.label}
                          </Link>
                        ))}
                      </div>
                    ) : (
                      <Link
                        key={link.href}
                        href={link.href}
                        onClick={() => setMobileOpen(false)}
                        className={cn(
                          'px-3 py-3 text-sm rounded-lg transition-colors min-h-[48px] flex items-center',
                          isActive(link.href)
                            ? 'text-rosa-600 bg-rosa-50 font-medium'
                            : 'text-gray-700 hover:text-rosa-600 hover:bg-rosa-50'
                        )}
                      >
                        {link.label}
                      </Link>
                    )
                  )}
                  <div className="mt-6 flex flex-col gap-2 px-3">
                    <Link
                      href="/kontakt"
                      onClick={() => setMobileOpen(false)}
                      className="w-full flex items-center justify-center text-rosa-700 border-2 border-rosa-200 hover:bg-rosa-50 rounded-full py-3 text-sm font-medium transition-colors min-h-[48px]"
                    >
                      Kontakt
                    </Link>
                    <Link
                      href="/services#anfrage"
                      onClick={() => setMobileOpen(false)}
                      className="w-full flex items-center justify-center bg-rosa-600 hover:bg-rosa-800 text-white rounded-full py-3 text-sm font-medium transition-colors min-h-[48px]"
                    >
                      Offerte anfragen
                    </Link>
                  </div>
                </nav>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </motion.header>
  )
}
