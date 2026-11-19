import { useEffect, useRef, useState } from 'react'
import { NAV_SECTIONS } from '@/config/navigation'

export function useActiveSection(): string {
  const [active, setActive] = useState(NAV_SECTIONS[0]?.id ?? 'hero')
  // Cumulative, not per-batch: an IntersectionObserver callback only reports the
  // targets whose OWN threshold was crossed since the last callback, not a full
  // snapshot of every observed element. For a section much taller than the viewport
  // (e.g. the pinned "How I Build" rail, which spans several thousand px), its ratio
  // plateaus well below the higher thresholds once entered, so later callbacks —
  // triggered only by a NEIGHBORING section crossing its own threshold — never
  // mention it again. Picking "the top entry in this batch" then ignores it entirely
  // in favor of whichever small/short section just barely started intersecting. This
  // map keeps every section's latest known ratio, so "active" is always the highest
  // ratio ACROSS all sections, not just the ones mentioned in the most recent batch.
  const ratiosRef = useRef(new Map<string, number>())

  useEffect(() => {
    const nodes = NAV_SECTIONS.map((s) => document.getElementById(s.id)).filter(
      Boolean,
    ) as HTMLElement[]

    const obs = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const id = entry.target.id
          if (!id) continue
          ratiosRef.current.set(id, entry.isIntersecting ? entry.intersectionRatio : 0)
        }

        let topId: string | null = null
        let topRatio = 0
        for (const [id, ratio] of ratiosRef.current) {
          if (ratio > topRatio) {
            topRatio = ratio
            topId = id
          }
        }
        if (topId) setActive(topId)
      },
      { root: null, rootMargin: '-40% 0px -45% 0px', threshold: [0, 0.01, 0.25, 0.5, 0.75, 1] },
    )

    for (const n of nodes) obs.observe(n)
    return () => obs.disconnect()
  }, [])

  return active
}
