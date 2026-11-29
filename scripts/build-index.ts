/**
 * Generates src/content/index.gen.json: a small lookup (names, titles, cities, photo ids, counts) so pages can
 * link to other collections without bundling them. Runs before dev/build/lint/test; gitignored, never edited.
 */
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const C = join(import.meta.dirname, '..', 'src', 'content')
const read = (f: string) => JSON.parse(readFileSync(join(C, f), 'utf8'))
type Ev = { id: string; title: string; era: string; order: number; summary: string; date: { ceDisplay: string; hijriDisplay: string } }
type Pl = { id: string; name: string; arabic: string; city: string; region: string; summary: string; scene: string; sections: string[]; photoIds: string[] }
const people = read('people.json'), events = read('timeline.json'), places = read('places.json'), photos = read('photos.json')
const verified = new Set(photos.filter((p: { verified: boolean }) => p.verified).map((p: { id: string }) => p.id))
const quizCount = readdirSync(join(C, 'quizzes')).reduce((n, f) => n + read(`quizzes/${f}`).length, 0)

const index = {
  people: Object.fromEntries(people.map((p: Record<string, string>) => [p.id, { name: p.name, honorific: p.honorific, category: p.category, roleLine: p.roleLine, arabic: p.arabic }])),
  events: Object.fromEntries((events as Ev[]).map((e) => [e.id, { title: e.title, era: e.era, order: e.order, ce: e.date.ceDisplay, hijri: e.date.hijriDisplay, summary: e.summary }])),
  places: Object.fromEntries((places as Pl[]).map((p) => [p.id, { name: p.name, arabic: p.arabic, city: p.city, region: p.region, summary: p.summary, scene: p.scene, sections: p.sections, photoIds: p.photoIds.filter((id: string) => verified.has(id)) }])),
  counts: {
    people: people.length,
    events: events.length,
    quizzes: quizCount,
    mosques: places.filter((p: { sections: string[] }) => p.sections.includes('mosques')).length,
    geography: places.filter((p: { sections: string[] }) => p.sections.includes('geography')).length,
    guide: places.filter((p: { sections: string[] }) => p.sections.includes('guide') || p.sections.includes('sites')).length,
    places: places.length,
    verifiedPhotos: verified.size,
  },
}
writeFileSync(join(C, 'index.gen.json'), JSON.stringify(index))
console.log(`index.gen.json: ${(JSON.stringify(index).length / 1024).toFixed(0)} KB`)
