import { Link } from '@tanstack/react-router'
import { ArrowRight, Map } from 'lucide-react'
import { events, people, places, quizzes } from '../../content'
import { useLastVisited, useStore } from '../../lib/storage'
import { NAV } from '../../components/shell/nav'
import { OrnamentRule } from '../../components/ui'

const PHASES = [
  { label: 'Before Prophethood', from: 571, to: 610, color: 'var(--data-3)', note: '40 years: birth, youth, marriage' },
  { label: 'Makkan period', from: 610, to: 622, color: 'var(--data-1)', note: '13 years: revelation, da\'wah, patience' },
  { label: 'Madinan period', from: 622, to: 632, color: 'var(--data-2)', note: '10 years: community, treaties, Hajj' },
]

export function Overview() {
  const [last] = useLastVisited()
  const [best] = useStore<Record<string, number>>('quizBest', {})
  const span = 632 - 571
  return (
    <div className="flex flex-col gap-10">
      <section className="hero-card p-6 sm:p-10 grid gap-6 md:grid-cols-[1.4fr_1fr] items-center">
        <div>
          <span className="label">A digital museum of the Seerah</span>
          <h1 className="h-display mt-2">The life of the Prophet Muhammad <span className="text-primary">ﷺ</span></h1>
          <p className="lede mt-3">Walk through the places, people and events of his life ﷺ — from the Year of the Elephant to the Farewell Hajj. Real photos, a real map, and two reading levels: <strong>Kids</strong> and <strong>Deep-dive</strong>.</p>
          <div className="flex flex-wrap gap-2 mt-5">
            <Link to="/timeline" className="btn btn-primary">Start the timeline <ArrowRight size={18} aria-hidden /></Link>
            <Link to="/map" search={{ route: 'hijrah' }} className="btn"><Map size={18} aria-hidden /> Follow the Hijrah</Link>
          </div>
        </div>
        <div className="text-center" aria-hidden>
          <span lang="ar" dir="rtl" className="block text-primary" style={{ fontSize: 'clamp(4rem, 3rem + 6vw, 8rem)', lineHeight: 1.2 }}>مُحَمَّد ﷺ</span>
          <span className="label">Muhammad, the Messenger of Allah</span>
        </div>
      </section>

      {last && (
        <Link to={last.path} className="card p-4 flex items-center gap-3 no-underline text-ink">
          <span className="label">Continue where you left off</span>
          <strong className="flex-1">{last.title}</strong>
          <ArrowRight size={18} aria-hidden />
        </Link>
      )}

      <section aria-labelledby="stats">
        <h2 id="stats" className="sr-only">Key numbers</h2>
        <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
          {[
            ['Mission', '23 years', 'of revelation'],
            ['In Makkah', '13 years', 'calling to Allah'],
            ['In Madinah', '10 years', 'building a community'],
            ['His life', '63 years', 'lunar years, 571–632 CE'],
          ].map(([k, v, n], i) => (
            <div key={k} className={`arch-card ${i === 0 ? 'is-featured' : ''}`}>
              <span className="label">{k}</span>
              <span className="font-headline font-extrabold" style={{ fontSize: 'clamp(1.6rem, 1.3rem + 1vw, 2.2rem)' }}>{v}</span>
              <span className="text-sm font-semibold text-tertiary">{n}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="card p-5 sm:p-6" aria-labelledby="phases">
        <OrnamentRule>Phases of the Seerah</OrnamentRule>
        <h2 id="phases" className="sr-only">Phases of the Seerah</h2>
        <svg viewBox="0 0 600 70" className="w-full mt-4" role="img" aria-label="Timeline bar: 40 years before Prophethood (571–610 CE), 13 years in Makkah (610–622), 10 years in Madinah (622–632).">
          {PHASES.map((p) => {
            const x = ((p.from - 571) / span) * 600, w = ((p.to - p.from) / span) * 600
            return (
              <g key={p.label}>
                <rect x={x} y={8} width={w - 2} height={30} rx={6} fill={p.color} />
                <text x={x + 6} y={58} fontSize={12} fill="var(--on-surface-variant)">{p.from}</text>
              </g>
            )
          })}
          <text x={594} y={58} fontSize={12} fill="var(--on-surface-variant)" textAnchor="end">632 CE</text>
        </svg>
        <ul className="grid gap-2 sm:grid-cols-3 mt-3 list-none p-0">
          {PHASES.map((p) => (
            <li key={p.label} className="flex gap-2 items-start text-sm">
              <span className="inline-block w-3 h-3 rounded-sm mt-1.5 shrink-0" style={{ background: p.color }} aria-hidden />
              <span><strong>{p.label}</strong> ({p.from}–{p.to}) — {p.note}</span>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="dir">
        <OrnamentRule>Museum wings</OrnamentRule>
        <h2 id="dir" className="sr-only">Museum wings</h2>
        <div className="grid gap-4 mt-4" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))' }}>
          {NAV.filter((n) => !['/', '/saved', '/about'].includes(n.to)).map((n) => (
            <Link key={n.to} to={n.to} className="card p-4 flex gap-3 items-center no-underline text-ink hover:shadow-lg">
              <n.icon size={22} className="text-primary shrink-0" aria-hidden />
              <span><strong className="block">{n.title}</strong>
                <span className="text-sm text-ink-soft">{
                  n.to === '/people' ? `${people.length} people` : n.to === '/timeline' ? `${events.length} events` : n.to === '/mosques' ? `${places.filter((p) => p.sections.includes('mosques')).length} mosques` : n.to === '/places' ? `${places.filter((p) => p.sections.includes('geography')).length} mountains & wells` : n.to === '/quiz' ? `${quizzes.length} questions` : n.to === '/map' ? 'Real map, works offline' : n.to === '/guide' ? `${places.filter((p) => p.sections.includes('guide')).length} places to visit` : 'Explore'
                }</span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      {Object.keys(best).length > 0 && (
        <section className="card p-5">
          <OrnamentRule>Your best quiz scores</OrnamentRule>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2 list-none p-0">
            {Object.entries(best).map(([k, v]) => <li key={k} className="flex justify-between"><span>{k.replace(':', ' · ')}</span><strong>{v}%</strong></li>)}
          </ul>
        </section>
      )}
    </div>
  )
}
