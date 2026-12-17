import { ProjectTrack } from '@/components/projects/track/ProjectTrack'

/** The "Selected Work" title is the opening panel of the track itself. */
export function ProjectsShowcaseSection() {
  return (
    <div id="projects" className="scroll-mt-[var(--shell-header-height)]">
      <ProjectTrack />
    </div>
  )
}
