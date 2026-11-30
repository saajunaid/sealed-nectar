/**
 * Story Mode comic reader (spec §3.5; owner decision: author-narrated captions, no drawn people, no speech bubbles).
 * Phone: one panel at a time (swipe / arrows). Desktop: pages of 4 panels. Print: A4 pages via the browser
 * (cover, 4 panels per page, page numbers, sources page) — "Save as PDF" makes a printable comic.
 */
import { Link, useParams } from '@tanstack/react-router'
import { Award, ChevronLeft, ChevronRight, Printer } from 'lucide-react'
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import type { z } from 'zod'
import { ArtPanel } from '../../art/kit'
import { episodeById, episodes } from '../../content/episodes'
import { eventRef } from '../../content/lookup'
import { ERAS } from '../../content/meta'
import type { Episode, Panel as PanelT } from '../../schemas'
import { useStore } from '../../lib/storage'
import { Arabic, SectionHeader, SourceList, DraftBadge } from '../../components/ui'
import { NotFound } from '../museum/NotFound'
import { ARCH, BURST, ZIGZAG, ribbonShape, slotShape } from './shapes'

type Ep = z.infer<typeof Episode>
type P = z.infer<typeof PanelT>

export function StoryList() {
  const [badges] = useStore<string[]>('badges', [])
  const groups = ERAS.map((era) => ({ era, eps: episodes.filter((e) => eventRef[e.eventId]?.era === era.id) })).filter((g) => g.eps.length)
  return (
    <div>
      <SectionHeader kicker="Story Mode" title="The Seerah as a comic" lede="The whole story, episode by episode, told by the author in captions — with places, animals, objects and light, never drawings of people. Read on screen or print each one as a comic book." />
      <p className="label mb-4">{badges.filter((b) => episodeById.has(b)).length} of {episodes.length} episodes read</p>
      {groups.map(({ era, eps }) => (
        <section key={era.id} aria-labelledby={`era-${era.id}`} className="mb-8">
          <h2 id={`era-${era.id}`} className="h-card mb-3">{era.label}</h2>
          <ol className="grid gap-5 list-none p-0 m-0" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))' }}>
            {eps.map((e) => (
              <li key={e.id} className="card overflow-hidden">
                <Link to="/story/$id" params={{ id: e.id }} className="block no-underline text-ink">
                  <ArtPanel art={e.cover} id={`cover-${e.id}`} title={`Cover: ${e.title}`} />
                  <div className="p-4">
                    <span className="label">Episode {e.number}</span>
                    <h3 className="h-card mt-1">{e.title}</h3>
                    <p className="text-sm text-ink-soft m-0 mt-1">{e.subtitle}</p>
                    {badges.includes(e.id) && <span className="tag mt-2"><Award size={12} aria-hidden /> Badge earned</span>}
                  </div>
                </Link>
              </li>
            ))}
          </ol>
        </section>
      ))}
    </div>
  )
}

/** Ink outline + clip shape around a panel (see shapes.ts). */
function Frame({ shape, slot, kind, children }: { shape: string; slot: number; kind: string; children: ReactNode }) {
  return (
    <div className={`comic-frame comic-frame-${kind}`} data-slot={slot} style={{ '--shape': shape } as CSSProperties}>
      {children}
    </div>
  )
}

/** Small eight-pointed star (geometric ornament) shown in the arch of quote panels. */
function Star() {
  return (
    <svg viewBox="-10 -10 20 20" className="comic-star" aria-hidden>
      <rect x="-6" y="-6" width="12" height="12" fill="#c9a13b" />
      <rect x="-6" y="-6" width="12" height="12" fill="#c9a13b" transform="rotate(45)" />
      <circle r="3" fill="#fffaf0" />
    </svg>
  )
}

function PanelView({ p, id, n, slot }: { p: P; id: string; n: number; slot: number }) {
  if (p.type === 'scene')
    return (
      <Frame shape={slotShape(slot)} slot={slot} kind="scene">
        <figure className="comic-panel">
          <ArtPanel art={p.art} id={`${id}-${n}`} title={p.alt} />
          <figcaption className="comic-caption">{p.caption}</figcaption>
        </figure>
      </Frame>
    )
  if (p.type === 'quote')
    return (
      <Frame shape={ARCH} slot={slot} kind="quote">
        <figure className="comic-panel comic-quote">
          <Star />
          {p.caption && <p className="comic-caption">{p.caption}</p>}
          <div className="comic-quote-body">
            {p.quote.arabic && <Arabic className="block text-2xl text-center leading-loose">{p.quote.arabic}</Arabic>}
            <blockquote className="m-0 italic">“{p.quote.text}”</blockquote>
            <cite className="text-sm not-italic">— {p.quote.source.url ? <a href={p.quote.source.url} target="_blank" rel="noopener noreferrer">{p.quote.source.label}</a> : p.quote.source.label}</cite>
          </div>
        </figure>
      </Frame>
    )
  if (p.type === 'fact')
    return (
      <Frame shape={ZIGZAG} slot={slot} kind="fact">
        <figure className="comic-panel comic-fact">
          <div className="comic-fact-inner">
            <span className="comic-burst-ink" style={{ clipPath: BURST }}><span className="comic-fact-title" style={{ clipPath: BURST }}>{p.title}</span></span>
            <p className="mt-3 mb-0 text-lg">{p.text}</p>
          </div>
        </figure>
      </Frame>
    )
  return (
    <Frame shape={slotShape(slot)} slot={slot} kind="scene">
      <figure className="comic-panel"><figcaption className="comic-caption">{'caption' in p ? p.caption : ''}</figcaption></figure>
    </Frame>
  )
}

export function StoryReader() {
  const { id } = useParams({ from: '/story/$id' })
  const ep = episodeById.get(id)
  if (!ep) return <NotFound what="episode" />
  return <Reader key={ep.id} ep={ep} />
}

function Reader({ ep }: { ep: Ep }) {
  const [i, setI] = useState(0)
  const [badges, setBadges] = useStore<string[]>('badges', [])
  const touch = useRef<number | null>(null)
  const n = ep.panels.length
  const go = (d: number) => setI((x) => Math.max(0, Math.min(n - 1, x + d)))
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1) }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  })
  const finished = i === n - 1
  useEffect(() => { if (finished && !badges.includes(ep.id)) setBadges([...badges, ep.id]) }, [finished, badges, ep.id, setBadges])
  const at = episodes.findIndex((e) => e.id === ep.id)
  const prev = episodes[at - 1], next = episodes[at + 1]
  const pages: P[][] = []
  for (let k = 0; k < n; k += 4) pages.push(ep.panels.slice(k, k + 4))

  return (
    <article className="comic">
      {/* Screen header (hidden in print) */}
      <header className="no-print flex flex-wrap items-center gap-3 mb-4">
        <Link to="/story" className="text-sm">← All episodes</Link>
        <span className="flex-1" />
        <DraftBadge status={ep.reviewStatus} />
        <button type="button" className="btn" onClick={() => window.print()}><Printer size={18} aria-hidden /> Print / save as PDF</button>
      </header>

      {/* Cover (first printed page) */}
      <section className="comic-page comic-cover-page">
        <Frame shape={ARCH} slot={0} kind="cover">
          <div className="comic-cover">
            <ArtPanel art={ep.cover} id={`cover-${ep.id}`} title={`Cover illustration for ${ep.title}`} />
            <div className="text-center p-4">
              <span className="label">Seerah Explorer · Episode {ep.number}</span>
              <div className="comic-ribbon-ink" style={{ clipPath: ribbonShape }}><h1 className="comic-title comic-ribbon" style={{ clipPath: ribbonShape }}>{ep.title}</h1></div>
              <p className="m-0">{ep.subtitle}</p>
            </div>
          </div>
        </Frame>
      </section>

      {/* Phone: one panel at a time */}
      <section className="comic-single no-print" aria-live="polite"
        onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
        onTouchEnd={(e) => { if (touch.current != null) { const dx = e.changedTouches[0].clientX - touch.current; if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1) } touch.current = null }}>
        <PanelView p={ep.panels[i]} id={ep.id} n={i} slot={i % 4} />
        <div className="flex items-center gap-2 mt-3">
          <button type="button" className="btn btn-icon" onClick={() => go(-1)} disabled={i === 0} aria-label="Previous panel"><ChevronLeft aria-hidden /></button>
          <div className="flex-1 h-2 rounded-full bg-surface-mid overflow-hidden" role="progressbar" aria-valuemin={1} aria-valuemax={n} aria-valuenow={i + 1} aria-label="Panel"><div className="h-full bg-primary" style={{ width: `${((i + 1) / n) * 100}%` }} /></div>
          <span className="label">{i + 1}/{n}</span>
          <button type="button" className="btn btn-icon" onClick={() => go(1)} disabled={finished} aria-label="Next panel"><ChevronRight aria-hidden /></button>
        </div>
      </section>

      {/* Desktop + print: pages of 4 panels */}
      <div className="comic-pages">
        {pages.map((pg, k) => (
          <section key={k} className="comic-page" aria-label={`Page ${k + 1}`}>
            <div className="comic-grid">{pg.map((p, j) => <PanelView key={j} p={p} id={ep.id} n={k * 4 + j} slot={j} />)}</div>
            <footer className="comic-folio">{ep.title} · page {k + 1} of {pages.length}</footer>
          </section>
        ))}
      </div>

      {finished && (
        <div className="no-print card p-5 mt-4 flex flex-wrap items-center gap-3">
          <Award className="text-primary" aria-hidden />
          <strong className="flex-1">Badge earned: {ep.badge.name}</strong>
          <Link to="/quiz" search={{ event: ep.eventId }} className="btn btn-primary">Take the episode quiz</Link>
          <Link to="/timeline/$id" params={{ id: ep.eventId }} className="btn">Read the full story</Link>
        </div>
      )}

      <nav className="no-print flex flex-wrap gap-3 mt-4" aria-label="Episodes">
        {prev && <Link to="/story/$id" params={{ id: prev.id }} className="btn"><ChevronLeft size={18} aria-hidden /> Episode {prev.number}: {prev.title}</Link>}
        <span className="flex-1" />
        {next && <Link to="/story/$id" params={{ id: next.id }} className="btn btn-primary">Episode {next.number}: {next.title} <ChevronRight size={18} aria-hidden /></Link>}
      </nav>

      <section className="comic-page comic-sources">
        <h2 className="h-card">About this comic</h2>
        <p>Told in our own words, following <em>The Sealed Nectar</em> by Safi-ur-Rahman al-Mubarakpuri, and the Qur'an. In keeping with Islamic tradition, no person is ever drawn. Draft — awaiting review by a scholar.</p>
        <SourceList refs={ep.sourceRefs} open />
      </section>
    </article>
  )
}
