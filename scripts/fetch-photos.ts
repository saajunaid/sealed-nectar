/**
 * Photo pipeline (spec §3.4).
 * content/photos.manifest.json  →  public/photos/<place>/<n>-{480,960,1600}.{avif,webp}  +  src/content/photos.json
 *
 * - Metadata (author, licence) is read from the Commons file page's wikitext (index.php?action=raw), because the
 *   Commons API rate-limits the build container. Files whose author or licence can't be parsed get no credit data,
 *   and the content tests then refuse to display them.
 * - The original is downloaded from upload.wikimedia.org, EXIF/ICC metadata is stripped (sharp drops it by default),
 *   and AVIF + WebP are written at 480/960/1600 px (never upscaled) plus a tiny blurred placeholder.
 * - `verified` is copied from the manifest. It is set by a person AFTER looking at the image (DEPICTION_POLICY P5).
 * - places.json photoIds are rewritten to list only verified photos, in manifest order.
 */
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import sharp from 'sharp'

const ROOT = join(import.meta.dirname, '..')
const CACHE = join(ROOT, '.photo-cache')
const OUT = join(ROOT, 'public', 'photos')
const UA = 'SeerahExplorerBuild/0.1 (educational, non-commercial; https://github.com/saajunaid/sealed-nectar)'
const WIDTHS = [480, 960, 1600]
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

/** author/licence/licenceUrl overrides are only for credits that live in a user template the wikitext can't expand;
 * the manifest note must say where the values were read. */
interface Entry { file: string; alt: string; verified: boolean; note?: string; author?: string; licence?: string; licenceUrl?: string }
type Manifest = Record<string, Entry[]>

const norm = (f: string) => f.replace(/^File:/, '').replace(/ /g, '_')
const originalUrl = (f: string) => { const n = norm(f); const h = createHash('md5').update(n).digest('hex'); return `https://upload.wikimedia.org/wikipedia/commons/${h[0]}/${h.slice(0, 2)}/${encodeURIComponent(n)}` }
const pageUrl = (f: string) => `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(norm(f))}`

async function get(url: string, tries = 5): Promise<Response> {
  for (let i = 0; i < tries; i++) {
    const r = await fetch(url, { headers: { 'User-Agent': UA } })
    if (r.ok) return r
    if (r.status !== 429 && r.status < 500) throw new Error(`${r.status} ${url}`)
    await sleep(5000 * 2 ** i)
  }
  throw new Error(`gave up: ${url}`)
}

const LICENCES: [RegExp, (m: RegExpMatchArray) => { licence: string; licenceUrl?: string }][] = [
  [/cc-by-sa-(\d\.\d)/i, (m) => ({ licence: `CC BY-SA ${m[1]}`, licenceUrl: `https://creativecommons.org/licenses/by-sa/${m[1]}/` })],
  [/cc-by-(\d\.\d)/i, (m) => ({ licence: `CC BY ${m[1]}`, licenceUrl: `https://creativecommons.org/licenses/by/${m[1]}/` })],
  [/cc-zero|cc0/i, () => ({ licence: 'CC0 1.0', licenceUrl: 'https://creativecommons.org/publicdomain/zero/1.0/' })],
  [/\{\{\s*PD-(self|user)/i, () => ({ licence: 'Public domain' })],
  [/\{\{\s*GFDL/i, () => ({ licence: 'GFDL 1.2', licenceUrl: 'https://www.gnu.org/licenses/old-licenses/fdl-1.2.html' })],
]
export function parseLicence(wt: string) {
  const section = wt.split(/==\s*\{\{\s*int:license-header\s*\}\}\s*==/i)[1] ?? wt
  // self|GFDL|cc-by-sa-3.0,2.5 → prefer the CC licence; versions listed with commas take the first.
  for (const [re, f] of LICENCES.slice(0, 3)) { const m = section.match(re); if (m) return f(m) }
  for (const [re, f] of LICENCES.slice(3)) { const m = section.match(re); if (m) return f(m) }
  return null
}
export function parseAuthor(wt: string): string | null {
  const m = wt.match(/\|\s*[Aa]uthor\s*=\s*([^\n]*)/)
  if (!m) return null
  let a = m[1]
    .replace(/\{\{\s*Creator:([^}|]+)\}\}/g, '$1')
    .replace(/\{\{\s*User:([^/}|]+)\/[^}]*\}\}/g, '$1')
    .replace(/\[\[(?:[Uu]ser|:?[Uu]ser):[^|\]]+\|([^\]]+)\]\]/g, '$1')
    .replace(/\[\[[^|\]]*\|([^\]]+)\]\]/g, '$1')
    .replace(/\[\[([^\]]+)\]\]/g, '$1')
    .replace(/\[https?:\/\/\S+\s+([^\]]+)\]/g, '$1')
    .replace(/\{\{[^}]*\}\}/g, '')
    .replace(/<[^>]+>/g, '')
    .replace(/'''?/g, '')
    .trim()
  a = a.replace(/^User:/, '').replace(/\(talk\)/g, '').replace(/\s+/g, ' ').trim()
  return a || null
}

async function main() {
  const manifest: Manifest = JSON.parse(readFileSync(join(ROOT, 'content', 'photos.manifest.json'), 'utf8'))
  const prev: Record<string, unknown>[] = existsSync(join(ROOT, 'src/content/photos.json')) ? JSON.parse(readFileSync(join(ROOT, 'src/content/photos.json'), 'utf8')) : []
  const prevById = new Map(prev.map((p) => [p.id as string, p]))
  mkdirSync(CACHE, { recursive: true })
  const photos: Record<string, unknown>[] = []
  for (const [placeId, entries] of Object.entries(manifest)) {
    for (let i = 0; i < entries.length; i++) {
      const e = entries[i]
      const id = `${placeId}-${i + 1}`
      const base = `${placeId}/${i + 1}`
      const dir = join(OUT, placeId)
      mkdirSync(dir, { recursive: true })
      const cached = prevById.get(id) as Record<string, unknown> | undefined
      const done = cached && cached.commonsFile === e.file && !!cached.author && !!cached.licence && WIDTHS.every((w) => existsSync(join(OUT, `${base}-${w}.webp`)))
      let meta = done ? cached! : null
      if (!meta) {
        const key = createHash('md5').update(e.file).digest('hex')
        const wtPath = join(CACHE, `${key}.wikitext`), imgPath = join(CACHE, `${key}.img`)
        if (!existsSync(wtPath)) { writeFileSync(wtPath, await (await get(`https://commons.wikimedia.org/w/index.php?title=File:${encodeURIComponent(norm(e.file))}&action=raw`)).text()); await sleep(3000) }
        if (!existsSync(imgPath)) { writeFileSync(imgPath, Buffer.from(await (await get(originalUrl(e.file))).arrayBuffer())); await sleep(3000) }
        const wt = readFileSync(wtPath, 'utf8')
        const lic = parseLicence(wt)
        const author = parseAuthor(wt)
        // Dimensions after applying EXIF orientation.
        const { info } = await sharp(readFileSync(imgPath)).rotate().toBuffer({ resolveWithObject: true })
        const { width, height } = info
        for (const w of WIDTHS) {
          const tw = Math.min(w, width)
          await sharp(readFileSync(imgPath)).rotate().resize({ width: tw }).avif({ quality: 50 }).toFile(join(OUT, `${base}-${w}.avif`))
          await sharp(readFileSync(imgPath)).rotate().resize({ width: tw }).webp({ quality: 72 }).toFile(join(OUT, `${base}-${w}.webp`))
        }
        const lqip = `data:image/webp;base64,${(await sharp(readFileSync(imgPath)).rotate().resize({ width: 16 }).blur(1).webp({ quality: 40 }).toBuffer()).toString('base64')}`
        const h1600 = Math.round((Math.min(1600, width) / width) * height)
        meta = { width: Math.min(1600, width), height: h1600, author: author ?? '', licence: lic?.licence ?? '', ...(lic?.licenceUrl ? { licenceUrl: lic.licenceUrl } : {}), lqip }
        console.log(`${id}: ${author ?? '?? author'} · ${lic?.licence ?? '?? licence'} · ${width}x${height}`)
      }
      if (e.author || e.licence) {
        meta = { ...meta, ...(e.author ? { author: e.author } : {}), ...(e.licence ? { licence: e.licence } : {}), ...(e.licenceUrl ? { licenceUrl: e.licenceUrl } : {}) }
      }
      photos.push({
        id, placeId, commonsFile: e.file.startsWith('File:') ? e.file : `File:${e.file}`, base,
        width: meta.width, height: meta.height, alt: e.alt, author: String(meta.author).replace(/\s*\(talk\)/g, '').trim(), licence: meta.licence,
        ...(meta.licenceUrl ? { licenceUrl: meta.licenceUrl } : {}), sourcePage: pageUrl(e.file),
        verified: e.verified && !!meta.author && !!meta.licence, ...(e.note ? { verifiedNote: e.note } : {}), lqip: meta.lqip,
      })
    }
  }
  writeFileSync(join(ROOT, 'src/content/photos.json'), JSON.stringify(photos, null, 1) + '\n')
  const placesPath = join(ROOT, 'src/content/places.json')
  const places = JSON.parse(readFileSync(placesPath, 'utf8')) as { id: string; photoIds: string[] }[]
  for (const p of places) p.photoIds = photos.filter((ph) => ph.placeId === p.id && ph.verified).map((ph) => ph.id as string)
  writeFileSync(placesPath, JSON.stringify(places, null, 1) + '\n')
  console.log(`photos: ${photos.length} (${photos.filter((p) => p.verified).length} verified + credited)`)
}
if (process.argv[1]?.endsWith('fetch-photos.ts')) await main()
