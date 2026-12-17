import {
  siDotnet,
  siFirebase,
  siFlutter,
  siGit,
  siGithubactions,
  siHtml5,
  siCss,
  siJavascript,
  siMysql,
  siPhp,
  siPostgresql,
  siPython,
  siPytorch,
  siReact,
  siSpringboot,
  siSqlite,
  siSupabase,
  siTailwindcss,
  siTensorflow,
  siTypescript,
  siVite,
  siVuedotjs,
  type SimpleIcon,
} from 'simple-icons'

export interface SkillMark {
  title: string
  path: string
  /** Ink colour that stays legible on the dark tile. */
  ink: string
}

function channel(v: number): number {
  const c = v / 255
  return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)
}

/** Brand colour, lightened toward white when it would be too dark to read on a near-black tile. */
function legibleInk(hex: string): string {
  const r = parseInt(hex.slice(0, 2), 16)
  const g = parseInt(hex.slice(2, 4), 16)
  const b = parseInt(hex.slice(4, 6), 16)
  const lum = 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b)
  const t = Math.min(0.65, Math.max(0, ((0.22 - lum) / 0.22) * 0.65))
  const mix = (v: number) => Math.round(v + (255 - v) * t)
  return `rgb(${mix(r)}, ${mix(g)}, ${mix(b)})`
}

function mark(icon: SimpleIcon): SkillMark {
  return { title: icon.title, path: icon.path, ink: legibleInk(icon.hex) }
}

/** Brand marks per skill id (from simple-icons, CC0). Skills with no brand mark are absent and get a neutral glyph. */
export const SKILL_MARKS: Record<string, SkillMark[]> = {
  'python-ml': [mark(siPython)],
  pytorch: [mark(siPytorch), mark(siTensorflow)],
  ts: [mark(siTypescript)],
  react: [mark(siReact)],
  tailwind: [mark(siTailwindcss)],
  vue: [mark(siVuedotjs)],
  flutter: [mark(siFlutter)],
  php: [mark(siPhp)],
  mysql: [mark(siMysql)],
  sqlite: [mark(siSqlite)],
  firebase: [mark(siFirebase)],
  javascript: [mark(siJavascript)],
  'html-css': [mark(siHtml5), mark(siCss)],
  vite: [mark(siVite)],
  git: [mark(siGit), mark(siGithubactions)],
  'java-spring': [mark(siSpringboot)],
  postgresql: [mark(siPostgresql)],
  supabase: [mark(siSupabase)],
  'csharp-dotnet': [mark(siDotnet)],
}
