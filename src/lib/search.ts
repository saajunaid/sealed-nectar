import { events, people, places, displayName } from '../content'

export interface SearchHit { kind: 'person' | 'event' | 'place'; id: string; title: string; subtitle: string; to: string }

const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[’'`ʿʾ-]/g, '')

const index: (SearchHit & { hay: string })[] = [
  ...people.map((p) => ({ kind: 'person' as const, id: p.id, title: displayName(p), subtitle: p.roleLine, to: `/people/${p.id}`, hay: norm([p.name, p.arabic, p.roleLine, p.traits.join(' ')].join(' ')) })),
  ...events.map((e) => ({ kind: 'event' as const, id: e.id, title: e.title, subtitle: `${e.date.ceDisplay} · ${e.date.hijriDisplay}`, to: `/timeline/${e.id}`, hay: norm([e.title, e.summary].join(' ')) })),
  ...places.map((p) => ({ kind: 'place' as const, id: p.id, title: p.name, subtitle: `${p.city} · ${p.region}`, to: `/places/${p.id}`, hay: norm([p.name, p.arabic, p.city, p.region, p.summary].join(' ')) })),
]

export function search(q: string, limit = 20): SearchHit[] {
  const terms = norm(q).split(/\s+/).filter(Boolean)
  if (!terms.length) return []
  return index
    .map((h) => ({ h, s: terms.every((t) => h.hay.includes(t)) ? (norm(h.title).includes(terms[0]) ? 2 : 1) : 0 }))
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s)
    .slice(0, limit)
    .map(({ h }) => ({ kind: h.kind, id: h.id, title: h.title, subtitle: h.subtitle, to: h.to }))
}
