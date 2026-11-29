import { Link, useParams } from '@tanstack/react-router'
import { AlertTriangle, ExternalLink, MapPin } from 'lucide-react'
import { useMemo, useState } from 'react'
import { placeById, places } from '../../content/places'
import { photosForPlace } from '../../content/photos'
import { eventRef } from '../../content/lookup'
import type { Place } from '../../schemas'
import { Arabic, DeepSections, DraftBadge, ModeBlock, Paras, PillRow, SaveButton, SearchInput, SectionHeader, SourceList } from '../../components/ui'
import { Gallery, PhotoPicture } from '../../components/Photo'
import { useTrackVisit } from './useTrackVisit'
import { NotFound } from './NotFound'

type Variant = 'mosques' | 'geography' | 'guide'
const META: Record<Variant, { title: string; lede: string }> = {
  mosques: { title: 'Historic mosques', lede: 'Mosques connected with events of the Seerah, in Makkah and Madinah. Tap a card for the story and photos.' },
  geography: { title: 'Mountains & wells', lede: 'The mountains and wells that appear in the Seerah, and what they look like today.' },
  guide: { title: "Visitor's guide", lede: 'Seerah places you can visit in Makkah, Madinah, Badr, Ta\'if and Hudaybiyah. Practical details change — check before you go.' },
}

export function PlacesList({ variant }: { variant: Variant }) {
  const [q, setQ] = useState('')
  const [f1, setF1] = useState('all')
  const [f2, setF2] = useState('all')
  const base = places.filter((p) => p.sections.includes(variant) || (variant === 'guide' && p.sections.includes('sites')))
  const filter1 = variant === 'mosques'
    ? [{ id: 'all', label: 'All cities' }, { id: 'Makkah', label: 'Makkah' }, { id: 'Madinah', label: 'Madinah' }]
    : variant === 'geography'
      ? [{ id: 'all', label: 'All' }, { id: 'mountain', label: 'Mountains' }, { id: 'well', label: 'Wells' }]
      : [{ id: 'all', label: 'All' }, { id: 'Famous', label: 'Famous' }, { id: 'Hidden gem', label: 'Hidden gems' }]
  const regions = [{ id: 'all', label: 'All regions' }, ...[...new Set(base.map((p) => p.city))].map((c) => ({ id: c, label: c === 'Other' ? 'Arafat & Mina' : c }))]
  const list = useMemo(() => {
    const s = q.toLowerCase()
    return base.filter((p) => {
      const a = f1 === 'all' || (variant === 'mosques' ? p.city === f1 : variant === 'geography' ? p.kind === f1 : p.visiting.tier === f1)
      const b = variant !== 'guide' || f2 === 'all' || p.city === f2
      return a && b && (!s || [p.name, p.arabic, p.region, p.summary].join(' ').toLowerCase().includes(s))
    })
  }, [base, f1, f2, q, variant])
  return (
    <div>
      <SectionHeader kicker="Museum wing" title={META[variant].title} lede={META[variant].lede} />
      <div className="card p-4 flex flex-col gap-3 mb-6">
        <SearchInput label="Search places" value={q} onChange={setQ} placeholder="Name or region" />
        <PillRow label="Filter" options={filter1} value={f1} onChange={setF1} />
        {variant === 'guide' && <PillRow label="Region" options={regions} value={f2} onChange={setF2} />}
      </div>
      <p className="text-sm text-ink-soft mb-3" aria-live="polite">{list.length} places</p>
      <div className="grid gap-5" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(270px, 1fr))' }}>
        {list.map((p) => <PlaceCard key={p.id} p={p} guide={variant === 'guide'} />)}
      </div>
    </div>
  )
}

function PlaceCard({ p, guide }: { p: Place; guide: boolean }) {
  const ph = photosForPlace(p.id)[0]
  return (
    <article className="card visual-card">
      <Link to="/places/$id" params={{ id: p.id }} className="visual-scene block" aria-label={`${p.name}: open details`} tabIndex={-1}>
        <PhotoPicture photo={ph} scene={p.scene} sizes="(max-width: 640px) 100vw, 320px" />
        {p.visiting.tier && guide && <span className="tag absolute top-2 left-2">{p.visiting.tier}</span>}
      </Link>
      <div className="p-4 flex flex-col gap-2 flex-1">
        <div className="flex items-start gap-2">
          <div className="flex-1">
            <span className="label">{p.city} · {p.region}</span>
            <h2 className="h-card mt-1"><Link to="/places/$id" params={{ id: p.id }} className="text-ink no-underline hover:underline">{p.name}</Link></h2>
            <Arabic className="text-ink-soft">{p.arabic}</Arabic>
          </div>
          <SaveButton kind="place" id={p.id} label={p.name} />
        </div>
        <p className="text-sm m-0">{guide ? p.visiting.tips[0] : p.summary}</p>
        {guide && <p className="text-xs text-ink-soft m-0 mt-auto">Tips last checked {p.visiting.lastChecked}</p>}
      </div>
    </article>
  )
}

export function PlaceDetail() {
  const { id } = useParams({ from: '/places/$id' })
  const p = placeById.get(id)
  useTrackVisit(p ? `/places/${id}` : null, p?.name ?? '')
  if (!p) return <NotFound what="place" />
  const photos = photosForPlace(p.id)
  const { lat, lng } = p.coords
  return (
    <article className="flex flex-col gap-6">
      <Link to={p.sections.includes('mosques') ? '/mosques' : p.sections.includes('geography') ? '/places' : '/guide'} className="text-sm">← Back</Link>
      <header className="hero-card overflow-hidden grid md:grid-cols-[1.2fr_1fr]">
        <div className="p-6">
          <span className="label">{p.city} · {p.region} · {p.era}</span>
          <h1 className="h-section mt-1">{p.name}</h1>
          <Arabic className="text-2xl text-primary">{p.arabic}</Arabic>
          <p className="mt-3 mb-0">{p.summary}</p>
          <div className="flex flex-wrap gap-2 mt-4 items-center">
            <DraftBadge status={p.reviewStatus} />
            <SaveButton kind="place" id={p.id} label={p.name} />
            <Link to="/map" search={{ place: p.id }} className="btn"><MapPin size={18} aria-hidden /> On our map</Link>
            <a className="btn" href={`https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=16/${lat}/${lng}`} target="_blank" rel="noopener noreferrer">Open in Maps <ExternalLink size={14} aria-hidden /></a>
          </div>
          <p className="text-xs text-ink-soft mt-3 mb-0 font-label">≈ {lat.toFixed(3)}° N, {lng.toFixed(3)}° E (approximate)</p>
        </div>
        <div className="visual-scene md:aspect-auto min-h-[200px]"><PhotoPicture photo={photos[0]} scene={p.scene} eager sizes="(max-width: 768px) 100vw, 480px" /></div>
      </header>
      <ModeBlock
        kids={<section className="card p-5 text-lg"><Paras paras={p.kids} /></section>}
        deep={<section className="card p-5"><DeepSections sections={[['History', p.deep.history], ['Events here', p.deep.eventsHere], ['Today', p.deep.today]]} /></section>}
      />
      {p.traditionNotes && p.traditionNotes.length > 0 && (
        <aside className="card p-5" style={{ borderLeft: '4px solid var(--warning)' }}>
          <h2 className="h-card">Traditions about this place</h2>
          <p className="text-sm text-ink-soft">These are commonly told but less firmly sourced.</p>
          <ul className="m-0 pl-5">{p.traditionNotes.map((t, i) => <li key={i}>{t}</li>)}</ul>
        </aside>
      )}
      <section><h2 className="h-card mb-3">Photos</h2><Gallery photos={photos} scene={p.scene} title={p.name} /></section>
      <section className="card p-5">
        <h2 className="h-card">Visiting</h2>
        <ul className="pl-5">{p.visiting.tips.map((t, i) => <li key={i}>{t}</li>)}</ul>
        <p className="text-sm m-0 flex gap-2 items-center"><AlertTriangle size={16} className="text-warning" aria-hidden /> Last checked {p.visiting.lastChecked}. Opening times, permits and access change — re-check official sources (e.g. Nusuk) before you go.</p>
      </section>
      {p.eventIds.length > 0 && (
        <section><h2 className="h-card mb-2">Events here</h2>
          <ul className="flex flex-wrap gap-2 list-none p-0">{p.eventIds.map((eid) => { const e = eventRef[eid]; return e && <li key={eid}><Link className="btn" to="/timeline/$id" params={{ id: eid }}>{e.title}</Link></li> })}</ul>
        </section>
      )}
      <SourceList refs={p.sourceRefs} />
    </article>
  )
}
