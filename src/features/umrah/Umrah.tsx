import { Link, useParams } from '@tanstack/react-router'
import { AlertTriangle, CheckCircle2, ChevronLeft, ChevronRight, ListChecks } from 'lucide-react'
import { lazy, Suspense } from 'react'
import { duaById, steps, umrahPages } from '../../content/umrah'
import { DeepSections, DraftBadge, ModeBlock, Paras, SectionHeader, SourceList } from '../../components/ui'
import { useStore } from '../../lib/storage'
import { NotFound } from '../museum/NotFound'
import { DuaCard } from './DuaCard'
import { Checklist, IhramSorter, SaiCounter, TawafCounter } from './Tools'

const MiqatMap = lazy(() => import('./MiqatMap'))
const RULING: Record<string, { label: string; tone: string; help: string }> = {
  rukn: { label: 'Pillar (rukn)', tone: 'var(--error)', help: 'Umrah is not complete without it.' },
  wajib: { label: 'Obligation (wajib)', tone: 'var(--warning)', help: 'Required; if missed, it is made up (see below).' },
  sunnah: { label: 'Sunnah', tone: 'var(--positive)', help: 'Recommended; rewarded, but Umrah is valid without it.' },
  preparation: { label: 'Preparation', tone: 'var(--secondary)', help: 'Before you begin.' },
}

export function UmrahHome() {
  const [done] = useStore<string[]>('umrahDone', [])
  return (
    <div className="flex flex-col gap-6">
      <SectionHeader kicker="Umrah Guide" title="How to perform Umrah, step by step" lede="Follow the steps in order. Each one explains what to do, the ruling, the duas from the Sunnah, and common mistakes — with sources you can check." />
      <p className="card p-4 m-0 flex gap-2 text-sm"><AlertTriangle size={18} className="shrink-0 text-warning" aria-hidden /> Draft guide: rulings follow islamqa.info and must be checked by a scholar; every Arabic text must be checked by a reader of Arabic before release.</p>
      {!steps.length && <p className="card p-5">The step-by-step guide is being written.</p>}
      <ol className="flex flex-col gap-2 list-none p-0 m-0">
        {steps.map((s, i) => (
          <li key={s.id}>
            <Link to="/umrah/$step" params={{ step: s.id }} className="card p-4 flex items-center gap-3 no-underline text-ink hover:shadow-lg">
              <span className="w-9 h-9 rounded-full grid place-items-center font-bold shrink-0" style={{ background: done.includes(s.id) ? 'var(--primary)' : 'var(--surface-container)', color: done.includes(s.id) ? 'var(--on-primary)' : 'var(--on-surface)' }}>{done.includes(s.id) ? <CheckCircle2 size={18} aria-label="done" /> : i + 1}</span>
              <span className="flex-1"><strong className="block">{s.title}</strong><span className="text-sm text-ink-soft">{RULING[s.ruling].label}</span></span>
              <ChevronRight aria-hidden />
            </Link>
          </li>
        ))}
      </ol>
      {umrahPages.length > 0 && (
        <section><h2 className="h-card mb-3">More help</h2>
          <ul className="grid gap-2 sm:grid-cols-2 list-none p-0 m-0">{umrahPages.map((p) => <li key={p.id}><Link to="/umrah/page/$id" params={{ id: p.id }} className="card p-4 block no-underline text-ink font-semibold">{p.title}</Link></li>)}</ul>
        </section>
      )}
      <section className="grid gap-4"><h2 className="h-card">Tools</h2><Checklist /><TawafCounter /><SaiCounter /></section>
    </div>
  )
}

export function UmrahStepPage() {
  const { step } = useParams({ from: '/umrah/$step' })
  const [done, setDone] = useStore<string[]>('umrahDone', [])
  const i = steps.findIndex((s) => s.id === step)
  const s = steps[i]
  if (!s) return <NotFound what="step" />
  const prev = steps[i - 1], next = steps[i + 1]
  const r = RULING[s.ruling]
  const markDone = () => { if (!done.includes(s.id)) setDone([...done, s.id]) }
  return (
    <article className="flex flex-col gap-5">
      <Link to="/umrah" className="text-sm">← Umrah Guide</Link>
      <div className="h-2 rounded-full bg-surface-mid overflow-hidden" role="progressbar" aria-valuemin={1} aria-valuemax={steps.length} aria-valuenow={i + 1} aria-label={`Step ${i + 1} of ${steps.length}`}><div className="h-full bg-primary" style={{ width: `${((i + 1) / steps.length) * 100}%` }} /></div>
      <header className="hero-card p-6">
        <span className="label">Step {i + 1} of {steps.length}</span>
        <h1 className="h-section mt-1">{s.title}</h1>
        {s.arabicTitle && <p lang="ar" dir="rtl" className="m-0 text-2xl text-primary">{s.arabicTitle}</p>}
        <p className="mt-3 mb-0 flex flex-wrap gap-2 items-center"><span className="tag" style={{ background: r.tone, color: '#fff' }}>{r.label}</span><span className="text-sm">{r.help}</span><DraftBadge status={s.reviewStatus} /></p>
      </header>
      <section className="card p-5"><h2 className="h-card mb-2 flex items-center gap-2"><ListChecks size={20} aria-hidden /> What to do</h2><ol className="m-0 pl-5 flex flex-col gap-1">{s.whatToDo.map((w, k) => <li key={k}>{w}</li>)}</ol></section>
      <ModeBlock kids={<section className="card p-5 text-lg"><Paras paras={s.kids} /></section>} deep={<section className="card p-5"><DeepSections sections={[['In detail', s.deep]]} /></section>} />
      {s.ifMissed && <aside className="card p-5" style={{ borderLeft: `4px solid ${r.tone}` }}><h2 className="h-card">If it is missed</h2><p className="m-0">{s.ifMissed}</p></aside>}
      {s.forWomen && s.forWomen.length > 0 && <section className="card p-5"><h2 className="h-card mb-2">For women</h2><ul className="m-0 pl-5">{s.forWomen.map((w, k) => <li key={k}>{w}</li>)}</ul></section>}
      {s.tool === 'tawaf-counter' && <TawafCounter />}
      {s.tool === 'sai-counter' && <SaiCounter />}
      {s.tool === 'ihram-sorter' && <IhramSorter />}
      {s.tool === 'checklist' && <Checklist />}
      {s.tool === 'miqat-map' && <Suspense fallback={<div className="card p-5">Loading map…</div>}><MiqatMap /></Suspense>}
      {s.duaIds.length > 0 && <section className="flex flex-col gap-3"><h2 className="h-card">Duas for this step</h2>{s.duaIds.map((id) => { const d = duaById.get(id); return d && <DuaCard key={id} d={d} /> })}</section>}
      <section className="card p-5"><h2 className="h-card mb-2">Common mistakes</h2><ul className="m-0 pl-5">{s.commonMistakes.map((m, k) => <li key={k}>{m}</li>)}</ul></section>
      <SourceList refs={s.sourceRefs} />
      <nav className="flex justify-between gap-2" aria-label="Previous and next step">
        {prev ? <Link to="/umrah/$step" params={{ step: prev.id }} className="btn"><ChevronLeft size={18} aria-hidden /> {prev.title}</Link> : <span />}
        {next ? <Link to="/umrah/$step" params={{ step: next.id }} className="btn btn-primary" onClick={markDone}>{next.title} <ChevronRight size={18} aria-hidden /></Link> : <Link to="/umrah" className="btn btn-primary" onClick={markDone}>Finish <CheckCircle2 size={18} aria-hidden /></Link>}
      </nav>
    </article>
  )
}

export function UmrahExtraPage() {
  const { id } = useParams({ from: '/umrah/page/$id' })
  const p = umrahPages.find((x) => x.id === id)
  if (!p) return <NotFound what="page" />
  return (
    <article className="flex flex-col gap-5">
      <Link to="/umrah" className="text-sm">← Umrah Guide</Link>
      <SectionHeader kicker="Umrah Guide" title={p.title} />
      <ModeBlock kids={<section className="card p-5 text-lg"><Paras paras={p.kids} /></section>} deep={<section className="card p-5"><Paras paras={p.deep} /></section>} />
      {p.table && (
        <div className="card p-5 overflow-x-auto"><table className="w-full text-sm border-collapse"><thead><tr>{p.table.head.map((h) => <th key={h} className="text-left p-2">{h}</th>)}</tr></thead>
          <tbody>{p.table.rows.map((r, k) => <tr key={k} className="border-t border-line">{r.map((c, j) => <td key={j} className="p-2">{c}</td>)}</tr>)}</tbody></table></div>
      )}
      {p.faqs && <section className="flex flex-col gap-2">{p.faqs.map((f, k) => <details key={k} className="card p-4"><summary className="font-semibold cursor-pointer min-h-[44px] flex items-center">{f.q}</summary><p className="mb-1">{f.a}</p><a href={f.url} target="_blank" rel="noopener noreferrer" className="text-sm">Read the full answer</a></details>)}</section>}
      <SourceList refs={p.sourceRefs} />
    </article>
  )
}
