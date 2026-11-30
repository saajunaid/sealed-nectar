/**
 * Content rules that MUST fail the build (spec §5 "Content tests", §2, DEPICTION_POLICY.md).
 */
import { describe, expect, it } from 'vitest'
import type { Person, Photo, Place, QuizQuestion, TimelineEvent } from '../src/schemas'
import { allContentText, readDir, readJson } from './load'

const people = readJson<Person[]>('people.json')
const events = readJson<TimelineEvent[]>('timeline.json')
const places = readJson<Place[]>('places.json')
const photos = readJson<Photo[]>('photos.json')
const quizzes = readDir<QuizQuestion[]>('quizzes').flatMap((d) => d.data)
const personIds = new Set(people.map((p) => p.id))
const eventIds = new Set(events.map((e) => e.id))
const placeIds = new Set(places.map((p) => p.id))
const photoIds = new Set(photos.map((p) => p.id))

/** Walk any JSON value, yielding every object with its path. */
function* objects(v: unknown, path = '$'): Generator<[string, Record<string, unknown>]> {
  if (Array.isArray(v)) for (let i = 0; i < v.length; i++) yield* objects(v[i], `${path}[${i}]`)
  else if (v && typeof v === 'object') {
    yield [path, v as Record<string, unknown>]
    for (const [k, c] of Object.entries(v)) yield* objects(c, `${path}.${k}`)
  }
}
function* strings(v: unknown, path = '$'): Generator<[string, string]> {
  if (typeof v === 'string') yield [path, v]
  else if (Array.isArray(v)) for (let i = 0; i < v.length; i++) yield* strings(v[i], `${path}[${i}]`)
  else if (v && typeof v === 'object') for (const [k, c] of Object.entries(v)) yield* strings(c, `${path}.${k}`)
}
const all = allContentText().map(([f, t]) => [f, JSON.parse(t)] as const)

describe('speech policy (§2.2)', () => {
  it('no speech bubbles or narrator panels anywhere (DEPICTION_POLICY S1, D4)', () => {
    for (const [file, data] of all)
      for (const [p, o] of objects(data)) {
        expect('bubble' in o, `${file} ${p}: speech bubble`).toBe(false)
        expect(o.type === 'narrator' || 'speaker' in o && !('source' in o) && !('text' in o), `${file} ${p}: narrator/speaker panel`).toBe(false)
      }
  })
  it('every quote has a complete source', () => {
    for (const [file, data] of all)
      for (const [p, o] of objects(data)) {
        if (!('quote' in o) && !('quotes' in o)) continue
        const qs = (('quotes' in o ? o.quotes : [o.quote]) ?? []) as Record<string, unknown>[]
        for (const q of qs) {
          const s = q?.source as Record<string, unknown> | undefined
          expect(s, `${file} ${p}: quote without source`).toBeTruthy()
          const ok = (s!.kind === 'quran' && s!.surah && s!.ayah) || (s!.kind === 'hadith' && s!.collection && s!.number)
          expect(ok, `${file} ${p}: quote source must be Qur'an surah:ayah or hadith collection+number`).toBeTruthy()
        }
      }
  })
})

describe('depiction policy (D5, P1–P5)', () => {
  it('person names carry no honorific (displayName adds it once)', () => {
    for (const p of people) expect(/\((RA|AS)\)|ﷺ/.test(p.name), `${p.id}: "${p.name}"`).toBe(false)
  })
  it('people have no image/portrait fields', () => {
    for (const p of people) for (const k of ['image', 'photo', 'portrait', 'photoIds', 'img']) expect(k in p, `${p.id}.${k}`).toBe(false)
  })
  it('every displayed photo is verified and fully credited', () => {
    const displayed = new Set(places.flatMap((p) => p.photoIds))
    for (const ph of photos.filter((x) => displayed.has(x.id))) {
      expect(ph.verified, `${ph.id} not verified`).toBe(true)
      for (const k of ['author', 'licence', 'sourcePage'] as const) expect(ph[k], `${ph.id} missing ${k}`).toBeTruthy()
    }
  })
})

describe('places (§3.3, §7.6)', () => {
  it('every place has coordinates rounded to 3 dp and marked approximate', () => {
    for (const p of places) {
      expect(p.coords, p.id).toBeTruthy()
      expect(p.coords.approx).toBe(true)
      for (const n of [p.coords.lat, p.coords.lng]) expect(Math.round(n * 1000) / 1000, `${p.id} not 3 dp`).toBe(n)
    }
  })
})

describe('cross-references', () => {
  it('events → people, places', () => {
    for (const e of events) {
      for (const id of e.personIds) expect(personIds.has(id), `${e.id} → person ${id}`).toBe(true)
      for (const id of e.placeIds) expect(placeIds.has(id), `${e.id} → place ${id}`).toBe(true)
    }
  })
  it('people → events, relationships', () => {
    for (const p of people) {
      for (const id of p.eventIds) expect(eventIds.has(id), `${p.id} → event ${id}`).toBe(true)
      for (const r of p.relationships) expect(personIds.has(r.personId), `${p.id} → rel ${r.personId}`).toBe(true)
    }
  })
  it('places → events, photos; photos → places', () => {
    for (const p of places) {
      for (const id of p.eventIds) expect(eventIds.has(id), `${p.id} → event ${id}`).toBe(true)
      for (const id of p.photoIds) expect(photoIds.has(id), `${p.id} → photo ${id}`).toBe(true)
    }
    for (const ph of photos) expect(placeIds.has(ph.placeId), `${ph.id} → place ${ph.placeId}`).toBe(true)
  })
  it('family tree → people (every personId exists)', () => {
    const fam = readJson<Record<string, unknown>>('family.json')
    for (const [p, o] of objects(fam)) if (typeof o.personId === 'string') expect(personIds.has(o.personId), `family ${p} → ${o.personId}`).toBe(true)
    for (const w of fam.wives as { children: string[] }[]) for (const c of w.children) expect(personIds.has(c), `family child ${c}`).toBe(true)
  })
  it('quizzes → events, people, places', () => {
    for (const q of quizzes) {
      if (q.eventId) expect(eventIds.has(q.eventId), `${q.id} → ${q.eventId}`).toBe(true)
      if (q.personId) expect(personIds.has(q.personId), `${q.id} → ${q.personId}`).toBe(true)
      if (q.placeId) expect(placeIds.has(q.placeId), `${q.id} → ${q.placeId}`).toBe(true)
    }
  })
})

describe('Umrah & duas (§2.4)', () => {
  const duas = readJson<Record<string, unknown>[]>('duas.json')
  it('every dua has a source link, grading and arabicSourceUrl', () => {
    for (const d of duas) {
      expect((d.source as { url?: string })?.url, `${d.id} source link`).toBeTruthy()
      expect(d.grading, `${d.id} grading`).toBeTruthy()
      expect(d.arabicSourceUrl, `${d.id} arabicSourceUrl`).toBeTruthy()
    }
  })
  it('no "dua for round N" entries anywhere', () => {
    const re = /\b(dua|supplication)s?\s+(for|of)\s+(the\s+)?(round|circuit|lap|shawt)\s*(\d|one|two|three|four|five|six|seven|first|second|third)/i
    const re2 = /\b(round|circuit|lap)\s*\d+\s*(dua|supplication)/i
    for (const [file, data] of all) for (const [p, s] of strings(data)) expect(re.test(s) || re2.test(s), `${file} ${p}: "${s.slice(0, 80)}"`).toBe(false)
  })
})

describe('accuracy wording (§7)', () => {
  const banned: [RegExp, string][] = [
    [/\bexact (site|spot|location)\b/i, '§7.6 remove "exact site" claims'],
    [/CE\s*[−-]\s*621/, '§7.4 CE − 621'],
    [/era of ['’]?isa/i, '§7.3 anachronistic "Era of \'Isa" dating'],
    [/sermon (on|atop|from) (mount |jabal )?(arafat|al-rahmah|ar-rahmah)/i, '§7.2 Farewell Sermon was in Batn ‘Uranah'],
    [/slain by the (very )?man he (once )?enslaved/i, '§7.8 Umayyah oversimplification'],
  ]
  it('no banned phrasings', () => {
    for (const [file, data] of all) for (const [p, s] of strings(data)) for (const [re, why] of banned) expect(re.test(s), `${file} ${p}: ${why}`).toBe(false)
  })
  it('weak traditions are labelled (§7.7)', () => {
    const claims = [/seventy prophets/i, /command posts?/i, /cloud .*shad/i, /shaded by a cloud/i]
    for (const [file, data] of all)
      for (const [p, s] of strings(data))
        for (const re of claims)
          if (re.test(s)) expect(/tradition holds|a weaker report|some reports|it is commonly said|later tradition|is said to/i.test(s), `${file} ${p}: unlabelled tradition "${s.slice(0, 90)}"`).toBe(true)
  })
  it('honorific ﷺ follows "the Prophet" in prose (heuristic, §2.3)', () => {
    // "the Prophet" referring to him ﷺ must be followed by ﷺ (allowing "the Prophet's ... ﷺ"? no — require directly).
    const re = /\bthe Prophet(?!\s*ﷺ|['’]s|s\b|hood|ic|\s+(Yunus|Musa|'?Isa|Ibrahim|Isma'?il|Nuh|Adam|Harun|Yusuf|Sulayman|Dawud))/g
    for (const [file, data] of all)
      for (const [p, s] of strings(data)) {
        const m = s.match(re)
        expect(m, `${file} ${p}: "the Prophet" without ﷺ in "${s.slice(0, 100)}"`).toBeNull()
      }
  })
  it('every content item has sourceRefs and a reviewStatus', () => {
    for (const x of [...people, ...events, ...places, ...quizzes]) {
      expect(x.sourceRefs.length, x.id).toBeGreaterThan(0)
      expect(['draft', 'reviewed']).toContain(x.reviewStatus)
    }
  })
})

describe('Story Mode episodes (spec §3.5, DEPICTION_POLICY D4/S1–S2)', () => {
  type PanelLike = { type: string; alt?: string; caption?: string; text?: string; quote?: { arabic?: string; source: { kind: string; refChecked?: boolean } } }
  type Ep = { id: string; number: number; eventId: string; panels: PanelLike[] }
  const eps = readDir<Ep>('episodes').map((d) => d.data).sort((a, b) => a.number - b.number)
  const human = /\b(person|people|man|men|woman|women|boy|girl|child|children|soldier|soldiers|rider|figure|silhouette|shadow|face|hand|hands|crowd|angel|buraq|narrator)\b/i
  it('every main (non-expedition) timeline event has exactly one episode, numbered 1..n in story order', () => {
    const main = events.filter((e) => (e.kind ?? 'event') === 'event' || e.kind === 'major').sort((a, b) => a.order - b.order).map((e) => e.id)
    expect(eps.map((e) => e.eventId)).toEqual(main)
    expect(eps.map((e) => e.number)).toEqual(eps.map((_, i) => i + 1))
    for (const e of eps) expect(e.id).toBe(e.eventId)
  })
  it('each episode has 5–8 story quiz questions', () => {
    for (const e of eps) {
      const n = quizzes.filter((q) => q.set === 'story' && q.eventId === e.eventId).length
      expect(n >= 5 && n <= 8, `${e.id}: ${n} story questions`).toBe(true)
    }
  })
  it('panel alt text never describes a person, figure, angel or al-Buraq', () => {
    for (const e of eps) for (const [i, p] of e.panels.entries()) if (p.alt) expect(human.test(p.alt), `${e.id} panel ${i}: ${p.alt}`).toBe(false)
  })
  it('quote panels are Qur\'an only, checked, with Arabic; captions carry no quotation marks', () => {
    for (const e of eps)
      for (const [i, p] of e.panels.entries()) {
        if (p.type === 'quote') expect(p.quote?.source.kind === 'quran' && p.quote.source.refChecked === true && !!p.quote.arabic, `${e.id} panel ${i}`).toBe(true)
        const cap = String(p.caption ?? p.text ?? '')
        expect(/["“”]/.test(cap), `${e.id} panel ${i}: quotation marks in a caption`).toBe(false)
      }
  })
})
