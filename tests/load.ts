import { readFileSync, readdirSync, existsSync } from 'node:fs'
import { join } from 'node:path'

export const ROOT = join(import.meta.dirname, '..')
export const CONTENT = join(ROOT, 'src', 'content')

export function readJson<T = unknown>(rel: string): T {
  return JSON.parse(readFileSync(join(CONTENT, rel), 'utf8')) as T
}
export function readDir<T = unknown>(rel: string): { file: string; data: T }[] {
  const dir = join(CONTENT, rel)
  if (!existsSync(dir)) return []
  return readdirSync(dir).filter((f) => f.endsWith('.json')).map((f) => ({ file: `${rel}/${f}`, data: readJson<T>(`${rel}/${f}`) }))
}
/** Every JSON file under src/content, as [relPath, rawText]. */
export function allContentText(): [string, string][] {
  const out: [string, string][] = []
  const walk = (d: string, rel = '') => {
    for (const e of readdirSync(d, { withFileTypes: true })) {
      if (e.isDirectory()) walk(join(d, e.name), `${rel}${e.name}/`)
      else if (e.name.endsWith('.json')) out.push([`${rel}${e.name}`, readFileSync(join(d, e.name), 'utf8')])
    }
  }
  walk(CONTENT)
  return out
}
