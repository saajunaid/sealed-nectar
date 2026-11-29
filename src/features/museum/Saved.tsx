import { Link } from '@tanstack/react-router'
import { character } from '../../content/misc'
import { displayName } from '../../content/meta'
import { eventRef, personRef, placeRef } from '../../content/lookup'
import { useSaved } from '../../lib/storage'
import { SaveButton, SectionHeader } from '../../components/ui'

export function Saved() {
  const { saved } = useSaved()
  const rows = saved.map((s) => {
    if (s.kind === 'person') { const p = personRef[s.id]; return p && { ...s, title: displayName(p), to: `/people/${s.id}` } }
    if (s.kind === 'event') { const e = eventRef[s.id]; return e && { ...s, title: e.title, to: `/timeline/${s.id}` } }
    if (s.kind === 'place') { const p = placeRef[s.id]; return p && { ...s, title: p.name, to: `/places/${s.id}` } }
    const c = character.find((x) => x.id === s.id); return c && { ...s, title: c.title, to: `/character` }
  }).filter(Boolean) as { kind: 'person' | 'event' | 'place' | 'character'; id: string; title: string; to: string }[]
  return (
    <div>
      <SectionHeader kicker="Your collection" title="Saved" lede="Everything you bookmark is kept on this device only." />
      {!rows.length ? <p className="card p-6 text-ink-soft">Nothing saved yet. Tap the bookmark on any person, event or place.</p> : (
        <ul className="flex flex-col gap-2 list-none p-0">
          {rows.map((r) => (
            <li key={r.kind + r.id} className="card p-3 flex items-center gap-3">
              <span className="tag">{r.kind}</span>
              <Link to={r.to} className="flex-1 font-semibold">{r.title}</Link>
              <SaveButton kind={r.kind} id={r.id} label={r.title} />
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
