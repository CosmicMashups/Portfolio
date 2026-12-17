import { Box, Code2, Layers, Sparkles } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

type Group = { label: string; icon: LucideIcon; items: string[] }

/** Matches the dependencies in package.json. */
const GROUPS: Group[] = [
  { label: 'Framework & build', icon: Code2, items: ['React 19', 'TypeScript', 'Vite', 'React Router'] },
  { label: 'Styling & UI', icon: Layers, items: ['Tailwind CSS v4', 'Radix UI', 'Lucide icons'] },
  { label: 'Motion', icon: Sparkles, items: ['Framer Motion', 'GSAP', 'Lenis'] },
  { label: '3D & data viz', icon: Box, items: ['Three.js', 'React Three Fiber', 'Recharts', '@xyflow/react'] },
]

export function BuiltWith() {
  return (
    <div className="rounded-[var(--radius-project)] border border-[var(--global-border)] bg-[var(--global-surface)]/50 p-6 md:p-8">
      <h3 className="font-[family-name:var(--font-body)] text-lg font-semibold normal-case tracking-normal text-[var(--global-text)]">
        This site is built with
      </h3>
      <div className="mt-8 space-y-8">
        {GROUPS.map(({ label, icon: Icon, items }) => (
          <div key={label}>
            <p className="mb-3 font-[var(--font-mono)] text-[10px] uppercase tracking-[0.2em] text-[var(--accent-primary)]">
              {label}
            </p>
            <div className="h-px w-full bg-[var(--global-border)]" />
            <ul className="mt-4 flex flex-wrap gap-2">
              {items.map((name) => (
                <li
                  key={name}
                  className="inline-flex items-center gap-2 rounded-full border border-[var(--global-border)] bg-[color:color-mix(in_oklab,var(--global-surface)_95%,transparent)] px-3 py-1.5 text-xs text-[var(--global-text)]"
                >
                  <Icon className="h-3.5 w-3.5 shrink-0 text-[var(--accent-primary)]" aria-hidden />
                  {name}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  )
}
