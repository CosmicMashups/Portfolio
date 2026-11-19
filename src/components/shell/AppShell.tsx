import { useMemo, useState, type CSSProperties } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useScroll, useMotionValueEvent, AnimatePresence, motion } from 'framer-motion'
import { FileText, Menu, Moon, Sun, X } from 'lucide-react'
import { NAV_SECTIONS } from '@/config/navigation'
import { RESUME_PDF_URL } from '@/config/resume'
import { useActiveSection } from '@/hooks/useActiveSection'
import { cn } from '@/components/ui/cn'
import { SkipLink } from '@/components/ui/SkipLink'
import { BrandLoader } from '@/components/ui/BrandLoader'
import { ToggleTechnical } from '@/components/ui/ToggleTechnical'
import { ScrollProgressBar } from '@/components/ui/ScrollProgressBar'
import { PageTransition } from '@/components/ui/PageTransition'
import { useContactDialog } from '@/components/ui/ContactDialog'
import { SiteFooter } from '@/components/shell/SiteFooter'
import { useTheme } from '@/app/providers/ThemeProvider'
import logoMark from '@/assets/cosmicmashups.jpg'
import { smoothScrollTo } from '@/lib/motion/gsapScroll'

function scrollToId(id: string) {
  smoothScrollTo(id, { updateHash: true })
}

/**
 * Top nav and the floating section-map dots are chrome that sits over the hero's
 * fixed dark photo backdrop on every route — pinned to dark-mode's background/text/
 * border palette (matching `:root[data-theme='dark']` in design-system.css)
 * regardless of the site's own light/dark toggle, rather than following it like page
 * content does. The accent color is deliberately NOT pinned here — it falls through
 * to whatever `--color-accent-primary`/`-dim` the live theme already defines, so this
 * chrome's accent always matches the one other UI on the current page is using
 * (e.g. the darker light-mode accent), instead of looking like a leftover from an
 * earlier, brighter accent value.
 */
const PINNED_DARK_CHROME_VARS = {
  '--color-bg-base': '#0a0a0a',
  '--color-bg-surface': '#121212',
  '--color-bg-elevated': '#1a1a1a',
  '--color-bg-glass': 'rgba(245, 245, 240, 0.04)',
  '--color-bg-glass-hover': 'rgba(245, 245, 240, 0.07)',
  '--color-text-primary': '#f5f5f0',
  '--color-text-secondary': '#f5f5f0',
  '--color-text-muted': '#9a9a94',
  '--color-text-inverse': '#0a0a0a',
  '--color-border-subtle': 'rgba(245, 245, 240, 0.08)',
  '--color-border-default': '#f5f5f0',
  '--color-border-strong': 'rgba(245, 245, 240, 0.24)',
} as CSSProperties

function ThemeToggle() {
  const { theme, toggleTheme } = useTheme()
  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
      className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--color-border-default)] text-[var(--color-text-secondary)] transition-colors hover:border-[var(--color-accent-primary)] hover:text-[var(--color-accent-primary)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent-primary)]"
    >
      {theme === 'light' ? <Moon className="h-4 w-4" aria-hidden /> : <Sun className="h-4 w-4" aria-hidden />}
    </button>
  )
}

export function AppShell() {
  const location = useLocation()
  const navigate = useNavigate()
  const { open, toggle: toggleContactDialog } = useContactDialog()
  const activeSection = useActiveSection()
  const isHome = location.pathname === '/'
  const dots = useMemo(() => NAV_SECTIONS, [])
  const [navSolid, setNavSolid] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const { scrollY } = useScroll()

  useMotionValueEvent(scrollY, 'change', (value) => {
    const next = value > 60
    setNavSolid((prev) => (prev === next ? prev : next))
  })

  const projectsNavActive =
    (location.pathname === '/' && location.hash === '#projects') || location.pathname.startsWith('/projects/')

  const navItemClass = (active: boolean) =>
    cn(
      'relative px-1 py-1.5 font-[var(--font-mono)] text-[11px] font-medium uppercase tracking-[0.14em] transition-colors duration-150',
      'after:absolute after:inset-x-0 after:-bottom-1 after:h-px after:scale-x-0 after:bg-[var(--color-accent-primary)] after:transition-transform after:duration-200',
      'text-[var(--color-text-secondary)]/75 hover:text-[var(--color-text-primary)] hover:after:scale-x-100',
      'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent-primary)]',
      active && 'text-[var(--color-accent-primary)] after:scale-x-100',
    )

  return (
    <div className="relative min-h-svh overflow-x-clip bg-[var(--color-bg-base)]">
      <BrandLoader />
      <SkipLink />
      <ToggleTechnical />
      <ScrollProgressBar />
      <header
        className={cn('fixed inset-x-0 top-0 z-[var(--z-nav)] border-b transition-colors duration-200')}
        style={{
          ...PINNED_DARK_CHROME_VARS,
          background: navSolid
            ? 'var(--color-bg-surface)'
            : 'color-mix(in oklab, var(--color-bg-surface) 88%, transparent)',
          backdropFilter: 'blur(10px)',
          borderColor: navSolid ? 'var(--color-border-default)' : 'transparent',
        }}
      >
        <div className="relative mx-auto flex h-[var(--shell-header-height)] max-w-[var(--shell-content-max-width)] items-center gap-3 px-[var(--shell-gutter-sm)] sm:gap-5 sm:px-[var(--shell-gutter-md)] lg:px-[var(--shell-gutter-lg)]">
          <NavLink to="/" end className="group flex shrink-0 items-center gap-2.5 rounded-md py-1.5">
            <img src={logoMark} alt="" className="h-7 w-7 shrink-0 rounded-full object-cover grayscale" />
            <span className="font-[var(--font-display)] text-xl uppercase leading-none tracking-[-0.01em] text-[var(--color-text-primary)] transition-colors group-hover:text-[var(--color-accent-primary)]">
              Yuri Brown
            </span>
          </NavLink>

          <nav
            className="hidden min-w-0 flex-1 justify-center overflow-x-auto sm:flex [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            aria-label="Primary"
          >
            <div className="inline-flex items-center gap-6">
              <NavLink to="/" end className={({ isActive }) => navItemClass(isActive)}>
                Home
              </NavLink>
              <a
                href="/#projects"
                className={navItemClass(projectsNavActive)}
                onClick={(e) => {
                  e.preventDefault()
                  if (location.pathname === '/') {
                    scrollToId('projects')
                  } else {
                    void navigate({ pathname: '/', hash: 'projects' })
                  }
                }}
              >
                Projects
              </a>
              <NavLink to="/thoughts" className={({ isActive }) => navItemClass(isActive)}>
                Thoughts
              </NavLink>
              <button
                type="button"
                onClick={() => toggleContactDialog()}
                className={navItemClass(open)}
                aria-haspopup="dialog"
                aria-expanded={open}
                aria-controls="contact-dialog-content"
              >
                Contact
              </button>
            </div>
          </nav>

          <div className="ml-auto flex shrink-0 items-center gap-2 sm:ml-0 sm:gap-3">
            <a
              href={RESUME_PDF_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden shrink-0 items-center gap-1.5 rounded-full border border-[var(--color-accent-primary)] bg-[var(--color-accent-primary)] px-3.5 py-1.5 font-[var(--font-mono)] text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--color-text-inverse)] transition-all hover:scale-[1.03] hover:brightness-110 sm:inline-flex sm:gap-2 sm:px-4 sm:py-2"
              download="Brown_Resume.pdf"
            >
              <FileText className="h-3.5 w-3.5 shrink-0" aria-hidden />
              <span>Resume</span>
            </a>
            <ThemeToggle />
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-nav-panel"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--color-border-default)] text-[var(--color-text-secondary)] transition-colors hover:border-[var(--color-accent-primary)] hover:text-[var(--color-accent-primary)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent-primary)] sm:hidden"
            >
              {mobileMenuOpen ? <X className="h-4 w-4" aria-hidden /> : <Menu className="h-4 w-4" aria-hidden />}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {mobileMenuOpen ? (
            <motion.div
              id="mobile-nav-panel"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.18, ease: 'easeOut' }}
              className="overflow-hidden border-t border-[var(--color-border-default)] sm:hidden"
              style={{ background: 'var(--color-bg-surface)' }}
            >
              <nav className="flex flex-col gap-1 px-[var(--shell-gutter-sm)] py-3" aria-label="Primary mobile">
                <NavLink
                  to="/"
                  end
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) => cn(navItemClass(isActive), 'w-full text-left')}
                >
                  Home
                </NavLink>
                <a
                  href="/#projects"
                  className={cn(navItemClass(projectsNavActive), 'w-full text-left')}
                  onClick={(e) => {
                    e.preventDefault()
                    setMobileMenuOpen(false)
                    if (location.pathname === '/') {
                      scrollToId('projects')
                    } else {
                      void navigate({ pathname: '/', hash: 'projects' })
                    }
                  }}
                >
                  Projects
                </a>
                <NavLink
                  to="/thoughts"
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) => cn(navItemClass(isActive), 'w-full text-left')}
                >
                  Thoughts
                </NavLink>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false)
                    toggleContactDialog()
                  }}
                  className={cn(navItemClass(open), 'w-full text-left')}
                  aria-haspopup="dialog"
                  aria-controls="contact-dialog-content"
                >
                  Contact
                </button>
                <a
                  href={RESUME_PDF_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setMobileMenuOpen(false)}
                  className="mt-1 inline-flex items-center justify-center gap-1.5 rounded-full border border-[var(--color-accent-primary)] bg-[var(--color-accent-primary)] px-3 py-2 font-[var(--font-mono)] text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--color-text-inverse)]"
                  download="Brown_Resume.pdf"
                >
                  <FileText className="h-3.5 w-3.5 shrink-0" aria-hidden />
                  <span>Resume</span>
                </a>
              </nav>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </header>
      <div className="relative z-[var(--z-content)] mx-auto max-w-[var(--shell-content-max-width)] px-[var(--shell-gutter-sm)] pb-16 pt-[calc(var(--shell-header-height)+2.5rem)] sm:px-[var(--shell-gutter-md)] sm:pb-20 sm:pt-[calc(var(--shell-header-height)+3rem)] lg:px-[var(--shell-gutter-lg)]">
        <div>
          <PageTransition>
            <Outlet />
          </PageTransition>
        </div>
      </div>
      <SiteFooter />
      {isHome ? (
        <nav
          // Unlike the header bar above, these dots sit over ordinary page background
          // (not the hero's fixed dark photo backdrop), so they follow the live
          // light/dark theme like normal page chrome instead of PINNED_DARK_CHROME_VARS.
          className="pointer-events-auto fixed bottom-10 right-6 top-1/2 z-[var(--z-floating)] hidden -translate-y-1/2 flex-col gap-3 xl:flex"
          aria-label="Section map"
        >
          {dots.map((s) => {
            const isActive = activeSection === s.id
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => scrollToId(s.id)}
                title={s.label}
                aria-label={`Jump to section ${s.short}: ${s.label}`}
                className={cn(
                  'group relative flex h-8 w-8 items-center justify-center rounded-full border text-[10px] transition-all duration-300 outline-none',
                  isActive
                    ? 'border-[var(--color-accent-primary)] bg-[var(--color-accent-primary-dim)] text-[var(--color-accent-primary)] scale-110'
                    : 'border-[var(--color-border-default)] bg-[var(--color-bg-surface)] text-[var(--color-text-muted)] hover:border-[var(--color-accent-primary)] hover:text-[var(--color-accent-primary)] hover:scale-105',
                )}
                style={
                  isActive
                    ? { boxShadow: '0 0 12px color-mix(in oklab, var(--color-accent-primary) 40%, transparent)' }
                    : undefined
                }
              >
                <span className="sr-only">{s.label}</span>
                <span aria-hidden className="font-[var(--font-mono)]">{s.short}</span>
                <span className="pointer-events-none absolute right-10 whitespace-nowrap rounded-md border border-white/10 bg-[#121212] px-2.5 py-1 text-[11px] font-medium tracking-wide text-[#f5f5f0] opacity-0 shadow-lg transition-opacity duration-200 group-hover:opacity-100">
                  {s.label}
                </span>
              </button>
            )
          })}
        </nav>
      ) : null}
    </div>
  )
}
