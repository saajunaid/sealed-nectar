/**
 * Fails the build if anything from source/ (the reference book, its OCR text) reaches dist/ (spec §2.3).
 * Checks: (1) no PDF files; (2) no file byte-identical to a file in source/; (3) no file whose name matches
 * a source/ file; (4) if OCR text exists locally, no 12-word run of it appears in any text file in dist/.
 */
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { basename, extname, join, relative } from 'node:path'

const ROOT = join(import.meta.dirname, '..')
const DIST = join(ROOT, process.argv[2] ?? 'dist')
const SOURCE = join(ROOT, 'source')

function walk(dir: string): string[] {
  if (!existsSync(dir)) return []
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]))
}
const sha = (f: string) => createHash('sha256').update(readFileSync(f)).digest('hex')
const words = (t: string) => t.toLowerCase().replace(/[^a-z' ]+/g, ' ').split(/\s+/).filter(Boolean)

if (!existsSync(DIST)) {
  console.error(`check-dist: ${DIST} does not exist — run vite build first`)
  process.exit(1)
}
const distFiles = walk(DIST)
const errors: string[] = []

for (const f of distFiles) if (extname(f).toLowerCase() === '.pdf') errors.push(`PDF in dist: ${relative(ROOT, f)}`)

const sourceFiles = walk(SOURCE)
const sourceHashes = new Map<string, string>()
const sourceNames = new Set<string>()
for (const f of sourceFiles) {
  if (statSync(f).size < 4 * 1024 * 1024 * 1024) sourceHashes.set(sha(f), relative(ROOT, f))
  sourceNames.add(basename(f).toLowerCase())
}
for (const f of distFiles) {
  const h = sha(f)
  if (sourceHashes.has(h)) errors.push(`dist file ${relative(ROOT, f)} is identical to ${sourceHashes.get(h)}`)
  if (sourceNames.has(basename(f).toLowerCase())) errors.push(`dist file ${relative(ROOT, f)} has the same name as a source/ file`)
}

// OCR shingle check (only when the gitignored OCR text exists locally).
const ocr = sourceFiles.filter((f) => f.includes(`${join('source', 'text')}`) && f.endsWith('.txt'))
let checkedShingles = 0
if (ocr.length) {
  const N = 12
  const shingles = new Set<string>()
  for (const f of ocr) {
    const w = words(readFileSync(f, 'utf8'))
    for (let i = 0; i + N <= w.length; i += 3) shingles.add(w.slice(i, i + N).join(' '))
  }
  checkedShingles = shingles.size
  for (const f of distFiles.filter((x) => /\.(html|js|css|json|txt|webmanifest|md)$/.test(x))) {
    const w = words(readFileSync(f, 'utf8'))
    for (let i = 0; i + N <= w.length; i++) {
      const s = w.slice(i, i + N).join(' ')
      if (shingles.has(s)) {
        errors.push(`book text in ${relative(ROOT, f)}: "${s}"`)
        break
      }
    }
  }
}

if (errors.length) {
  console.error(`check-dist FAILED (${errors.length}):\n  ${errors.join('\n  ')}`)
  process.exit(1)
}
console.log(`check-dist OK: ${distFiles.length} dist files; ${sourceFiles.length} source files compared; ${checkedShingles ? `${checkedShingles} OCR shingles checked` : 'no local OCR text (shingle check skipped)'}`)
