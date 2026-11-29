import { AlertTriangle, ExternalLink } from 'lucide-react'
import type { z } from 'zod'
import type { Dua } from '../../schemas'

type D = z.infer<typeof Dua>
const GRADE: Record<string, string> = { quran: "Qur'an", sahih: 'Sahih', hasan: 'Hasan' }

/** Dua card (spec §3.7): large Arabic with full harakat, transliteration, our translation, when, source + grading. */
export function DuaCard({ d }: { d: D }) {
  return (
    <article className="card p-5 flex flex-col gap-3" id={`dua-${d.id}`}>
      <div className="flex flex-wrap items-center gap-2">
        <h3 className="h-card flex-1">{d.title}</h3>
        <span className="tag">{GRADE[d.grading]}</span>
        <span className="tag tag-warn" title="Every Arabic text must be checked by a person who reads Arabic well before release">Arabic awaiting human review</span>
      </div>
      {d.arabicIssue && (
        <p className="m-0 p-3 rounded-lg text-sm flex gap-2" style={{ background: 'color-mix(in srgb, var(--error) 12%, var(--surface-elevated))' }}>
          <AlertTriangle size={18} className="shrink-0 text-error" aria-hidden /><span><strong>Do not learn from this yet:</strong> {d.arabicIssue}</span>
        </p>
      )}
      <p lang="ar" dir="rtl" className="m-0 text-center" style={{ fontSize: 'clamp(1.4rem, 1.1rem + 1.2vw, 2rem)', lineHeight: 2.1 }}>{d.arabic}</p>
      <p className="m-0 italic text-ink-soft">{d.transliteration}</p>
      <p className="m-0">“{d.translation}”</p>
      <p className="m-0 text-sm"><strong>When:</strong> {d.when}</p>
      {d.why && <p className="m-0 text-sm"><strong>Why:</strong> {d.why}</p>}
      <p className="m-0 text-sm text-ink-soft">
        Source: <a href={d.source.url} target="_blank" rel="noopener noreferrer">{d.source.label}{d.source.collection ? ` — ${d.source.collection} ${d.source.number}` : ''} <ExternalLink size={12} className="inline" aria-hidden /></a>
        {' · '}Arabic from <a href={d.arabicSourceUrl} target="_blank" rel="noopener noreferrer">{new URL(d.arabicSourceUrl).hostname}</a>
        {d.gradingNote && <><br />{d.gradingNote}</>}
      </p>
    </article>
  )
}
