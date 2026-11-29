/** Quiz scoring and simple spaced repetition (spec §3.2.9). Pure functions — tested in tests/quiz.test.ts. */
import type { QuizQuestion } from '../schemas'

export interface QuizResult { correct: number; total: number; pct: number }
export function score(questions: Pick<QuizQuestion, 'id' | 'answer'>[], answers: Record<string, number>): QuizResult {
  const correct = questions.filter((q) => answers[q.id] === q.answer).length
  return { correct, total: questions.length, pct: questions.length ? Math.round((correct / questions.length) * 100) : 0 }
}

/** Leitner boxes: a missed question goes to box 0; each correct answer moves it up. Due when `due <= session`. */
export interface ReviewCard { id: string; box: number; due: number }
export const INTERVALS = [1, 2, 4, 8] // in quiz sessions
export function review(cards: Record<string, ReviewCard>, id: string, correct: boolean, session: number): Record<string, ReviewCard> {
  const prev = cards[id]
  if (!prev && correct) return cards
  const box = correct ? (prev?.box ?? 0) + 1 : 0
  const next = { ...cards }
  if (box >= INTERVALS.length) delete next[id]
  else next[id] = { id, box, due: session + INTERVALS[box] }
  return next
}
export function dueCards(cards: Record<string, ReviewCard>, session: number): string[] {
  return Object.values(cards).filter((c) => c.due <= session).sort((a, b) => a.due - b.due).map((c) => c.id)
}

/** Build a round: due review questions first, then fresh ones, never repeating within a round. */
export function buildRound(pool: QuizQuestion[], cards: Record<string, ReviewCard>, session: number, size: number, rand = Math.random): QuizQuestion[] {
  const due = new Set(dueCards(cards, session))
  const reviewQs = pool.filter((q) => due.has(q.id))
  const fresh = pool.filter((q) => !due.has(q.id))
  for (let i = fresh.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    ;[fresh[i], fresh[j]] = [fresh[j], fresh[i]]
  }
  return [...reviewQs, ...fresh].slice(0, size)
}

export function bestScoreKey(set: string, level: string) {
  return `${set}:${level}`
}
