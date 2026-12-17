import { Section } from '@/components/shell/Section'
import { LifecycleSection } from '@/components/system-overview/LifecycleSection'

/**
 * How I Build — the chapter opens directly with the engineering lifecycle rail (no
 * separate chapter-title intro beat): on desktop this is a pinned, scroll-scrubbed
 * horizontal storytelling rail carrying its own kicker/title/stage-counter in a fixed
 * text panel, so a standalone ChapterTitleCard above it would be redundant. Touch and
 * reduced-motion visitors get the original drag/snap carousel instead (see
 * LifecycleSection), which keeps its own compact header strip for the same context.
 */
export function HeroRevealSection() {
  return (
    <div id="system-overview" className="scroll-mt-[var(--shell-header-height)]">
      <Section
        id="system-overview-lifecycle"
        tone="light"
        hideHeader
        bleed={false}
        paintBackground={false}
        className="relative z-10 flex flex-col justify-center"
      >
        <div className="flex w-full flex-col justify-center gap-6 py-10 sm:gap-8 sm:py-14 lg:py-16">
          <LifecycleSection />

        </div>
      </Section>
    </div>
  )
}
