import { Maximize2 } from 'lucide-react'
import type { TrackShot } from '@/config/projectTrack'
import { KineticCounter } from '@/components/ui/KineticCounter'

/** Thin device frame fitted to the screenshot's own ratio; the image is never cropped. */
export function ShotFrame({
  shot,
  alt,
  onOpen,
}: {
  shot: TrackShot
  alt: string
  onOpen?: (origin: HTMLElement) => void
}) {
  return (
    <figure className={`pt-f pt-f--${shot.kind}`}>
      <figcaption className="pt-cap">{shot.caption}</figcaption>
      <div className="pt-bezel" data-reveal-frame>
        {shot.kind === 'desk' ? (
          <div className="pt-bar" aria-hidden>
            <i />
            <i />
            <i />
          </div>
        ) : null}
        <button
          type="button"
          className="pt-open"
          aria-label={`View larger: ${shot.caption}`}
          onClick={(e) => onOpen?.(e.currentTarget)}
        >
          <img
            src={shot.src}
            width={shot.w}
            height={shot.h}
            alt={alt}
            loading="lazy"
            decoding="async"
            draggable={false}
          />
          <span className="pt-open-ico" aria-hidden>
            <Maximize2 size={13} />
          </span>
        </button>
      </div>
    </figure>
  )
}

export interface MetricRow {
  label: string
  value: number
  suffix: string
}

export function MetricFrame({ rows }: { rows: MetricRow[] }) {
  return (
    <figure className="pt-f">
      <figcaption className="pt-cap">By the numbers</figcaption>
      <div className="pt-bezel pt-metric" data-reveal-frame>
        {rows.map((row) => {
          const decimals = Number.isInteger(row.value) ? 0 : row.value < 10 ? 3 : 2
          return (
            <div key={row.label} className="pt-metric-row">
              <span className="pt-metric-value">
                <KineticCounter value={row.value} suffix={row.suffix} decimals={decimals} />
              </span>
              <span className="pt-cap">{row.label}</span>
            </div>
          )
        })}
      </div>
    </figure>
  )
}

/** Typographic plate for a project that has no real screenshots yet. */
export function PlaceholderFrame({ title }: { title: string }) {
  return (
    <figure className="pt-f pt-f--desk" style={{ width: 'var(--dw)' }}>
      <figcaption className="pt-cap">Screens in progress</figcaption>
      <div className="pt-bezel pt-plate" data-reveal-frame>
        <span aria-hidden>{title}</span>
      </div>
    </figure>
  )
}
