import { Bookmark, BookmarkCheck, ExternalLink } from 'lucide-react'
import type { ReactNode } from 'react'
import type { SourceRef } from '../schemas'
import { useMode, useSaved, type SavedKind } from '../lib/storage'

export function OrnamentRule({ children }: { children: ReactNode }) {
  return <div className="ornament-rule" role="presentation">{children}</div>
}

export function SectionHeader({ kicker, title, lede, children }: { kicker: string; title: string; lede?: string; children?: ReactNode }) {
  return (
    <header className="flex flex-col gap-2 mb-6">
      <span className="label">{kicker}</span>
      <h1 className="h-section">{title}</h1>
      {lede && <p className="lede">{lede}</p>}
      {children}
    </header>
  )
}

export function Paras({ paras, className = '' }: { paras: string[]; className?: string }) {
  return <div className={`prose-block ${className}`}>{paras.map((p, i) => <p key={i}>{p}</p>)}</div>
}

export function Arabic({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <span lang="ar" dir="rtl" className={className}>{children}</span>
}

export function Pill({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  return <button type="button" className="pill" aria-pressed={active} onClick={onClick}>{children}</button>
}

export function PillRow<T extends string>({ label, options, value, onChange }: { label: string; options: readonly { id: T; label: string }[]; value: T; onChange: (v: T) => void }) {
  return (
    <div role="group" aria-label={label} className="pill-row">
      {options.map((o) => <Pill key={o.id} active={value === o.id} onClick={() => onChange(o.id)}>{o.label}</Pill>)}
    </div>
  )
}

export function SearchInput({ value, onChange, label, placeholder }: { value: string; onChange: (v: string) => void; label: string; placeholder?: string }) {
  return (
    <label className="flex flex-col gap-1 w-full">
      <span className="label">{label}</span>
      <input className="input" type="search" value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
    </label>
  )
}

export function SaveButton({ kind, id, label }: { kind: SavedKind; id: string; label: string }) {
  const { isSaved, toggle } = useSaved()
  const on = isSaved(kind, id)
  return (
    <button type="button" className="btn btn-icon" aria-pressed={on} aria-label={on ? `Remove ${label} from saved` : `Save ${label}`} title={on ? 'Saved' : 'Save'}
      onClick={(e) => { e.stopPropagation(); toggle(kind, id) }}>
      {on ? <BookmarkCheck size={20} className="text-primary" aria-hidden /> : <Bookmark size={20} aria-hidden />}
    </button>
  )
}

/** Renders a Kids or Deep-dive block depending on the global reading mode. */
export function ModeBlock({ kids, deep }: { kids: ReactNode; deep: ReactNode }) {
  const [mode] = useMode()
  // Story mode falls back to the Kids text where a page has no comic.
  return <>{mode === 'deep' ? deep : kids}</>
}

export function DeepSections({ sections }: { sections: [string, string[] | undefined][] }) {
  return (
    <div className="flex flex-col gap-6">
      {sections.filter(([, p]) => p && p.length).map(([title, paras]) => (
        <section key={title} aria-label={title}>
          <h3 className="h-card mb-2">{title}</h3>
          <Paras paras={paras!} />
        </section>
      ))}
    </div>
  )
}

function refText(s: SourceRef): string {
  if (s.kind === 'book') return `${s.label}${s.chapter ? ` — “${s.chapter}”` : ''}${s.pages ? `, ${s.pages}` : ''}`
  if (s.kind === 'hadith') return `${s.collection} ${s.number}${s.grading ? ` (${s.grading})` : ''}`
  return s.label
}
export function SourceList({ refs, open = false }: { refs: SourceRef[]; open?: boolean }) {
  return (
    <details className="card p-4 mt-6" open={open}>
      <summary className="cursor-pointer font-semibold min-h-[44px] flex items-center">Sources ({refs.length})</summary>
      <ul className="mt-2 flex flex-col gap-1 text-sm text-ink-soft list-disc pl-5">
        {refs.map((s, i) => (
          <li key={i}>
            {s.url ? <a href={s.url} target="_blank" rel="noopener noreferrer">{refText(s)} <ExternalLink size={12} className="inline" aria-hidden /></a> : refText(s)}
            {!s.refChecked && s.kind !== 'book' && <span className="tag tag-warn ml-2">to verify</span>}
          </li>
        ))}
      </ul>
      <p className="text-xs text-ink-soft mt-3">All text is written in our own words, guided by these sources. Draft content awaiting scholarly review.</p>
    </details>
  )
}

export function DraftBadge({ status }: { status: 'draft' | 'reviewed' }) {
  return status === 'draft' ? <span className="tag tag-warn" title="Written but not yet checked by a scholar">Draft · awaiting review</span> : <span className="tag">Reviewed</span>
}

export function Quote({ text, source }: { text: string; source: SourceRef }) {
  return (
    <figure className="card p-5 my-4 border-l-4" style={{ borderLeftColor: 'var(--secondary)' }}>
      <blockquote className="m-0 text-lg italic">“{text}”</blockquote>
      <figcaption className="mt-2 text-sm text-ink-soft">— {source.url ? <a href={source.url} target="_blank" rel="noopener noreferrer">{refText(source)}</a> : refText(source)}</figcaption>
    </figure>
  )
}
