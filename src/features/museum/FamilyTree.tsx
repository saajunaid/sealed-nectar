/**
 * Family tree (spec §3.2.2, user round 2): top to bottom — grandfather → parents & those who raised him →
 * the Prophet ﷺ → one column per wife (her father above, her children below) → daughters' families → household.
 * Names only: calligraphy/text nodes, never portraits. Data: src/content/family.json (+ people for names).
 */
import { Link } from '@tanstack/react-router'
import { Network } from 'lucide-react'
import type { ReactNode } from 'react'
import family from '../../content/family.json'
import { personRef } from '../../content/lookup'
import { displayName } from '../../content/meta'
import { Arabic } from '../../components/ui'

type Node = { personId?: string; name?: string; note?: string }

function PersonNode({ n, emphasis = false }: { n: Node; emphasis?: boolean }) {
  const p = n.personId ? personRef[n.personId] : undefined
  const label = p ? displayName(p) : n.name ?? n.personId ?? ''
  const cls = `block rounded-lg border px-3 py-2 text-sm text-center no-underline ${emphasis ? 'bg-primary-soft border-primary text-on-primary-soft font-semibold' : 'bg-surface border-line text-ink'}`
  const body = (
    <>
      <span className="block">{label}</span>
      {p?.arabic && <Arabic className="block text-xs text-ink-soft">{p.arabic}</Arabic>}
      {n.note && <span className="block text-xs text-ink-soft">{n.note}</span>}
    </>
  )
  return p && n.personId ? <Link to="/people/$id" params={{ id: n.personId }} className={`${cls} hover:border-primary`}>{body}</Link> : <span className={cls}>{body}</span>
}

const Down = () => <div className="w-px h-6 mx-auto bg-line-strong" aria-hidden />
function Tier({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col items-center gap-2 w-full" aria-label={title}>
      <h3 className="label text-center">{title}</h3>
      {children}
    </section>
  )
}
const Row = ({ nodes }: { nodes: Node[] }) => (
  <ul className="flex flex-wrap justify-center gap-2 list-none p-0 m-0">{nodes.map((n, i) => <li key={`${n.personId ?? n.name ?? ""}-${i}`}><PersonNode n={n} /></li>)}</ul>
)

export function FamilyTree() {
  return (
    <figure className="card p-4 sm:p-6 m-0" aria-labelledby="tree-title">
      <div className="flex items-center gap-2 mb-5"><Network size={20} className="text-primary" aria-hidden /><h2 id="tree-title" className="h-card">Family tree of the Prophet ﷺ</h2></div>
      <div className="flex flex-col items-center gap-1">
        <Tier title="Grandfather">
          <PersonNode n={family.grandfather} />
        </Tier>
        <Down />
        <Tier title="His children — father, uncles and aunts of the Prophet ﷺ">
          <Row nodes={family.grandfatherChildren} />
        </Tier>
        <Down />
        <Tier title="Parents">
          <Row nodes={family.parents} />
        </Tier>
        <div className="grid gap-3 sm:grid-cols-2 w-full max-w-3xl mt-3">
          <Tier title="Nurses"><Row nodes={family.nurses} /></Tier>
          <Tier title="Those who raised him"><Row nodes={family.carers} /></Tier>
        </div>
        <Down />
        <div className="arch-card is-featured px-10 my-1">
          <span lang="ar" dir="rtl" className="text-3xl text-primary">مُحَمَّد ﷺ</span>
          <span className="label">The Prophet Muhammad ﷺ</span>
        </div>
        <Down />
        <Tier title="His wives — each with her father (above) and children (below)">
          <ol className="grid gap-3 w-full list-none p-0 m-0" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(190px, 1fr))' }}>
            {family.wives.map((w, i) => (
              <li key={w.personId} className="rounded-xl border border-line bg-surface-low p-3 flex flex-col gap-1">
                <span className="label">#{i + 1}</span>
                {'father' in w && w.father ? (<><span className="text-xs text-ink-soft text-center">Father</span><PersonNode n={w.father} /><Down /></>) : null}
                <PersonNode n={{ personId: w.personId }} emphasis />
                {'note' in w && w.note && <p className="text-xs text-ink-soft m-0 text-center">{w.note}</p>}
                <Down />
                {w.children.length ? (
                  <><span className="text-xs text-ink-soft text-center">Children</span>{w.children.map((c) => <PersonNode key={c} n={{ personId: c }} />)}</>
                ) : <span className="text-xs text-ink-soft text-center">No children together</span>}
              </li>
            ))}
          </ol>
        </Tier>
        <Down />
        <Tier title="His daughters' families — husbands and grandchildren">
          <div className="grid gap-3 w-full sm:grid-cols-2 lg:grid-cols-4">
            {family.daughters.map((d) => (
              <div key={d.personId} className="rounded-xl border border-line bg-surface-low p-3 flex flex-col gap-1">
                <PersonNode n={{ personId: d.personId }} emphasis />
                <span className="text-xs text-ink-soft text-center">married</span>
                {d.husbands.map((h, i) => <PersonNode key={i} n={h} />)}
                {'note' in d && d.note && <p className="text-xs text-ink-soft m-0 text-center">{d.note}</p>}
                <Down />
                {d.children.length ? d.children.map((c, i) => <PersonNode key={i} n={c} />) : <span className="text-xs text-ink-soft text-center">No children</span>}
              </div>
            ))}
          </div>
        </Tier>
        <Down />
        <Tier title="His household">
          <Row nodes={family.household} />
        </Tier>
      </div>
      <figcaption className="text-xs text-ink-soft mt-5 text-center max-w-prose mx-auto">Names only — we never show portraits. Order of marriages and details follow <em>The Sealed Nectar</em> (“The Prophetic Household”); where reports differ, each person's card says so. Draft, awaiting review.</figcaption>
    </figure>
  )
}
