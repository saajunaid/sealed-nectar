import { Link, useParams } from '@tanstack/react-router'
import { ChevronDown, Lightbulb, MapPin } from 'lucide-react'
import { useMemo, useState } from 'react'
import { ERAS, displayName } from '../../content/meta'
import { eventById, events } from '../../content/events'
import { personRef, placeRef } from '../../content/lookup'
import { photosForPlace } from '../../content/photos'
import type { TimelineEvent } from '../../schemas'
import { DeepSections, DraftBadge, ModeBlock, Paras, PillRow, Quote, SaveButton, SearchInput, SectionHeader, SourceList } from '../../components/ui'
import { Gallery } from '../../components/Photo'
import { useTrackVisit } from './useTrackVisit'
import { episodeForEvent } from '../../content/episodes'
import { useMode } from '../../lib/storage'
import { ArtPanel } from '../../art/kit'
import { BookOpenText } from 'lucide-react'
import { NotFound } from './NotFound'

type EraF = (typeof ERAS)[number]['id'] | 'all'
const OPTIONS = [{ id: 'all' as const, label: 'All eras' }, ...ERAS]
type KindF = 'all' | 'event' | 'major' | 'ghazwah' | 'sariyyah'
const KINDS: { id: KindF; label: string }[] = [{ id: 'all', label: 'Everything' }, { id: 'event', label: 'Life events' }, { id: 'major', label: 'Major battles' }, { id: 'ghazwah', label: 'Led by him ﷺ' }, { id: 'sariyyah', label: 'Missions sent' }]
const KIND_LABEL: Record<string, string> = { major: 'Major battle', ghazwah: 'Led by him ﷺ', sariyyah: 'Mission' }

export function Timeline() {
  const [era, setEra] = useState<EraF>('all')
  const [q, setQ] = useState('')
  const [kind, setKind] = useState<KindF>('all')
  const list = useMemo(() => {
    const s = q.toLowerCase()
    return events.filter((e) => (era === 'all' || e.era === era) && (kind === 'all' || (e.kind ?? 'event') === kind) && (!s || [e.title, e.summary, e.date.ceDisplay, e.date.hijriDisplay].join(' ').toLowerCase().includes(s)))
  }, [era, q, kind])
  return (
    <div>
      <SectionHeader kicker="Museum wing" title="Timeline & events" lede="Every era of the Seerah, in order. Dates are shown in both calendars (Hijri and CE); early dates are approximate." />
      <div className="card p-4 flex flex-col gap-3 mb-6">
        <SearchInput label="Search events" value={q} onChange={setQ} placeholder="e.g. Hira, Abyssinia, Badr" />
        <PillRow label="Era" options={OPTIONS} value={era} onChange={setEra} />
        <PillRow label="Type" options={KINDS} value={kind} onChange={setKind} />
      </div>
      <p className="text-sm text-ink-soft mb-3" aria-live="polite">{list.length} events</p>
      <ol className="relative list-none p-0 m-0 flex flex-col gap-4 border-l-2 border-line ml-2 pl-5">
        {list.map((e) => <EventCard key={e.id} e={e} />)}
      </ol>
      {!list.length && <p className="text-ink-soft">No events match.</p>}
    </div>
  )
}

function EventCard({ e }: { e: TimelineEvent }) {
  const [open, setOpen] = useState(false)
  return (
    <li className="relative">
      <span className="absolute -left-[29px] top-5 w-4 h-4 rounded-full bg-primary border-4 border-bg" aria-hidden />
      <article className="card p-5">
        <div className="flex flex-wrap items-baseline gap-2">
          <span className="label">{ERAS.find((x) => x.id === e.era)?.label}</span>
          {e.kind && KIND_LABEL[e.kind] && <span className="tag">{KIND_LABEL[e.kind]}</span>}
          {(e.leaderId || e.leaderName) && <span className="text-xs text-ink-soft">Led by {e.leaderId && personRef[e.leaderId] ? displayName(personRef[e.leaderId]) : e.leaderName}</span>}
          <span className="font-label text-sm text-secondary">{e.date.hijriDisplay} · {e.date.ceDisplay}{e.date.approx ? ' (approx.)' : ''}</span>
        </div>
        <div className="flex items-start gap-2 mt-1">
          <h2 className="h-card flex-1"><Link to="/timeline/$id" params={{ id: e.id }} className="text-ink no-underline hover:underline">{e.title}</Link></h2>
          <SaveButton kind="event" id={e.id} label={e.title} />
        </div>
        <p className="mt-2 mb-0">{e.summary}</p>
        <button type="button" className="btn mt-3" aria-expanded={open} onClick={() => setOpen(!open)}>
          <ChevronDown size={18} style={{ transform: open ? 'rotate(180deg)' : undefined, transition: 'transform 200ms' }} aria-hidden /> {open ? 'Hide the story' : 'Read the story'}
        </button>
        {open && (
          <div className="mt-4 flex flex-col gap-4">
            <ModeBlock kids={<Paras paras={e.kids} />} deep={<Paras paras={e.deep.whatHappened} />} />
            <p className="flex gap-2 items-start m-0 p-3 rounded-lg bg-tertiary-soft text-on-tertiary-soft"><Lightbulb size={18} className="shrink-0 mt-1" aria-hidden /><span><strong>Key lesson:</strong> {e.keyLesson}</span></p>
            <Links e={e} />
            <Link to="/timeline/$id" params={{ id: e.id }} className="btn btn-primary self-start">Open the full page</Link>
          </div>
        )}
      </article>
    </li>
  )
}

function Links({ e }: { e: TimelineEvent }) {
  return (
    <div className="flex flex-col gap-2">
      {e.personIds.length > 0 && <div className="flex flex-wrap gap-2 items-center"><span className="label">People</span>{e.personIds.map((id) => { const p = personRef[id]; return p && <Link key={id} to="/people/$id" params={{ id }} className="tag no-underline">{displayName(p)}</Link> })}</div>}
      {e.placeIds.length > 0 && <div className="flex flex-wrap gap-2 items-center"><span className="label">Places</span>{e.placeIds.map((id) => { const p = placeRef[id]; return p && <Link key={id} to="/places/$id" params={{ id }} className="tag no-underline">{p.name}</Link> })}</div>}
    </div>
  )
}

export function EventDetail() {
  const { id } = useParams({ from: '/timeline/$id' })
  const e = eventById.get(id)
  useTrackVisit(e ? `/timeline/${id}` : null, e?.title ?? '')
  if (!e) return <NotFound what="event" />
  const idx = events.findIndex((x) => x.id === e.id)
  const prev = events[idx - 1], next = events[idx + 1]
  const photos = e.placeIds.flatMap((pid) => photosForPlace(pid)).slice(0, 3)
  const firstPlace = placeRef[e.placeIds[0]]
  return (
    <article className="flex flex-col gap-6">
      <Link to="/timeline" className="text-sm">← Timeline</Link>
      <header className="hero-card p-6">
        <span className="label">{ERAS.find((x) => x.id === e.era)?.label}</span>
        <h1 className="h-section mt-1">{e.title}</h1>
        <p className="font-label text-secondary mt-2 mb-0">{e.date.hijriDisplay} · {e.date.ceDisplay}{e.date.approx ? ' (approximate)' : ''}</p>
        {e.date.note && <p className="text-sm text-ink-soft mt-1 mb-0">{e.date.note}</p>}
        <p className="mt-3 mb-0 text-lg">{e.summary}</p>
        <div className="flex flex-wrap gap-2 mt-3 items-center"><DraftBadge status={e.reviewStatus} /><SaveButton kind="event" id={e.id} label={e.title} />
          {(e.mapView || firstPlace) && <Link to="/map" search={{ event: e.id }} className="btn"><MapPin size={18} aria-hidden /> See on the map</Link>}
        </div>
      </header>
      <StoryBox eventId={e.id} />
      <ModeBlock
        kids={<section className="card p-5 text-lg"><Paras paras={e.kids} /></section>}
        deep={<section className="card p-5"><DeepSections sections={[['What happened', e.deep.whatHappened], ['Who was there', e.deep.whoWasThere], ['Where', e.deep.where], ['Why it matters', e.deep.whyItMatters], ['A lesson for us', e.deep.lesson]]} /></section>}
      />
      {e.reportsDiffer && (
        <aside className="card p-5" style={{ borderLeft: '4px solid var(--warning)' }}>
          <h2 className="h-card">Where reports differ</h2>
          <p>{e.reportsDiffer.summary}</p>
          <p className="m-0"><strong>The Sealed Nectar's view:</strong> {e.reportsDiffer.bookView}</p>
        </aside>
      )}
      {e.quotes?.map((q, i) => <Quote key={i} text={q.text} source={q.source} />)}
      <p className="flex gap-2 items-start m-0 p-4 rounded-lg bg-tertiary-soft text-on-tertiary-soft"><Lightbulb size={20} className="shrink-0 mt-0.5" aria-hidden /><span><strong>Key lesson:</strong> {e.keyLesson}</span></p>
      {photos.length > 0 && <section><h2 className="h-card mb-3">The places today</h2><Gallery photos={photos} scene={firstPlace?.scene ?? 'city'} title={e.title} /></section>}
      <Links e={e} />
      <Link to="/quiz" search={{ event: e.id }} className="btn self-start">Quiz yourself on this event</Link>
      <SourceList refs={e.sourceRefs} />
      <nav className="flex justify-between gap-2" aria-label="Previous and next event">
        {prev ? <Link to="/timeline/$id" params={{ id: prev.id }} className="btn">← {prev.title}</Link> : <span />}
        {next ? <Link to="/timeline/$id" params={{ id: next.id }} className="btn text-right">{next.title} →</Link> : <span />}
      </nav>
    </article>
  )
}

/** In Story mode, an event page leads with its comic episode (or says one is coming). */
function StoryBox({ eventId }: { eventId: string }) {
  const [mode] = useMode()
  if (mode !== 'story') return null
  const ep = episodeForEvent(eventId)
  if (!ep) return <p className="card p-4 m-0 flex gap-2 items-center"><BookOpenText size={18} aria-hidden /> The comic for this event is coming soon — here is the Kids version meanwhile.</p>
  return (
    <Link to="/story/$id" params={{ id: ep.id }} className="card overflow-hidden grid sm:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] no-underline text-ink">
      <ArtPanel art={ep.cover} id={`evt-cover-${ep.id}`} title={`Cover: ${ep.title}`} />
      <div className="p-5 flex flex-col gap-2 justify-center">
        <span className="label">Story Mode · Episode {ep.number}</span>
        <strong className="h-card">{ep.title}</strong>
        <span className="text-ink-soft">{ep.subtitle}</span>
        <span className="btn btn-primary self-start mt-2"><BookOpenText size={18} aria-hidden /> Read the comic</span>
      </div>
    </Link>
  )
}
