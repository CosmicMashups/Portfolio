import { useRef, useState } from 'react'
import { useGSAP } from '@gsap/react'
import { usePrefersReducedMotion } from '@/app/providers/usePrefersReducedMotion'
import { gsap } from '@/lib/motion/gsapScroll'
import { TopographicTexture } from '@/components/hero/TopographicTexture'

// Auto-discovers whatever images get dropped into src/assets/casual/ — no code
// change needed when photos are added. Renders the quote alone if the folder
// is still empty.
const CASUAL_MODULES = import.meta.glob<{ default: string }>(
  '/src/assets/casual/*.{jpg,jpeg,png,webp}',
  { eager: true },
)
const CASUAL_IMAGES = Object.keys(CASUAL_MODULES)
  .sort()
  .map((key) => CASUAL_MODULES[key].default)

/**
 * Manifesto — full-screen quote chapter inserted right after Origin. The
 * quote itself stays a fixed size; only the image panel scrubs continuously
 * with scroll (small, upper-right -> large, centered -> small again), its
 * source photo swapping at scroll-progress steps, matching landonorris.com's
 * "CHALLENGING THE LIMITS..." section.
 */
export function ManifestoSection() {
  const reduce = usePrefersReducedMotion()
  const [frame, setFrame] = useState(0)
  const sectionRef = useRef<HTMLDivElement>(null)
  const insetRef = useRef<HTMLDivElement>(null)

  useGSAP(() => {
    if (reduce || !sectionRef.current || !insetRef.current) return
    const steps = CASUAL_IMAGES.length

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          // Starts as soon as the chapter begins entering the viewport (not
          // only once it's fully in view / pinned) — end stays tied to the
          // chapter's natural exit.
          start: 'top bottom',
          end: 'bottom bottom',
          scrub: 0.2,
          onUpdate: (self) => {
            if (steps > 1) setFrame(Math.min(steps - 1, Math.floor(self.progress * steps)))
          },
        },
      })

      const mm = gsap.matchMedia()
      // Desktop / tablet: diagonal path through the centre of the quote.
      mm.add('(min-width: 640px)', () => {
        tl.fromTo(
          insetRef.current,
          { x: '28vw', y: '-26vh', scale: 0.55, autoAlpha: 0.9 },
          { x: '-4vw', y: '2vh', scale: 1.2, autoAlpha: 1, duration: 0.5, ease: 'none' },
          0,
        ).to(insetRef.current, { x: 0, y: '44vh', scale: 0.22, autoAlpha: 1, duration: 0.5, ease: 'none' }, 0.5)
      })
      // Phone: the quote fills the screen, so the photo stays in the clear band above
      // it, then drifts up and fades out. It never crosses the text.
      mm.add('(max-width: 639px)', () => {
        tl.fromTo(
          insetRef.current,
          { x: '22vw', y: '-33vh', scale: 0.5, autoAlpha: 0.9 },
          { x: 0, y: '-34vh', scale: 0.8, autoAlpha: 1, duration: 0.5, ease: 'none' },
          0,
        ).to(insetRef.current, { x: '-18vw', y: '-40vh', scale: 0.5, autoAlpha: 0, duration: 0.5, ease: 'none' }, 0.5)
      })
    }, sectionRef)

    return () => ctx.revert()
  }, [reduce])

  return (
    <div ref={sectionRef} id="manifesto" className="relative min-h-[150vh] w-full bg-[var(--color-bg-base)]">
      {/* pt-[header-height] so centering is computed over the space actually visible
          below the fixed nav bar, not the full sticky viewport it overlaps — otherwise
          the quote reads as vertically high instead of centered. */}
      <div className="sticky top-0 flex h-svh w-full items-center justify-center overflow-hidden px-[var(--shell-gutter-sm)] pt-[var(--shell-header-height)] sm:px-[var(--shell-gutter-md)] lg:px-[var(--shell-gutter-lg)]">
        <TopographicTexture />

        <h2 className="relative z-0 max-w-6xl text-center font-[var(--font-display)] text-[clamp(2.25rem,9vw,7.5rem)] uppercase leading-[0.95] tracking-[-0.01em] text-[var(--color-text-primary)]">
          <span className="text-[var(--color-accent-primary)]">Challenging the limits</span>, shipping systems that hold up under real
          use, bringing <span className="text-[var(--color-accent-primary)]">the rigor</span> to every release.
        </h2>

        {CASUAL_IMAGES.length > 0 && (
          // Centering wrapper: the GSAP timeline below animates the inset panel via a
          // transform, so the panel itself must have no absolute top/left of its own —
          // otherwise its "static" position (where the transform offsets are measured
          // from) is undefined/left-anchored instead of true center, throwing off every
          // waypoint in the diagonal path, including the "centered" one.
          <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
            <div
              ref={insetRef}
              className="aspect-[3/4] h-[26vh] overflow-hidden rounded-md border border-white/15 shadow-2xl sm:h-[34vh]"
            >
              {CASUAL_IMAGES.map((src, i) => (
                <img
                  key={src}
                  src={src}
                  alt=""
                  aria-hidden="true"
                  className="absolute inset-0 h-full w-full object-cover"
                  style={{ opacity: i === frame ? 1 : 0 }}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
