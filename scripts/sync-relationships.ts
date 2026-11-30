/**
 * Keeps people.json relationships consistent with family.json, in both directions:
 * wife ↔ child (parent/child), daughter ↔ husband (spouse), husband ↔ child, grandparents.
 * Only ADDS missing links between people who have cards; never removes links an editor wrote.
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

type Rel = { type: string; personId: string }
type P = { id: string; relationships: Rel[] }
const C = join(import.meta.dirname, '..', 'src', 'content')
const people: P[] = JSON.parse(readFileSync(join(C, 'people.json'), 'utf8'))
const fam = JSON.parse(readFileSync(join(C, 'family.json'), 'utf8'))
const byId = new Map(people.map((p) => [p.id, p]))
let added = 0
/** In `a`'s card, `b` is `type` (e.g. link('fatimah','khadijah','parent') = Khadijah is Fatimah's parent). */
function link(a: string, b: string, type: string) {
  const pa = byId.get(a)
  if (!pa || !byId.has(b) || a === b) return
  if (pa.relationships.some((r) => r.personId === b)) return
  pa.relationships.push({ type, personId: b }); added++
}
const PROPHET_CHILDREN = new Set<string>()
for (const w of fam.wives) for (const c of w.children) { link(c, w.personId, 'parent'); link(w.personId, c, 'child'); PROPHET_CHILDREN.add(c) }
for (const w of fam.wives) if (w.father?.personId) { link(w.personId, w.father.personId, 'parent'); link(w.father.personId, w.personId, 'child') }
const kids = [...PROPHET_CHILDREN]
for (const a of kids) for (const b of kids) link(a, b, 'sibling')
for (const d of fam.daughters) {
  const children = d.children.filter((c: { personId?: string }) => c.personId).map((c: { personId: string }) => c.personId)
  for (const h of d.husbands) if (h.personId) {
    link(d.personId, h.personId, 'spouse'); link(h.personId, d.personId, 'spouse')
    for (const c of children) { link(c, h.personId, 'parent'); link(h.personId, c, 'child') }
  }
  for (const c of children) {
    link(c, d.personId, 'parent'); link(d.personId, c, 'child')
    const mother = fam.wives.find((w: { children: string[] }) => w.children.includes(d.personId))
    if (mother) { link(c, mother.personId, 'grandparent'); link(mother.personId, c, 'grandchild') }
  }
  for (const a of children) for (const b of children) link(a, b, 'sibling')
}
writeFileSync(join(C, 'people.json'), JSON.stringify(people, null, 1) + '\n')
console.log(`sync-relationships: added ${added} links`)
