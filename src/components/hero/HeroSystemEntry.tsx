import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { useRef, useState, type MouseEvent as ReactMouseEvent } from 'react'
import { ArrowUpRight, FileText, ChevronDown } from 'lucide-react'
import { useGSAP } from '@gsap/react'
import { fadeInUp, motionEase } from '@/lib/motion/presets'
import { usePrefersReducedMotion } from '@/app/providers/usePrefersReducedMotion'
import { PROJECTS } from '@/config/projects.registry'
import { RESUME_PDF_URL } from '@/config/resume'
import { smoothScrollTo } from '@/lib/motion/gsapScroll'
import { gsap } from '@/lib/motion/gsapScroll'
import { TopographicTexture } from '@/components/hero/TopographicTexture'
import { FluidReveal } from '@/components/hero/FluidReveal'

import mainPortraitUrl from '@/assets/main.png'
import mainAltPortraitUrl from '@/assets/main_alt.png'

const HERO_NAME = 'Yuri Brown'
const REVEAL_RADIUS_PX = 170

// A cluster of overlapping circles (one per "petal" plus a center blob), each offset from
// the cursor and sized unevenly, unioned together by CSS mask layering. This reads as one
// organic, wavy/splash-shaped patch following the cursor instead of a perfect circle —
// built from plain radial-gradient masks so it renders consistently across browsers
// (an SVG turbulence-filtered mask was tried first and proved too unreliable cross-engine).
const SPLASH_PETALS: Array<{ angleDeg: number; ringFactor: number; radiusFactor: number }> = [
  { angleDeg: 12, ringFactor: 0.6, radiusFactor: 0.58 },
  { angleDeg: 70, ringFactor: 0.64, radiusFactor: 0.52 },
  { angleDeg: 132, ringFactor: 0.58, radiusFactor: 0.6 },
  { angleDeg: 189, ringFactor: 0.66, radiusFactor: 0.5 },
  { angleDeg: 241, ringFactor: 0.6, radiusFactor: 0.56 },
  { angleDeg: 300, ringFactor: 0.63, radiusFactor: 0.54 },
]

const SPLASH_MASK_IMAGE = [
  `radial-gradient(${REVEAL_RADIUS_PX * 0.8}px circle at var(--mx, 50%) var(--my, 50%), black 97%, transparent 100%)`,
  ...SPLASH_PETALS.map(({ angleDeg, ringFactor, radiusFactor }) => {
    const rad = (angleDeg * Math.PI) / 180
    const dx = Math.cos(rad) * REVEAL_RADIUS_PX * ringFactor
    const dy = Math.sin(rad) * REVEAL_RADIUS_PX * ringFactor
    const r = REVEAL_RADIUS_PX * radiusFactor
    return `radial-gradient(${r}px circle at calc(var(--mx, 50%) + ${dx.toFixed(1)}px) calc(var(--my, 50%) + ${dy.toFixed(1)}px), black 97%, transparent 100%)`
  }),
].join(', ')

/**
 * Origin — full-bleed portrait hero. The name renders as a massive wordmark
 * overlapping the bottom third of the photo (landonorris.com's actual
 * composition), not a small side-by-side badge. Hovering the portrait reveals
 * the serious (main_alt) photo only in an organic, wavy/splash-shaped patch
 * following the cursor (not a plain circle, not a full-image crossfade).
 */
export function HeroSystemEntry() {
  const reduce = usePrefersReducedMotion()
  const [revealing, setRevealing] = useState(false)
  const [fluidStatus, setFluidStatus] = useState<'pending' | 'ready' | 'failed'>('pending')
  const frameRef = useRef<HTMLDivElement>(null)
  const altImgRef = useRef<HTMLImageElement>(null)
  const nameRef = useRef<HTMLHeadingElement>(null)

  const handlePointerMove = (e: ReactMouseEvent<HTMLDivElement>) => {
    const frame = frameRef.current
    const altImg = altImgRef.current
    if (!frame || !altImg) return
    const rect = frame.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    altImg.style.setProperty('--mx', `${x}px`)
    altImg.style.setProperty('--my', `${y}px`)
  }

  const handleExplore = () => {
    smoothScrollTo('projects', { updateHash: true })
  }

  const handleScrollToMap = () => {
    smoothScrollTo('manifesto', { updateHash: true })
  }

  useGSAP(() => {
    if (reduce || !frameRef.current || !nameRef.current) return
    const ctx = gsap.context(() => {
      gsap.fromTo(
        frameRef.current,
        { scale: 1 },
        {
          scale: 1.08,
          ease: 'none',
          scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true },
        },
      )
      gsap.fromTo(
        nameRef.current,
        { y: 0 },
        {
          y: -40,
          ease: 'none',
          scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true },
        },
      )
    })
    return () => ctx.revert()
  }, [reduce])

  return (
    <header id="hero" className="relative flex min-h-[calc(100svh-var(--shell-header-height)-2.5rem)] w-full flex-col overflow-hidden bg-[var(--color-bg-base)] sm:min-h-[calc(100svh-var(--shell-header-height)-3rem)] lg:min-h-svh">
      {/* Ambient amber glow — a single full-bleed radial gradient (no blur filter, nothing
          for the header's overflow-hidden to clip into a hard edge) that fades to fully
          transparent well before every edge of the viewport. */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 70% 60% at 62% 40%, color-mix(in oklab, var(--color-accent-primary) 18%, transparent), transparent 70%)',
        }}
      />

      {/* Left-edge blend into the near-black background so the text column reads cleanly.
          This spans the FULL header width (not just the panel) so the fade is continuous
          across the panel's left edge instead of two separately-clipped gradients meeting
          there and reading as a hard seam. */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[var(--color-bg-base)] via-[var(--color-bg-base)]/40 to-transparent sm:from-20% sm:via-45% sm:to-75%" />

      {/* Portrait panel, right-anchored at full height so the near-square source photo
          isn't forced to cover the full (much wider) viewport width — that was cropping
          it down to an over-zoomed close-up of just the face. Hovering reveals the serious
          (main_alt) photo only in an organic, wavy/splash-shaped patch that follows the
          cursor — not a plain circle, not a full-image crossfade. */}
      <div
        ref={frameRef}
        className="absolute inset-y-0 right-0 w-full sm:w-[72%] md:w-[60%] portrait:w-full lg:w-[52%] lg:portrait:w-[60%]"
        onMouseEnter={() => setRevealing(true)}
        onMouseLeave={() => setRevealing(false)}
        onMouseMove={handlePointerMove}
        style={{
          // Fades the bottom edge and bottom corners to transparent instead of the photo
          // ending in a hard rectangular cut where it meets the next chapter's background.
          maskImage:
            'linear-gradient(to top, transparent, black 14%), radial-gradient(ellipse 45% 40% at 0% 100%, transparent 55%, black 100%), radial-gradient(ellipse 45% 40% at 100% 100%, transparent 55%, black 100%)',
          maskComposite: 'intersect',
          WebkitMaskImage:
            'linear-gradient(to top, transparent, black 14%), radial-gradient(ellipse 45% 40% at 0% 100%, transparent 55%, black 100%), radial-gradient(ellipse 45% 40% at 100% 100%, transparent 55%, black 100%)',
          WebkitMaskComposite: 'source-in, source-in',
        }}
      >
        <img
          src={mainPortraitUrl}
          alt="Yuri Brown"
          className="absolute inset-0 h-full w-full object-cover object-top"
        />
        {/* Primary reveal: a pointer-driven fluid sim that carries the serious photo in as a
            swirling, folding liquid edge. */}
        {!reduce && <FluidReveal src={mainAltPortraitUrl} onStatus={setFluidStatus} />}
        {/* Fallback (reduced motion, or WebGL2 / float render targets unavailable): the
            static circle-cluster splash mask following the cursor. */}
        {(reduce || fluidStatus === 'failed') && (
          <img
            ref={altImgRef}
            src={mainAltPortraitUrl}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 h-full w-full object-cover object-top transition-opacity duration-100"
            style={{
              opacity: revealing ? 1 : 0,
              maskImage: SPLASH_MASK_IMAGE,
              WebkitMaskImage: SPLASH_MASK_IMAGE,
            }}
          />
        )}
        {/* Subtle bottom-only darken so the wordmark overlapping the lower third stays
            legible, without washing the whole photo in a translucent tint. */}
        <div className="absolute inset-0 bg-gradient-to-t from-[var(--color-bg-base)]/95 via-[var(--color-bg-base)]/55 via-50% to-transparent sm:from-[var(--color-bg-base)]/70 sm:via-transparent sm:via-40%" />
      </div>
      <div className="absolute inset-0 -z-10 bg-[var(--color-bg-base)]" />

      <TopographicTexture />

      {/* Top status strip */}
      <motion.div
        initial={reduce ? false : { opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: motionEase }}
        className="relative z-10 flex items-center justify-between px-[var(--shell-gutter-sm)] pt-24 sm:px-[var(--shell-gutter-md)] sm:pt-28 lg:px-[var(--shell-gutter-lg)] lg:pt-32 [@media(max-height:900px)]:pt-[4.5rem]!"
      >
        <span className="font-[var(--font-mono)] text-[11px] uppercase tracking-[0.22em] text-[var(--color-accent-primary)]">
          01 // Origin
        </span>
        <div className="hidden items-center gap-2 font-[var(--font-mono)] text-[11px] uppercase tracking-[0.18em] text-[var(--color-text-primary)]/60 md:flex">
          <span>Manila</span>
          <span className="text-white/25">·</span>
          <span>UTC+8</span>
          <span className="text-white/25">·</span>
          <span className="text-[var(--color-accent-primary)]">Available for High-Impact Roles</span>
        </div>
      </motion.div>

      {/* Wordmark overlapping the bottom third of the photo. pointer-events-none here (with
          pointer-events-auto on each interactive child below) so this full-width flex item
          doesn't sit over — and block hover on — the portrait's lower portion. */}
      <div className="relative z-10 mt-auto flex flex-col gap-4 px-[var(--shell-gutter-sm)] pb-10 [@media(max-height:900px)]:gap-3 [@media(max-height:900px)]:pb-5! pointer-events-none sm:px-[var(--shell-gutter-md)] lg:px-[var(--shell-gutter-lg)] lg:pb-14">
        <motion.h1
          ref={nameRef}
          initial={reduce ? false : 'hidden'}
          animate="show"
          variants={fadeInUp}
          className="font-[var(--font-display)] text-[18vw] uppercase leading-[0.82] tracking-[-0.01em] text-[var(--color-text-primary)] sm:text-[13vw] md:text-[10vw] lg:text-[8rem]"
        >
          {HERO_NAME}
        </motion.h1>

        <motion.p
          initial={reduce ? false : 'hidden'}
          animate="show"
          variants={fadeInUp}
          className="max-w-xl text-sm font-medium uppercase tracking-[0.1em] text-[var(--color-text-primary)]/80 sm:text-base"
        >
          Software / ML engineer
        </motion.p>

        <motion.p
          initial={reduce ? false : 'hidden'}
          animate="show"
          variants={fadeInUp}
          className="max-w-xl text-base font-light leading-relaxed text-[var(--color-text-primary)]/85 sm:text-lg"
        >
          I architect and ship machine learning systems, full-stack platforms, and offline-first mobile applications
          for real-world constraints.
        </motion.p>

        <motion.div
          initial={reduce ? false : 'hidden'}
          animate="show"
          variants={fadeInUp}
          className="flex flex-wrap items-center gap-3 pt-1 font-[var(--font-mono)] text-xs text-[var(--color-text-primary)]/70"
        >
          <span className="inline-flex items-center gap-1.5">
            <strong className="text-sm font-semibold text-[var(--color-accent-primary)]">{PROJECTS.length}</strong> Shipped Systems
          </span>
          <span className="text-white/20" aria-hidden>·</span>
          <span className="inline-flex items-center gap-1.5">
            <strong className="text-sm font-semibold text-[var(--color-accent-primary)]">1</strong> Published Thesis
          </span>
        </motion.div>

        <motion.div
          initial={reduce ? false : 'hidden'}
          animate="show"
          variants={fadeInUp}
          className="pointer-events-auto flex flex-wrap items-center gap-4 pt-2"
        >
          <button
            type="button"
            onClick={handleExplore}
            className="group inline-flex items-center gap-2 rounded-full border border-[var(--color-accent-primary)] bg-[var(--color-accent-primary)] px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--color-text-inverse)] shadow-[0_2px_16px_rgba(255,107,26,0.3)] transition-all hover:scale-[1.02] hover:brightness-110 active:scale-[0.98]"
          >
            <span>Explore the Work</span>
            <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden />
          </button>

          <a
            href={RESUME_PDF_URL}
            target="_blank"
            rel="noopener noreferrer"
            download="Brown_Resume.pdf"
            className="group inline-flex items-center gap-2 rounded-full border border-white/25 bg-black/30 px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--color-text-primary)] backdrop-blur-md transition-all hover:border-[var(--color-accent-primary)] hover:text-[var(--color-accent-primary)] active:scale-[0.98]"
          >
            <FileText className="h-4 w-4 text-[var(--color-accent-primary)] transition-transform group-hover:scale-110" aria-hidden />
            <span>Résumé / CV</span>
          </a>

          <Link
            to="/thoughts"
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[var(--color-text-primary)]/75 underline-offset-4 hover:text-[var(--color-text-primary)] hover:underline"
          >
            <span>Engineering notes</span>
            <span aria-hidden>→</span>
          </Link>
        </motion.div>

        <motion.button
          type="button"
          onClick={handleScrollToMap}
          initial={reduce ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4, duration: 0.8 }}
          className="group pointer-events-auto mt-4 flex items-center gap-2.5 self-start [@media(max-height:900px)]:hidden font-[var(--font-mono)] text-[11px] uppercase tracking-[0.2em] text-[var(--color-text-primary)]/60 transition-colors hover:text-[var(--color-accent-primary)]"
        >
          <span className="flex h-6 w-6 items-center justify-center rounded-full border border-white/25 transition-all group-hover:border-[var(--color-accent-primary)] group-hover:bg-[var(--color-accent-primary-dim)]">
            <ChevronDown className="h-3.5 w-3.5 transition-transform group-hover:translate-y-0.5" aria-hidden />
          </span>
          <span>Next: Manifesto</span>
        </motion.button>
      </div>
    </header>
  )
}
