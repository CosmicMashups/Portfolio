import type { CSSProperties } from 'react'
import type { ProjectEntry } from '@/config/projects.registry'
import { projectLogoSrc } from '@/config/projectLogos'
import { TRACK_BURST } from '@/config/projectTrack'
import { TopographicTexture } from '@/components/hero/TopographicTexture'

/** Opening panel of the track: the section title with the project logos bursting around it. */
export function IntroPanel({
  projects,
  onPick,
}: {
  projects: ProjectEntry[]
  onPick: (id: string) => void
}) {
  return (
    <section className="pt-intro" aria-label="Selected work">
      <TopographicTexture />
      <div className="pt-intro-copy">
        <p className="pt-kicker" data-intro-text>
          04 // What I&apos;ve built
        </p>
        <h2 className="pt-intro-title" data-intro-text>
          Selected Work
        </h2>
      </div>
      <div className="pt-burst">
        {projects.map((project) => {
          const b = TRACK_BURST[project.id]
          const src = projectLogoSrc(project.id)
          if (!b || !src) return null
          const style = {
            '--x': `${b.x}%`,
            '--y': `${b.y}%`,
            '--s': b.size,
            '--rot': `${b.rot}deg`,
          } as CSSProperties
          return (
            <button
              key={project.id}
              type="button"
              className="pt-b"
              style={style}
              data-burst={project.id}
              data-dx={(b.x - 50) / 50}
              data-dy={(b.y - 50) / 50}
              aria-label={`Jump to ${project.title}`}
              onClick={() => onPick(project.id)}
            >
              <span className="pt-b-drift">
                <span className="pt-b-float">
                  <span className="pt-b-card">
                    <img src={src} alt="" draggable={false} decoding="async" />
                  </span>
                  <span className="pt-b-label" aria-hidden>
                    {project.title}
                  </span>
                </span>
              </span>
            </button>
          )
        })}
      </div>
    </section>
  )
}
