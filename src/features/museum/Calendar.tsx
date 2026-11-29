import { useMemo, useState } from 'react'
import { calendar } from '../../content/misc'
import { CE_MONTHS, HIJRI_MONTHS, ceToJD, ceYearLabel, ceYearToHijri, displayToArithmetic, formatCE, formatHijri, hijriYearLabel, hijriYearToCE, islamicToJD, jdToCE, jdToIslamic } from '../../lib/hijri'
import { Arabic, DraftBadge, ModeBlock, OrnamentRule, Paras, SectionHeader, SourceList } from '../../components/ui'

const LANDMARKS: [number, string][] = [[571, 'Year of the Elephant & his birth ﷺ'], [610, 'First revelation'], [615, 'First migration to Abyssinia'], [619, 'Year of Grief'], [622, 'The Hijrah'], [624, 'Badr'], [628, 'Hudaybiyah'], [630, 'Conquest of Makkah'], [632, 'Farewell Hajj and his passing ﷺ'], [638, "'Umar (RA) adopts the Hijri era"]]

export function CalendarPage() {
  return (
    <div className="flex flex-col gap-6">
      <SectionHeader kicker="Museum wing" title="Calendar origins" lede="From the moon-counted months of pre-Islamic Arabia to the Hijri era — and how to convert dates correctly." />
      {calendar.panels.map((p) => (
        <section key={p.id} className="card p-5" aria-labelledby={`cal-${p.id}`}>
          <h2 id={`cal-${p.id}`} className="h-card mb-3">{p.title}</h2>
          <ModeBlock kids={<Paras paras={p.kids} />} deep={<Paras paras={p.deep} />} />
          {p.id === 'converting-dates' && <Converter />}
          <SourceList refs={p.sourceRefs} />
        </section>
      ))}
      <section className="card p-5 overflow-x-auto">
        <OrnamentRule>The twelve months</OrnamentRule>
        <table className="w-full mt-3 text-sm border-collapse">
          <caption className="sr-only">The twelve Hijri months</caption>
          <thead><tr className="text-left"><th className="p-2">#</th><th className="p-2">Month</th><th className="p-2">Arabic</th><th className="p-2">Meaning (commonly given)</th></tr></thead>
          <tbody>{calendar.months.map((m) => (
            <tr key={m.n} className="border-t border-line"><td className="p-2">{m.n}</td><td className="p-2 font-semibold">{m.name} {m.sacred && <span className="tag">Sacred</span>}</td><td className="p-2"><Arabic className="text-lg">{m.arabic}</Arabic></td><td className="p-2">{m.meaning}</td></tr>
          ))}</tbody>
        </table>
      </section>
      <section className="card p-5 overflow-x-auto">
        <OrnamentRule>How people counted years, c. 570–640 CE</OrnamentRule>
        <table className="w-full mt-3 text-sm border-collapse">
          <caption className="sr-only">Calendar systems compared</caption>
          <thead><tr className="text-left"><th className="p-2">System</th><th className="p-2">Used by</th><th className="p-2">Basis</th><th className="p-2">Note</th></tr></thead>
          <tbody>{calendar.comparison.map((r) => <tr key={r.system} className="border-t border-line"><td className="p-2 font-semibold">{r.system}</td><td className="p-2">{r.usedBy}</td><td className="p-2">{r.basis}</td><td className="p-2">{r.note}</td></tr>)}</tbody>
        </table>
        <div className="mt-3"><DraftBadge status={calendar.reviewStatus} /></div>
      </section>
    </div>
  )
}

function Converter() {
  const [ce, setCe] = useState(622)
  const spans = useMemo(() => ceYearToHijri(ce), [ce])
  const landmark = LANDMARKS.find(([y]) => y === ce)
  const [ah, setAh] = useState(1)
  const ahRange = useMemo(() => hijriYearToCE(displayToArithmetic(ah)), [ah])
  const [d, setD] = useState({ year: 622, month: 9, day: 24 })
  const hijri = useMemo(() => jdToIslamic(ceToJD(d)), [d])
  const [h, setH] = useState({ year: 1, month: 3, day: 8 })
  const ceFromH = useMemo(() => jdToCE(islamicToJD({ ...h, year: displayToArithmetic(h.year) })), [h])
  return (
    <div className="mt-5 flex flex-col gap-5">
      <div className="p-4 rounded-lg bg-surface-low">
        <label htmlFor="ce-slider" className="label">CE year → Hijri years</label>
        <input id="ce-slider" type="range" min={560} max={700} value={ce} onChange={(e) => setCe(Number(e.target.value))} className="w-full mt-2 min-h-[44px] accent-[var(--primary)]" aria-valuetext={ceYearLabel(ce)} />
        <p className="text-xl font-headline font-bold m-0" aria-live="polite">{ceYearLabel(ce)}</p>
        <p className="text-sm text-ink-soft m-0">{spans.map((s) => `${s.label}: ${formatCE(jdToCE(s.startJD), false)} – ${formatCE(jdToCE(s.endJD), false)}`).join(' · ')}</p>
        {landmark && <p className="tag mt-2">{landmark[1]}</p>}
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        <div className="p-4 rounded-lg bg-surface-low flex flex-col gap-2">
          <label htmlFor="ah-year" className="label">Hijri year → CE dates</label>
          <input id="ah-year" className="input" type="number" value={ah} min={-60} max={1500} onChange={(e) => { const v = Number(e.target.value); if (v !== 0 && Number.isFinite(v)) setAh(v) }} />
          <p className="text-xs text-ink-soft m-0">Use negative numbers for BH (e.g. −13 = 13 BH).</p>
          <p className="m-0 font-semibold" aria-live="polite">{hijriYearLabel(displayToArithmetic(ah))}: {formatCE(ahRange.start)} – {formatCE(ahRange.end)}</p>
        </div>
        <fieldset className="p-4 rounded-lg bg-surface-low flex flex-col gap-2 border-0 m-0">
          <legend className="label">CE date → Hijri date</legend>
          <div className="grid grid-cols-3 gap-2">
            <input aria-label="Day" className="input" type="number" min={1} max={31} value={d.day} onChange={(e) => setD({ ...d, day: Number(e.target.value) || 1 })} />
            <select aria-label="Month" className="input" value={d.month} onChange={(e) => setD({ ...d, month: Number(e.target.value) })}>{CE_MONTHS.map((m, i) => <option key={m} value={i + 1}>{m.slice(0, 3)}</option>)}</select>
            <input aria-label="Year (CE)" className="input" type="number" min={500} max={2100} value={d.year} onChange={(e) => setD({ ...d, year: Number(e.target.value) || 622 })} />
          </div>
          <p className="m-0 font-semibold" aria-live="polite">≈ {formatHijri(hijri)}</p>
          <p className="text-xs text-ink-soft m-0">{d.year < 1583 ? 'Read as a Julian calendar date (the convention for this period).' : 'Gregorian calendar date.'}</p>
        </fieldset>
        <fieldset className="p-4 rounded-lg bg-surface-low flex flex-col gap-2 border-0 m-0">
          <legend className="label">Hijri date → CE date</legend>
          <div className="grid grid-cols-3 gap-2">
            <input aria-label="Day" className="input" type="number" min={1} max={30} value={h.day} onChange={(e) => setH({ ...h, day: Number(e.target.value) || 1 })} />
            <select aria-label="Month" className="input" value={h.month} onChange={(e) => setH({ ...h, month: Number(e.target.value) })}>{HIJRI_MONTHS.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}</select>
            <input aria-label="Year (AH; negative for BH)" className="input" type="number" min={-60} max={1500} value={h.year} onChange={(e) => { const v = Number(e.target.value); if (v) setH({ ...h, year: v }) }} />
          </div>
          <p className="m-0 font-semibold" aria-live="polite">≈ {formatCE(ceFromH)}</p>
        </fieldset>
      </div>
      <p className="text-xs text-ink-soft m-0">Tabular Islamic calendar (Julian before 1582). Dates in the Prophet's time were set by sighting the moon, so real dates can differ by a day or two.</p>
    </div>
  )
}
