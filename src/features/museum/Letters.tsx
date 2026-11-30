import { Link } from '@tanstack/react-router'
import { lazy, Suspense } from 'react'
import { letters } from '../../content/letters'
import { personRef } from '../../content/lookup'
import { displayName } from '../../content/meta'
import { DraftBadge, ModeBlock, Paras, Quote, SectionHeader, SourceList, DeepSections } from '../../components/ui'

const LettersMap = lazy(() => import('./LettersMap'))

export function Letters() {
  return (
    <div className="flex flex-col gap-6">
      <SectionHeader kicker="Museum wing" title="Letters to kings and rulers" lede="After the Treaty of al-Hudaybiyah, the Prophet ﷺ sent letters inviting the rulers around Arabia to Islam. Follow each envoy's journey and how each ruler responded." />
      <Suspense fallback={<div className="card p-5">Loading map…</div>}><LettersMap /></Suspense>
      {!letters.length && <p className="card p-5">The letters are being written.</p>}
      {letters.map((l) => {
        const envoy = l.envoyId ? personRef[l.envoyId] : undefined
        return (
          <article key={l.id} id={l.id} className="card p-5 flex flex-col gap-3">
            <header>
              <span className="label">{l.realm} · {l.hijriDisplay} · {l.ceDisplay}{l.approx ? ' (approx.)' : ''}</span>
              <h2 className="h-card mt-1">To {l.recipient}</h2>
              <p className="m-0 text-sm text-ink-soft">Carried by {envoy && l.envoyId ? <Link to="/people/$id" params={{ id: l.envoyId }}>{displayName(envoy)}</Link> : l.envoyName} · to {l.capital}</p>
            </header>
            <ModeBlock kids={<Paras paras={l.kids} />} deep={<DeepSections sections={[['What the letter said', l.deep.theLetter], ['How it was received', l.deep.howItWasReceived], ['What happened next', l.deep.outcome]]} />} />
            {l.quotes?.map((q, i) => <Quote key={i} text={q.text} source={q.source} />)}
            <DraftBadge status={l.reviewStatus} />
            <SourceList refs={l.sourceRefs} />
          </article>
        )
      })}
    </div>
  )
}
