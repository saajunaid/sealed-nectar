import { Link, useParams } from '@tanstack/react-router'
import { RotateCcw, Network } from 'lucide-react'
import { useMemo, useState } from 'react'
import { PERSON_CATEGORIES, displayName } from '../../content/meta'
import { people, personById } from '../../content/people'
import { eventRef } from '../../content/lookup'
import type { Person } from '../../schemas'
import { Arabic, DeepSections, DraftBadge, ModeBlock, Paras, PillRow, Quote, SaveButton, SearchInput, SectionHeader, SourceList } from '../../components/ui'
import { useTrackVisit } from './useTrackVisit'
import { NotFound } from './NotFound'

type Cat = (typeof PERSON_CATEGORIES)[number]['id'] | 'all' | 'tree'
const OPTIONS = [{ id: 'all' as const, label: 'All' }, ...PERSON_CATEGORIES, { id: 'tree' as const, label: 'Family tree' }]

export function People() {
  const [cat, setCat] = useState<Cat>('all')
  const [q, setQ] = useState('')
  const list = useMemo(() => {
    const s = q.toLowerCase()
    return people.filter((p) => (cat === 'all' || p.category === cat) && (!s || [p.name, p.arabic, p.roleLine, ...p.traits].join(' ').toLowerCase().includes(s)))
  }, [cat, q])
  return (
    <div>
      <SectionHeader kicker="Museum wing" title="People & relationships" lede="The family, companions, allies and opponents in his story ﷺ. Tap a card to flip it. Cards show names in calligraphy — we never show portraits of anyone." />
      <div className="card p-4 flex flex-col gap-3 mb-6">
        <SearchInput label="Search people" value={q} onChange={setQ} placeholder="Name, role or trait" />
        <PillRow label="Category" options={OPTIONS} value={cat} onChange={setCat} />
      </div>
      {cat === 'tree' ? <FamilyTree /> : (
        <>
          <p className="text-sm text-ink-soft mb-3" aria-live="polite">{list.length} people</p>
          <div className="grid gap-5" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))' }}>
            {list.map((p) => <FlipCard key={p.id} p={p} />)}
          </div>
        </>
      )}
    </div>
  )
}

function FlipCard({ p }: { p: Person }) {
  const [flipped, setFlipped] = useState(false)
  const cat = PERSON_CATEGORIES.find((c) => c.id === p.category)?.label
  return (
    <div className={`flip-card ${flipped ? 'is-flipped' : ''}`}>
      <div className="flip-card-inner">
        <div className="flip-face" aria-hidden={flipped}>
          <div className="relative h-28 -mx-5 -mt-5 mb-2 grid place-items-center bg-surface-low overflow-hidden">
            <div className="geo-pattern absolute inset-0" aria-hidden />
            <Arabic className="relative text-3xl text-primary px-3 text-center">{p.arabic}</Arabic>
          </div>
          <span className="label">{cat}</span>
          <h3 className="h-card">{displayName(p)}</h3>
          <p className="text-sm m-0">{p.roleLine}</p>
          <p className="text-xs text-ink-soft m-0 font-label">{p.dates}</p>
          <div className="flex flex-wrap gap-1 mt-auto">{p.traits.slice(0, 3).map((t) => <span key={t} className="tag">{t}</span>)}</div>
          <div className="flex gap-2 mt-2">
            <button type="button" className="btn flex-1" onClick={() => setFlipped(true)} aria-label={`Flip card: more about ${p.name}`} tabIndex={flipped ? -1 : 0}><RotateCcw size={16} aria-hidden /> Flip</button>
            <SaveButton kind="person" id={p.id} label={p.name} />
          </div>
        </div>
        <div className="flip-face flip-back" aria-hidden={!flipped}>
          <h3 className="h-card">{displayName(p)}</h3>
          <span className="label">Role in the Seerah</span>
          <ModeBlock kids={<p className="text-sm m-0">{p.kids[0]}</p>} deep={<p className="text-sm m-0">{p.deep.story[0]}</p>} />
          <span className="label mt-1">Remembered for</span>
          <p className="text-sm m-0">{p.deep.remembered[0].split('. ').slice(0, 2).join('. ')}{p.deep.remembered[0].includes('. ') ? '.' : ''}</p>
          <div className="flex gap-2 mt-auto pt-2">
            <Link to="/people/$id" params={{ id: p.id }} className="btn btn-primary flex-1" tabIndex={flipped ? 0 : -1}>Read more</Link>
            <button type="button" className="btn" onClick={() => setFlipped(false)} tabIndex={flipped ? 0 : -1} aria-label={`Flip back: ${p.name}`}><RotateCcw size={16} aria-hidden /></button>
          </div>
        </div>
      </div>
    </div>
  )
}

const REL_LABEL: Record<string, string> = { spouse: 'Spouse', child: 'Child', parent: 'Parent', grandparent: 'Grandparent', grandchild: 'Grandchild', sibling: 'Sibling', uncle: 'Uncle', aunt: 'Aunt', cousin: 'Cousin', foster: 'Foster relation', 'in-law': 'In-law' }

export function PersonDetail() {
  const { id } = useParams({ from: '/people/$id' })
  const p = personById.get(id)
  useTrackVisit(p ? `/people/${id}` : null, p?.name ?? '')
  if (!p) return <NotFound what="person" />
  return (
    <article className="flex flex-col gap-6">
      <Link to="/people" className="text-sm">← All people</Link>
      <header className="hero-card p-6 flex flex-col sm:flex-row gap-6 items-start sm:items-center">
        <Arabic className="text-4xl sm:text-5xl text-primary">{p.arabic}</Arabic>
        <div className="flex-1">
          <span className="label">{PERSON_CATEGORIES.find((c) => c.id === p.category)?.label}</span>
          <h1 className="h-section">{displayName(p)}</h1>
          <p className="m-0">{p.roleLine}</p>
          <p className="text-sm text-ink-soft m-0 font-label">{p.dates}</p>
          <div className="flex flex-wrap gap-2 mt-2 items-center"><DraftBadge status={p.reviewStatus} />{p.traits.map((t) => <span key={t} className="tag">{t}</span>)}</div>
        </div>
        <SaveButton kind="person" id={p.id} label={p.name} />
      </header>
      <ModeBlock
        kids={<section className="card p-5 text-lg"><Paras paras={p.kids} /></section>}
        deep={<section className="card p-5"><DeepSections sections={[['Who they were', p.deep.who], ['Their story with the Prophet ﷺ', p.deep.story], ["What they're remembered for", p.deep.remembered], ['Passing', p.deep.passing]]} /></section>}
      />
      {p.quotes?.map((q, i) => <Quote key={i} text={q.text} source={q.source} />)}
      {p.relationships.length > 0 && (
        <section><h2 className="h-card mb-2">Family & relationships</h2>
          <ul className="flex flex-wrap gap-2 list-none p-0">{p.relationships.map((r) => { const o = personById.get(r.personId); return o && <li key={r.personId + r.type}><Link className="btn" to="/people/$id" params={{ id: o.id }}><span className="label">{REL_LABEL[r.type]}</span> {displayName(o)}</Link></li> })}</ul>
        </section>
      )}
      {p.eventIds.length > 0 && (
        <section><h2 className="h-card mb-2">In these events</h2>
          <ul className="flex flex-wrap gap-2 list-none p-0">{p.eventIds.map((eid) => { const e = eventRef[eid]; return e && <li key={eid}><Link className="btn" to="/timeline/$id" params={{ id: eid }}>{e.title}</Link></li> })}</ul>
        </section>
      )}
      <Link to="/quiz" search={{ person: p.id }} className="btn self-start">Quiz yourself on {p.name.split(' ')[0]}</Link>
      <SourceList refs={p.sourceRefs} />
    </article>
  )
}

/** Simple lineage tree for Banu Hashim and the household (spec §3.2.2). Names only — no portraits. */
function FamilyTree() {
  const N = ({ id, label }: { id?: string; label?: string }) => {
    const p = id ? personById.get(id) : undefined
    const text = label ?? (p ? displayName(p) : id)
    return p ? <Link to="/people/$id" params={{ id: p.id }} className="btn text-sm">{text}</Link> : <span className="btn text-sm cursor-default">{text}</span>
  }
  const Row = ({ title, ids }: { title: string; ids: string[] }) => (
    <div className="flex flex-col items-center gap-2"><span className="label">{title}</span><div className="flex flex-wrap justify-center gap-2">{ids.map((i) => <N key={i} id={i} />)}</div></div>
  )
  const Down = () => <div className="w-px h-6 bg-line-strong mx-auto" aria-hidden />
  return (
    <figure className="card p-5 overflow-x-auto m-0" aria-label="Family tree of Banu Hashim and the Prophet's household">
      <div className="flex items-center gap-2 mb-4"><Network size={20} className="text-primary" aria-hidden /><h2 className="h-card">Banu Hashim & the household</h2></div>
      <div className="flex flex-col items-center gap-1 min-w-[300px]">
        <Row title="Grandfather" ids={['abdul-muttalib']} />
        <Down />
        <Row title="His sons (the Prophet's father and uncles ﷺ)" ids={['abdullah-ibn-abdul-muttalib', 'abu-talib', 'hamzah', 'al-abbas', 'abu-lahab']} />
        <Down />
        <div className="flex flex-col items-center gap-1"><span className="label">'Abdullah + Aminah</span><div className="flex gap-2"><N id="abdullah-ibn-abdul-muttalib" /><N id="aminah" /></div></div>
        <Down />
        <div className="arch-card is-featured px-8"><span lang="ar" dir="rtl" className="text-3xl text-primary">مُحَمَّد ﷺ</span><span className="label">The Prophet Muhammad ﷺ</span></div>
        <Down />
        <Row title="Mothers of the Believers" ids={people.filter((p) => p.category === 'wives').map((p) => p.id)} />
        <Down />
        <Row title="His children" ids={people.filter((p) => p.category === 'children').map((p) => p.id)} />
        <Down />
        <Row title="Cousins raised close to him" ids={['ali', 'jafar']} />
        <p className="text-xs text-ink-soft mt-4 text-center max-w-prose">Simplified. Abu Talib's sons 'Ali and Ja'far (RA) were his cousins; 'Ali (RA) married his daughter Fatimah (RA). Halimah (foster mother) and Umm Ayman (his nurse) cared for him as a child.</p>
      </div>
    </figure>
  )
}
