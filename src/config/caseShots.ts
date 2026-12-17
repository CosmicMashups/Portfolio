import type { ProjectId } from '@/config/project.types'
import type { TrackShot, ShotKind } from '@/config/projectTrack'
import manifest from '@/assets/cs/manifest.json'

const urls = import.meta.glob('../assets/cs/*/*.webp', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>

const dims = manifest as unknown as Record<string, [number, number]>

/** Stage tint per project: low-saturation, derived from each product's own accent. */
export const CS_ACCENT: Record<ProjectId, string> = {
  ledg_io: '#3aa876',
  payrollph: '#4f8cff',
  expens_io_business: '#e0a030',
  pocketpt: '#c04a68',
  purch_io: '#e8793a',
  sell_io: '#d95a5a',
  schedul_io: '#2f9e8f',
  mashhub: '#9b6bff',
  arimarket: '#5bbf6a',
  expens_io: '#22b8cf',
  registrar: '#4a7bd0',
}

function kindOf(w: number, h: number): ShotKind {
  const r = w / h
  if (r < 1) return 'phone'
  if (r < 1.45) return 'pos'
  return 'desk'
}

function captionOf(key: string): string {
  const words = key
    .replace(/^\d+-/, '')
    .split('-')
    .join(' ')
  return words.charAt(0).toUpperCase() + words.slice(1)
}

function find(project: string, key: string): { name: string; src: string; w: number; h: number } {
  const name = Object.keys(dims).find((k) => k.startsWith(`${project}/${project}-${key}`))
  if (!name) throw new Error(`Missing case study screenshot: ${project}-${key}`)
  const src = urls[`../assets/cs/${name}.webp`]
  if (!src) throw new Error(`Missing case study asset: ${name}`)
  const [w, h] = dims[name]
  return { name, src, w, h }
}

/** One screenshot by its number prefix and slug (for example '01-journal-entry-grid'), or just '01'. */
export function cs(project: ProjectId, key: string, caption?: string): TrackShot {
  const f = find(project, key)
  const slug = f.name.split('/')[1].replace(`${project}-`, '')
  return { src: f.src, caption: caption ?? captionOf(slug), kind: kindOf(f.w, f.h), w: f.w, h: f.h }
}

/** Every screenshot of a project, in numbered order, for the viewer and the closing strip. */
export function csAll(project: ProjectId): TrackShot[] {
  return Object.keys(dims)
    .filter((k) => k.startsWith(`${project}/`))
    .sort()
    .map((k) => {
      const slug = k.split('/')[1].replace(`${project}-`, '')
      const [w, h] = dims[k]
      return { src: urls[`../assets/cs/${k}.webp`], caption: captionOf(slug), kind: kindOf(w, h), w, h }
    })
}
