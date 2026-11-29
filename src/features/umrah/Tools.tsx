import { Check, Copy, RotateCcw } from 'lucide-react'
import { useEffect, useState } from 'react'
import { umrahTools } from '../../content/umrah'

const reduced = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * Tawaf counter: top-down Ka'bah (corners roughly point N/E/S/W): Black Stone corner (east), Iraqi (north),
 * Shami (west, with Hijr Isma'il on the north-west side), Yemeni (south). Pilgrims walk anticlockwise, starting
 * at the Black Stone line; seven rounds.
 */
export function TawafCounter() {
  const [rounds, setRounds] = useState(0)
  const [angle, setAngle] = useState(0) // degrees, 0 = Black Stone (east), increasing = anticlockwise on screen
  useEffect(() => {
    if (reduced() || rounds >= 7) return
    let raf = 0, last = performance.now()
    const tick = (t: number) => { setAngle((a) => (a + ((t - last) / 1000) * 30) % 360); last = t; raf = requestAnimationFrame(tick) }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [rounds])
  const r = 120, cx = 160, cy = 160
  const rad = (angle * Math.PI) / 180
  const px = cx + r * Math.cos(rad), py = cy - r * Math.sin(rad)
  const done = rounds >= 7
  return (
    <section className="card p-5" aria-labelledby="tawaf-h">
      <h3 id="tawaf-h" className="h-card">Tawaf counter</h3>
      <div className="grid gap-4 md:grid-cols-[320px_1fr] items-center mt-3">
        <svg viewBox="0 0 320 320" className="w-full max-w-[320px] mx-auto" role="img" aria-label="Top-down view of the Ka'bah. Tawaf goes anticlockwise, starting at the Black Stone corner.">
          <circle cx={cx} cy={cy} r={r} fill="none" stroke="var(--outline-variant)" strokeWidth="26" />
          <path d={`M${cx + r - 18} ${cy} L${cx + r + 18} ${cy}`} stroke="#1d6356" strokeWidth="4" />
          {/* Seen from above: a dark square with corners pointing N/E/S/W (no belt — it is on the walls, not the roof). */}
          <g transform={`rotate(45 ${cx} ${cy})`}><rect x={cx - 42} y={cy - 42} width="84" height="84" fill="#1e1a18" stroke="#d4a640" strokeWidth="2" /></g>
          {/* Hijr Isma'il: semicircular wall outside the north-west face, between the Iraqi (N) and Shami (W) corners. */}
          <path d={`M${cx - 4} ${cy - 63} A 44 44 0 0 0 ${cx - 63} ${cy - 4}`} fill="none" stroke="#b9a585" strokeWidth="7" strokeLinecap="round" />
          <circle cx={cx + 59} cy={cy} r="7" fill="#d4a640" stroke="#fff" strokeWidth="2" />
          <circle cx={cx} cy={cy + 59} r="7" fill="#1d6356" stroke="#fff" strokeWidth="2" />
          <text x={cx + 68} y={cy + 38} fontSize="11" fontWeight="700" textAnchor="middle" fill="var(--on-surface)">Black Stone</text>
          <text x={cx} y={cy + 82} fontSize="11" fontWeight="700" textAnchor="middle" fill="var(--on-surface)">Yemeni corner</text>
          <text x={cx - 62} y={cy - 64} fontSize="10" textAnchor="middle" fill="var(--on-surface-variant)">Hijr Isma'il</text>
          <text x={cx + 44} y={cy - 46} fontSize="10" textAnchor="middle" fill="var(--on-surface-variant)">door</text>
          {!done && <circle cx={px} cy={py} r="9" fill="var(--primary)" stroke="#fff" strokeWidth="2" />}
          <path d={`M${cx + 70} ${cy - 96} A 120 120 0 0 0 ${cx + 20} ${cy - 118}`} fill="none" stroke="var(--primary)" strokeWidth="2" markerEnd="url(#arrow)" />
          <defs><marker id="arrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10z" fill="var(--primary)" /></marker></defs>
        </svg>
        <div className="flex flex-col gap-3">
          <p className="m-0 text-4xl font-headline font-extrabold" aria-live="polite">{done ? '7 of 7 ✓' : `Round ${rounds + 1} of 7`}</p>
          <p className="m-0 text-sm text-ink-soft">Keep the Ka'bah on your <strong>left</strong> and walk anticlockwise. Each round starts and ends at the Black Stone (the green line). Between the Yemeni corner and the Black Stone, say <em>Rabbana atina…</em></p>
          <div className="flex gap-2">
            <button type="button" className="btn btn-primary" onClick={() => setRounds((x) => Math.min(7, x + 1))} disabled={done}><Check size={18} aria-hidden /> I finished a round</button>
            <button type="button" className="btn" onClick={() => setRounds(0)}><RotateCcw size={18} aria-hidden /> Reset</button>
          </div>
          <ol className="flex gap-1 list-none p-0 m-0" aria-label="Rounds">{Array.from({ length: 7 }, (_, i) => <li key={i} className="w-8 h-8 rounded-full grid place-items-center text-sm font-bold" style={{ background: i < rounds ? 'var(--primary)' : 'var(--surface-container)', color: i < rounds ? 'var(--on-primary)' : 'var(--on-surface)' }}>{i + 1}</li>)}</ol>
          {done && <p className="m-0 font-semibold text-tertiary">Tawaf complete. Next: pray two rak'ahs behind Maqam Ibrahim if you can, then drink Zamzam.</p>}
        </div>
      </div>
    </section>
  )
}

/** Sa'i counter: seven laps, starting at Safa; odd laps end at Marwah, so lap 7 ends at Marwah. */
export function SaiCounter() {
  const [laps, setLaps] = useState(0)
  const done = laps >= 7
  const atMarwah = laps % 2 === 1
  return (
    <section className="card p-5" aria-labelledby="sai-h">
      <h3 id="sai-h" className="h-card">Sa'i lap counter</h3>
      <svg viewBox="0 0 400 90" className="w-full mt-3" role="img" aria-label={`Track from Safa to Marwah. You are at ${atMarwah ? 'Marwah' : 'Safa'}.`}>
        <rect x="40" y="38" width="320" height="14" rx="7" fill="var(--surface-container)" />
        <rect x="160" y="34" width="80" height="22" rx="4" fill="#3fb37f" opacity="0.35" />
        <text x="200" y="76" textAnchor="middle" fontSize="11" fill="var(--on-surface-variant)">green lights: men walk fast here</text>
        <circle cx="40" cy="45" r="16" fill="#b9a585" /><text x="40" y="20" textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--on-surface)">Safa</text>
        <circle cx="360" cy="45" r="16" fill="#b9a585" /><text x="360" y="20" textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--on-surface)">Marwah</text>
        <circle cx={atMarwah ? 360 : 40} cy="45" r="9" fill="var(--primary)" stroke="#fff" strokeWidth="2" style={{ transition: reduced() ? undefined : 'cx 600ms' }} />
      </svg>
      <p className="text-2xl font-headline font-extrabold m-0" aria-live="polite">{done ? '7 of 7 ✓ — you end at Marwah' : `Lap ${laps + 1} of 7: walk from ${atMarwah ? 'Marwah to Safa' : 'Safa to Marwah'}`}</p>
      <p className="text-sm text-ink-soft">Safa → Marwah is one lap, and Marwah → Safa is another. On Safa and Marwah, face the Ka'bah and remember Allah.</p>
      <div className="flex gap-2">
        <button type="button" className="btn btn-primary" onClick={() => setLaps((x) => Math.min(7, x + 1))} disabled={done}><Check size={18} aria-hidden /> I finished a lap</button>
        <button type="button" className="btn" onClick={() => setLaps(0)}><RotateCcw size={18} aria-hidden /> Reset</button>
      </div>
    </section>
  )
}

export function IhramSorter() {
  const items = umrahTools.sorter.items
  const [answers, setAnswers] = useState<Record<number, string>>({})
  const score = items.filter((it, i) => answers[i] === it.answer).length
  return (
    <section className="card p-5" aria-labelledby="sort-h">
      <h3 id="sort-h" className="h-card">In ihram: allowed or not?</h3>
      <p className="text-sm text-ink-soft">Tap the right button for each one.</p>
      <ul className="flex flex-col gap-2 list-none p-0 m-0">
        {items.map((it, i) => {
          const a = answers[i]
          const right = a && a === it.answer
          return (
            <li key={i} className="p-3 rounded-lg border border-line flex flex-wrap items-center gap-2" style={a ? { borderColor: right ? 'var(--positive)' : 'var(--error)' } : undefined}>
              <span className="flex-1 min-w-[200px]">{it.text}</span>
              {(['allowed', 'forbidden'] as const).map((k) => (
                <button key={k} type="button" className="pill" aria-pressed={a === k} onClick={() => setAnswers({ ...answers, [i]: k })}>{k === 'allowed' ? 'Allowed' : 'Not allowed'}</button>
              ))}
              {a && <span className="text-sm" aria-live="polite">{right ? '✓ Correct' : `✗ It is ${it.answer === 'allowed' ? 'allowed' : 'not allowed'}`} · <a href={it.url} target="_blank" rel="noopener noreferrer">source</a></span>}
            </li>
          )
        })}
      </ul>
      <p className="mt-3 mb-0 font-semibold">{Object.keys(answers).length === items.length ? `You got ${score} of ${items.length}.` : `${Object.keys(answers).length} of ${items.length} answered`}</p>
      <p className="text-xs text-ink-soft mb-0">Based on <a href={umrahTools.sorter.source.url} target="_blank" rel="noopener noreferrer">{umrahTools.sorter.source.label}</a>. If a forbidden thing happens by mistake, see the ihram step for what to do.</p>
    </section>
  )
}

export function Checklist() {
  const [checked, setChecked] = useState<Record<number, boolean>>({})
  const [copied, setCopied] = useState(false)
  const text = umrahTools.checklist.map((c) => `☐ ${c}`).join('\n')
  return (
    <section className="card p-5" aria-labelledby="check-h">
      <div className="flex items-center gap-2"><h3 id="check-h" className="h-card flex-1">Umrah checklist</h3>
        <button type="button" className="btn" onClick={async () => { try { await navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 2000) } catch { /* clipboard blocked */ } }}><Copy size={16} aria-hidden /> {copied ? 'Copied' : 'Copy'}</button>
      </div>
      <ul className="list-none p-0 m-0 mt-3 flex flex-col gap-1">
        {umrahTools.checklist.map((c, i) => (
          <li key={i}><label className="flex gap-3 items-start min-h-[44px] py-2 cursor-pointer"><input type="checkbox" className="mt-1 w-5 h-5" checked={!!checked[i]} onChange={(e) => setChecked({ ...checked, [i]: e.target.checked })} /><span>{c}</span></label></li>
        ))}
      </ul>
    </section>
  )
}
