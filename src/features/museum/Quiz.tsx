import { Link, useSearch } from '@tanstack/react-router'
import { CheckCircle2, RotateCcw, XCircle } from 'lucide-react'
import { useMemo, useState } from 'react'
import { quizzes } from '../../content/quizzes'
import type { QuizQuestion } from '../../schemas'
import { buildRound, bestScoreKey, review, score, type ReviewCard } from '../../lib/quiz'
import { useStore } from '../../lib/storage'
import { PillRow, SectionHeader } from '../../components/ui'

const SETS = [
  { id: 'all', label: 'Everything' }, { id: 'timeline', label: 'Timeline' }, { id: 'people', label: 'People' }, { id: 'places', label: 'Places' },
  { id: 'character', label: 'Character' }, { id: 'calendar', label: 'Calendar' }, { id: 'overview', label: 'Overview' },
] as const
const LEVELS = [{ id: 'kids', label: 'Kids (beginner)' }, { id: 'deep', label: 'Deep-dive' }] as const
const ROUND = 10

export function Quiz() {
  const search = useSearch({ from: '/quiz' })
  const [set, setSet] = useState<string>('all')
  const [level, setLevel] = useState<'kids' | 'deep'>('kids')
  const [cards, setCards] = useStore<Record<string, ReviewCard>>('quizCards', {})
  const [session, setSession] = useStore<number>('quizSession', 1)
  const [best, setBest] = useStore<Record<string, number>>('quizBest', {})
  const [round, setRound] = useState<QuizQuestion[] | null>(null)
  const [i, setI] = useState(0)
  const [answers, setAnswers] = useState<Record<string, number>>({})

  const target = useMemo(() => (search.event ? { k: 'eventId', v: search.event } : search.person ? { k: 'personId', v: search.person } : search.place ? { k: 'placeId', v: search.place } : null), [search.event, search.person, search.place])
  const pool = useMemo(() => quizzes.filter((q) => (target ? (q as Record<string, unknown>)[target.k] === target.v : (set === 'all' || q.set === set) && q.level === level)), [set, level, target])
  const dueCount = pool.filter((q) => cards[q.id] && cards[q.id].due <= session).length
  const start = () => { setRound(buildRound(pool, cards, session, ROUND)); setI(0); setAnswers({}) }

  if (!round) {
    return (
      <div>
        <SectionHeader kicker="Museum wing" title="Quiz" lede="Test what you've learned. Questions you miss come back in later rounds until you've got them." />
        <div className="card p-5 flex flex-col gap-4">
          {target ? <p className="m-0">Questions about this {target.k.replace('Id', '')}. <Link to="/quiz">Choose a different set</Link></p> : (
            <>
              <div><span className="label">Level</span><PillRow label="Level" options={LEVELS} value={level} onChange={setLevel} /></div>
              <div><span className="label">Topic</span><PillRow label="Topic" options={SETS} value={set} onChange={setSet} /></div>
            </>
          )}
          <p className="m-0 text-ink-soft">{pool.length} questions available{dueCount ? ` · ${dueCount} to revisit` : ''}{best[bestScoreKey(set, level)] != null && !target ? ` · best score ${best[bestScoreKey(set, level)]}%` : ''}</p>
          <button type="button" className="btn btn-primary self-start" onClick={start} disabled={!pool.length}>Start ({Math.min(ROUND, pool.length)} questions)</button>
        </div>
      </div>
    )
  }

  if (i >= round.length) {
    const r = score(round, answers)
    return (
      <div className="card p-6 text-center flex flex-col gap-4 items-center" role="status">
        <span className="label">Round complete</span>
        <h2 className="h-display">{r.correct} / {r.total}</h2>
        <p className="text-xl m-0">{r.pct}% {r.pct === 100 ? '— excellent!' : r.pct >= 70 ? '— well done!' : '— keep going, missed questions will come back.'}</p>
        <div className="flex gap-2"><button type="button" className="btn btn-primary" onClick={start}><RotateCcw size={18} aria-hidden /> Play again</button><button type="button" className="btn" onClick={() => setRound(null)}>Choose another set</button></div>
      </div>
    )
  }

  const q = round[i]
  const chosen = answers[q.id]
  const answered = chosen !== undefined
  const choose = (k: number) => {
    if (answered) return
    setAnswers({ ...answers, [q.id]: k })
    setCards((c) => review(c, q.id, k === q.answer, session))
  }
  const next = () => {
    if (i + 1 >= round.length) {
      const r = score(round, { ...answers })
      if (!target) setBest((b) => ({ ...b, [bestScoreKey(set, level)]: Math.max(b[bestScoreKey(set, level)] ?? 0, r.pct) }))
      setSession((s) => s + 1)
    }
    setI(i + 1)
  }
  return (
    <div className="max-w-2xl mx-auto flex flex-col gap-4">
      <div className="flex justify-between items-center"><span className="label">Question {i + 1} of {round.length}</span><span className="label">{score(round.slice(0, i + (answered ? 1 : 0)), answers).correct} correct</span></div>
      <div className="h-2 rounded-full bg-surface-mid overflow-hidden" role="progressbar" aria-valuemin={0} aria-valuemax={round.length} aria-valuenow={i + (answered ? 1 : 0)} aria-label="Progress">
        <div className="h-full bg-primary transition-all" style={{ width: `${((i + (answered ? 1 : 0)) / round.length) * 100}%` }} />
      </div>
      <div className="card p-5">
        {cards[q.id] && !answered && <span className="tag mb-2">Revisit</span>}
        <h2 className="h-card mb-4">{q.q}</h2>
        <div className="flex flex-col gap-2" role="group" aria-label="Answers">
          {q.options.map((o, k) => {
            const cls = answered ? (k === q.answer ? 'is-correct' : k === chosen ? 'is-wrong' : '') : ''
            return (
              <button key={k} type="button" className={`quiz-option ${cls}`} onClick={() => choose(k)} disabled={answered} aria-describedby={answered ? 'quiz-feedback' : undefined}>
                <span className="font-label text-ink-soft">{String.fromCharCode(65 + k)}</span><span className="flex-1">{o}</span>
                {answered && k === q.answer && <CheckCircle2 size={20} aria-label="Correct answer" />}
                {answered && k === chosen && k !== q.answer && <XCircle size={20} aria-label="Your answer" />}
              </button>
            )
          })}
        </div>
        {answered && (
          <div id="quiz-feedback" className="mt-4 p-3 rounded-lg bg-surface-low" aria-live="polite">
            <strong>{chosen === q.answer ? 'Correct!' : 'Not quite.'}</strong> {q.explanation}
          </div>
        )}
      </div>
      {answered && <button type="button" className="btn btn-primary self-end" onClick={next} autoFocus>{i + 1 >= round.length ? 'See score' : 'Next question'}</button>}
    </div>
  )
}
