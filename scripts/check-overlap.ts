/**
 * Local-only copyright guard (spec §2.3): flags any run of 8+ words in src/content that also appears in the
 * OCR text of the book (source/text/, gitignored). Common phrases like Qur'an titles can trip it; review hits.
 * Exit code 1 if any overlap is found. Skips (exit 0) when no OCR text exists (e.g. in CI).
 */
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

const ROOT = join(import.meta.dirname, '..')
const OCR = join(ROOT, 'source', 'text')
const N = Number(process.env.N ?? 8)
const norm = (t: string) => t.toLowerCase().replace(/[’‘`]/g, "'").replace(/[^a-z' ]+/g, ' ').split(/\s+/).filter(Boolean)

if (!existsSync(OCR) || !readdirSync(OCR).some((f) => f.endsWith('.txt'))) {
  console.log('check-overlap: no OCR text in source/text — skipped')
  process.exit(0)
}
const shingles = new Map<string, string>()
for (const f of readdirSync(OCR).filter((x) => x.endsWith('.txt')).sort()) {
  const w = norm(readFileSync(join(OCR, f), 'utf8'))
  for (let i = 0; i + N <= w.length; i++) shingles.set(w.slice(i, i + N).join(' '), f)
}
function* strings(v: unknown, path: string): Generator<[string, string]> {
  if (typeof v === 'string') yield [path, v]
  else if (Array.isArray(v)) for (let i = 0; i < v.length; i++) yield* strings(v[i], `${path}[${i}]`)
  else if (v && typeof v === 'object') for (const [k, c] of Object.entries(v)) yield* strings(c, `${path}.${k}`)
}
const CONTENT = join(ROOT, 'src', 'content')
const files: string[] = process.argv.slice(2)
const walk = (d: string) => readdirSync(d, { withFileTypes: true }).forEach((e) => (e.isDirectory() ? walk(join(d, e.name)) : e.name.endsWith('.json') && files.push(join(d, e.name))))
if (!files.length) walk(CONTENT)
let hits = 0
for (const f of files) {
  const data = JSON.parse(readFileSync(f, 'utf8'))
  for (const [p, s] of strings(data, f.replace(CONTENT + '/', ''))) {
    const w = norm(s)
    for (let i = 0; i + N <= w.length; i++) {
      const sh = w.slice(i, i + N).join(' ')
      if (shingles.has(sh)) {
        hits++
        console.log(`${p}: "${sh}" (book ${shingles.get(sh)})`)
        break
      }
    }
  }
}
console.log(`check-overlap: ${hits} field(s) with ${N}-word overlap against ${shingles.size} book shingles`)
process.exit(hits ? 1 : 0)
