import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { Gauge } from 'lucide-react'
import type { ProjectId } from '@/config/project.types'
import { projectById } from '@/config/projects.registry'
import { projectLogoSrc } from '@/config/projectLogos'
import {
  SKILL_EDGES,
  SKILL_NODES,
  type SkillCategory,
  type SkillNode,
} from '@/components/skills/skills.data'
import { SKILL_MARKS } from '@/components/skills/skillLogos'
import { usePrefersReducedMotion } from '@/app/providers/usePrefersReducedMotion'
import { cn } from '@/components/ui/cn'

const CATEGORY_ORDER: SkillCategory[] = ['ai', 'frontend', 'backend', 'tools']

const CATEGORY_LABEL: Record<SkillCategory, string> = {
  ai: 'AI / ML',
  frontend: 'Frontend',
  backend: 'Backend',
  tools: 'Tools',
}

const MAX_PROJECT_LOGOS = 3

function projectTitles(ids: ProjectId[]) {
  return ids
    .map((id) => projectById(id)?.title ?? id)
    .filter(Boolean)
    .join(', ')
}

function groupByCategory(nodes: SkillNode[]) {
  const map = new Map<SkillCategory, SkillNode[]>()
  for (const cat of CATEGORY_ORDER) map.set(cat, [])
  for (const n of nodes) {
    map.get(n.category)?.push(n)
  }
  return map
}

/** Brand mark tile; skills without a brand mark get a neutral glyph. */
function SkillTile({ skill }: { skill: SkillNode }) {
  const marks = SKILL_MARKS[skill.id]
  return (
    <span className="relative flex h-8 shrink-0 items-center gap-0.5 rounded-lg border border-[var(--color-border-subtle)] bg-[#0f0f0f] px-1.5 transition-[transform,border-color] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-rotate-6 group-hover:scale-110 group-hover:border-[var(--color-accent-primary)] group-focus-visible:border-[var(--color-accent-primary)]">
      {marks ? (
        marks.map((m) => (
          <svg
            key={m.title}
            viewBox="0 0 24 24"
            className="h-[18px] w-[18px]"
            role="img"
            aria-label={m.title}
            fill={m.ink}
          >
            <path d={m.path} />
          </svg>
        ))
      ) : (
        <Gauge className="h-[18px] w-[18px] text-[var(--color-text-muted)]" aria-hidden />
      )}
    </span>
  )
}

/** Overlapping project logos showing where the skill shipped. */
function ProjectStack({ ids }: { ids: ProjectId[] }) {
  const shown = ids.filter((id) => projectLogoSrc(id)).slice(0, MAX_PROJECT_LOGOS)
  const extra = ids.length - shown.length
  if (shown.length === 0) return null
  return (
    <span className="ml-1 flex items-center" aria-hidden>
      {shown.map((id, i) => (
        <img
          key={id}
          src={projectLogoSrc(id)}
          alt=""
          width={18}
          height={18}
          draggable={false}
          className="h-[18px] w-[18px] rounded-[5px] border border-[var(--color-bg-surface)] bg-[var(--color-bg-surface)] object-cover transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-0.5"
          style={{ marginLeft: i === 0 ? 0 : -6, zIndex: shown.length - i }}
        />
      ))}
      {extra > 0 ? (
        <span className="ml-1 font-[var(--font-mono)] text-[9px] text-[var(--color-text-muted)]">+{extra}</span>
      ) : null}
    </span>
  )
}

export function SkillsGraph({
  onSelectProject,
}: {
  onSelectProject?: (id: ProjectId) => void
}) {
  const reduce = usePrefersReducedMotion()
  const grouped = groupByCategory(SKILL_NODES)
  const [active, setActive] = useState<string | null>(null)

  const neighbours = useMemo(() => {
    const map = new Map<string, Set<string>>()
    for (const e of SKILL_EDGES) {
      if (!map.has(e.source)) map.set(e.source, new Set())
      if (!map.has(e.target)) map.set(e.target, new Set())
      map.get(e.source)?.add(e.target)
      map.get(e.target)?.add(e.source)
    }
    return map
  }, [])

  const state = (id: string): 'idle' | 'on' | 'near' | 'dim' => {
    if (!active) return 'idle'
    if (id === active) return 'on'
    if (neighbours.get(active)?.has(id)) return 'near'
    return 'dim'
  }

  let order = 0

  return (
    <div className="rounded-[var(--radius-project)] border border-[var(--color-border-default)] bg-[var(--color-bg-surface)]">
      <div className="grid gap-8 p-5 sm:grid-cols-2 sm:p-7 lg:grid-cols-4">
        {CATEGORY_ORDER.map((cat) => (
          <div key={cat} className="min-w-0 space-y-4">
            <p className="flex items-center gap-2 font-[var(--font-mono)] text-[10px] font-semibold uppercase tracking-[0.2em] text-[var(--color-text-muted)]">
              <span className="h-px w-4 bg-[var(--color-accent-primary)]" aria-hidden />
              {CATEGORY_LABEL[cat]}
            </p>
            <ul className="flex flex-col items-start gap-2">
              {(grouped.get(cat) ?? []).map((skill) => {
                const primaryProjectId = skill.projectIds[0]
                const s = state(skill.id)
                const i = order++

                return (
                  <motion.li
                    key={skill.id}
                    initial={reduce ? false : { opacity: 0, y: 14 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: '0px 0px -8% 0px' }}
                    transition={{ duration: 0.55, delay: Math.min(i * 0.035, 0.6), ease: [0.16, 1, 0.3, 1] }}
                    className="max-w-full"
                  >
                    <button
                      type="button"
                      title={`Used in: ${projectTitles(skill.projectIds)}`}
                      aria-label={`${skill.label}. Used in ${projectTitles(skill.projectIds)}. Jump to ${
                        primaryProjectId ? (projectById(primaryProjectId)?.title ?? primaryProjectId) : 'project'
                      }`}
                      onClick={() => {
                        if (primaryProjectId) onSelectProject?.(primaryProjectId)
                      }}
                      onMouseEnter={() => setActive(skill.id)}
                      onMouseLeave={() => setActive(null)}
                      onFocus={() => setActive(skill.id)}
                      onBlur={() => setActive(null)}
                      className={cn(
                        'group inline-flex max-w-full items-center gap-2.5 rounded-xl border bg-[var(--color-bg-base)]/40 py-1.5 pl-1.5 pr-3 text-left text-xs text-[var(--color-text-secondary)]',
                        'transition-[border-color,background-color,opacity,transform,color] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]',
                        'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent-primary)]',
                        'active:scale-[0.97]',
                        s === 'idle' && 'border-[var(--color-border-subtle)]',
                        s === 'on' &&
                          'border-[var(--color-accent-primary)] bg-[var(--color-accent-primary)]/10 text-[var(--color-text-primary)]',
                        s === 'near' &&
                          'border-[var(--color-accent-primary)]/55 text-[var(--color-text-primary)]',
                        s === 'dim' && 'border-[var(--color-border-subtle)] opacity-35',
                      )}
                    >
                      <SkillTile skill={skill} />
                      <span className="min-w-0 truncate">{skill.label}</span>
                      <ProjectStack ids={skill.projectIds} />
                    </button>
                  </motion.li>
                )
              })}
            </ul>
          </div>
        ))}
      </div>
      <p className="border-t border-[var(--color-border-default)] px-5 py-3 text-[11px] text-[var(--color-text-muted)] sm:px-7">
        Hover a skill to light up the practice next to it. Click to jump to a project it shipped in.
      </p>
    </div>
  )
}
