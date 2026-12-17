import { createContext, useContext, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { useGSAP } from '@gsap/react'
import { Maximize2 } from 'lucide-react'
import type { ProjectId } from '@/config/project.types'
import type { TrackShot } from '@/config/projectTrack'
import { projectById } from '@/config/projects.registry'
import { projectLogoSrc } from '@/config/projectLogos'
import { CS_ACCENT, csAll } from '@/config/caseShots'
import { usePerformanceTier } from '@/app/providers/PerformanceTierProvider'
import { gsap, ScrollTrigger } from '@/lib/motion/gsapScroll'
import { ShotViewerProvider } from '@/components/projects/track/ShotViewer'
import { useShotViewer } from '@/components/projects/track/shotViewerContext'
import './caseShots.css'

interface CsCtx {
  project: ProjectId
  all: TrackShot[]
  title: string
  logo?: string
}

const Ctx = createContext<CsCtx | null>(null)

function useCs(): CsCtx {
  const c = useContext(Ctx)
  if (!c) throw new Error('Case study frames must sit inside a CsStage or CsStrip')
  return c
}

function Provider({ project, children }: { project: ProjectId; children: ReactNode }) {
  const value = useMemo<CsCtx>(
    () => ({
      project,
      all: csAll(project),
      title: projectById(project)?.title ?? project,
      logo: projectLogoSrc(project),
    }),
    [project],
  )
  return (
    <ShotViewerProvider>
      <Ctx.Provider value={value}>{children}</Ctx.Provider>
    </ShotViewerProvider>
  )
}

/** Thin device frame at the screenshot's own ratio; opens the shared viewer. Never crops. */
function Frame({ shot }: { shot: TrackShot }) {
  const { all, title, logo } = useCs()
  const open = useShotViewer()
  return (
    <figure className={`cs-f cs-f--${shot.kind}`}>
      <figcaption className="cs-cap">{shot.caption}</figcaption>
      <div className="cs-bezel" data-reveal>
        {shot.kind === 'desk' ? (
          <div className="cs-bar" aria-hidden>
            <i />
            <i />
            <i />
          </div>
        ) : null}
        <button
          type="button"
          className="cs-open"
          aria-label={`View larger: ${shot.caption}`}
          onClick={(e) =>
            open({ shots: all, index: Math.max(0, all.findIndex((s) => s.src === shot.src)), title, logo, origin: e.currentTarget })
          }
        >
          <img src={shot.src} width={shot.w} height={shot.h} alt={`${title}: ${shot.caption}`} loading="lazy" decoding="async" draggable={false} />
          <span className="cs-ico" aria-hidden>
            <Maximize2 size={13} />
          </span>
        </button>
      </div>
    </figure>
  )
}

/** Two states of one screen under a draggable divider; the native range input gives pointer and keyboard. */
export interface Focus {
  /** Region of the screen that differs, as percentages of the image. */
  x: number
  y: number
  w: number
  h: number
}

function Loupe({ shot, f }: { shot: TrackShot; f: Focus }) {
  return (
    <span
      className="cs-loupe-crop"
      role="img"
      aria-label={shot.caption}
      style={{
        aspectRatio: `${(f.w * shot.w) / (f.h * shot.h)}`,
        backgroundImage: `url(${shot.src})`,
        backgroundSize: `${10000 / f.w}% auto`,
        backgroundPosition: `${(f.x / (100 - f.w)) * 100}% ${(f.y / (100 - f.h)) * 100}%`,
      }}
    />
  )
}

function Compare({ pair, labels, focus }: { pair: [TrackShot, TrackShot]; labels: [string, string]; focus?: Focus[] }) {
  const [pos, setPos] = useState(50)
  const [a, b] = pair
  return (
    <figure className={`cs-f cs-f--${a.kind}`}>
      <figcaption className="cs-cap">
        {labels[0]} / {labels[1]}
      </figcaption>
      <div className="cs-bezel cs-cmp" data-reveal style={{ '--cs-p': `${pos}%`, aspectRatio: `${a.w} / ${a.h}` } as CSSProperties}>
        <img src={b.src} alt={`${labels[1]}: ${b.caption}`} loading="lazy" decoding="async" draggable={false} />
        <img className="cs-cmp-top" src={a.src} alt={`${labels[0]}: ${a.caption}`} loading="lazy" decoding="async" draggable={false} />
        <span className="cs-cmp-tag cs-cmp-tag--l">{labels[0]}</span>
        <span className="cs-cmp-tag cs-cmp-tag--r">{labels[1]}</span>
        {focus?.map((f, i) => (
          <span key={i} className="cs-cmp-ring" aria-hidden style={{ left: `${f.x}%`, top: `${f.y}%`, width: `${f.w}%`, height: `${f.h}%` }} />
        ))}
        <span className="cs-cmp-line" aria-hidden />
        <span className="cs-cmp-knob" aria-hidden />
        <input
          className="cs-cmp-range"
          type="range"
          min={0}
          max={100}
          step={1}
          value={pos}
          aria-label={`Compare ${labels[0]} and ${labels[1]}`}
          aria-valuetext={pos > 66 ? labels[0] : pos < 34 ? labels[1] : 'Both'}
          onChange={(e) => setPos(Number(e.target.value))}
        />
      </div>
      {focus?.length ? (
        <div className="cs-loupe">
          <span className="cs-cap">What changed</span>
          <div className="cs-loupe-row">
            {focus.map((f, i) => (
              <div key={i} className="cs-loupe-pair">
                <figure>
                  <Loupe shot={a} f={f} />
                  <figcaption>{labels[0]}</figcaption>
                </figure>
                <figure>
                  <Loupe shot={b} f={f} />
                  <figcaption>{labels[1]}</figcaption>
                </figure>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </figure>
  )
}

/** Dark and light renderings of the same screen with a toggle. */
function ThemePair({ pair }: { pair: [TrackShot, TrackShot] }) {
  const [light, setLight] = useState(false)
  const [dark, lite] = pair
  return (
    <figure className={`cs-f cs-f--${dark.kind}`}>
      <figcaption className="cs-cap">{light ? 'Light theme' : 'Dark theme'}</figcaption>
      <div className="cs-bezel cs-theme" data-reveal style={{ aspectRatio: `${dark.w} / ${dark.h}` }}>
        <img src={dark.src} alt={`${dark.caption}, dark theme`} loading="lazy" decoding="async" draggable={false} />
        <img className="cs-theme-top" style={{ opacity: light ? 1 : 0 }} src={lite.src} alt={`${lite.caption}, light theme`} loading="lazy" decoding="async" draggable={false} />
        <button type="button" className="cs-switch" aria-pressed={light} onClick={() => setLight((v) => !v)}>
          <span>Dark</span>
          <span>Light</span>
          <i style={{ transform: light ? 'translateX(100%)' : 'none' }} aria-hidden />
        </button>
      </div>
    </figure>
  )
}

export interface Place {
  /** Position and width as percentages of the canvas. */
  x: number
  y: number
  w: number
  z?: number
  rot?: number
  /** Scroll drift in px; the lead frame should not drift. */
  drift?: number
  /** Width on narrow screens, as a percentage. */
  mw?: number
}

export type CsItem = Place &
  (
    | { shot: TrackShot }
    | { compare: [TrackShot, TrackShot]; labels?: [string, string]; focus?: Focus[] }
    | { theme: [TrackShot, TrackShot] }
  )

/** A free-form composition on an accent-tinted stage; collapses to one column on narrow screens. */
export function CsStage({
  project,
  label,
  note,
  ratio,
  items,
}: {
  project: ProjectId
  label: string
  note?: string
  /** Canvas width over height. */
  ratio: number
  items: CsItem[]
}) {
  return (
    <Provider project={project}>
      <Stage project={project} label={label} note={note} ratio={ratio} items={items} />
    </Provider>
  )
}

function Stage({ project, label, note, ratio, items }: { project: ProjectId; label: string; note?: string; ratio: number; items: CsItem[] }) {
  const root = useRef<HTMLElement>(null)
  const { lowTier } = usePerformanceTier()

  useGSAP(
    () => {
      const el = root.current
      if (!el || lowTier) return
      const mm = gsap.matchMedia()
      mm.add('(min-width: 900px) and (prefers-reduced-motion: no-preference)', () => {
        el.querySelectorAll<HTMLElement>('.cs-item').forEach((item) => {
          const bezel = item.querySelector<HTMLElement>('[data-reveal]')
          if (bezel) {
            gsap.from(bezel, {
              clipPath: 'inset(0 100% 0 0)',
              duration: 0.9,
              ease: 'expo.out',
              scrollTrigger: { trigger: item, start: 'top 88%', once: true },
            })
          }
          const d = Number(item.dataset.drift ?? 0)
          if (d) {
            gsap.fromTo(
              item,
              { y: d },
              { y: -d, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: 0.6 } },
            )
          }
        })
        ScrollTrigger.refresh()
      })
      return () => mm.revert()
    },
    { scope: root, dependencies: [lowTier] },
  )

  return (
    <section
      ref={root}
      className="cs-stage"
      aria-label={label}
      style={{ '--cs-acc': CS_ACCENT[project], '--cs-r': ratio } as CSSProperties}
    >
      <header className="cs-head">
        <span className="cs-label">{label}</span>
        {note ? <span className="cs-note">{note}</span> : null}
      </header>
      <div className="cs-canvas">
        {items.map((it, i) => (
          <div
            key={i}
            className="cs-item"
            data-drift={it.drift ?? 0}
            style={
              {
                '--x': `${it.x}%`,
                '--y': `${it.y}%`,
                '--w': `${it.w}%`,
                '--mw': `${it.mw ?? 100}%`,
                '--rot': `${it.rot ?? 0}deg`,
                zIndex: it.z ?? 1,
              } as CSSProperties
            }
          >
            {'shot' in it ? (
              <Frame shot={it.shot} />
            ) : 'compare' in it ? (
              <Compare pair={it.compare} labels={it.labels ?? ['Before', 'After']} focus={it.focus} />
            ) : (
              <ThemePair pair={it.theme} />
            )}
          </div>
        ))}
      </div>
    </section>
  )
}

/** Closing strip: every screenshot of the project as a small thumbnail that opens the viewer. */
export function CsStrip({ project }: { project: ProjectId }) {
  return (
    <Provider project={project}>
      <Strip project={project} />
    </Provider>
  )
}

function Strip({ project }: { project: ProjectId }) {
  const { all, title, logo } = useCs()
  const open = useShotViewer()
  return (
    <section className="cs-strip" aria-label="All screens" style={{ '--cs-acc': CS_ACCENT[project] } as CSSProperties}>
      <p className="cs-label">
        All screens <span>{String(all.length).padStart(2, '0')}</span>
      </p>
      <ul>
        {all.map((s, i) => (
          <li key={s.src}>
            <button
              type="button"
              aria-label={`View ${s.caption}`}
              onClick={(e) => open({ shots: all, index: i, title, logo, origin: e.currentTarget })}
            >
              <img src={s.src} alt="" loading="lazy" decoding="async" draggable={false} style={{ aspectRatio: `${s.w} / ${s.h}` }} />
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}
