import { Link } from 'react-router-dom'
import { TiltCard } from '@/components/ui/TiltCard'
import { BorderTrace } from '@/components/ui/BorderTrace'
import { CosmicChannel } from '@/components/creative/CosmicChannel'
import { useMagneticEffect } from '@/hooks/useMagneticEffect'
import { BeyondCodeGallery } from '@/components/creative/BeyondCodeGallery'

export function CreativeCosmic() {
  const { ref: mashhubRef } = useMagneticEffect<HTMLAnchorElement>({ strength: 0.28 })
  return (
    <div className="space-y-10">
      <div>
        <div className="mt-5">
          <BeyondCodeGallery />
        </div>
      </div>

      <div className="max-w-3xl space-y-4 text-sm leading-relaxed text-[var(--global-text-muted)]">
        <p>
          Mashups are the same muscle as engineering, pattern matching under noise, which is why MashHub exists as a
          serious creative tool, not a side gimmick.
        </p>
      </div>

      <CosmicChannel />

      <div className="grid gap-8">
        <TiltCard>
          <BorderTrace>
            <div className="flex h-full flex-col justify-between rounded-[var(--radius-project)] border border-[var(--global-border)] bg-[var(--global-surface)]/80 p-7 sm:p-8">
              <div>
                <p className="font-[var(--font-mono)] text-[10px] uppercase tracking-[0.2em] text-[var(--accent-primary)]">
                  MashHub
                </p>
                <h3 className="mt-2 text-xl font-semibold text-[var(--global-text)]">Also a mashup creator</h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--global-text-muted)]">
                  MashHub started as my own workflow fix: harmonic distance, BPM flow, and honest weight sliders so the
                  matcher never feels like a black box.
                </p>
              </div>
              <Link
                ref={mashhubRef}
                to="/projects/mashhub"
                data-cursor="link"
                className="mt-6 inline-flex w-fit rounded-full border border-[var(--color-border-accent)] bg-[color:color-mix(in_oklab,var(--accent-primary)_12%,transparent)] px-4 py-2 text-sm font-medium text-[var(--global-text)]"
              >
                Open MashHub case study
              </Link>
            </div>
          </BorderTrace>
        </TiltCard>
      </div>
    </div>
  )
}
