import { describe, expect, it } from 'vitest'
import { buildRound, dueCards, review, score, type ReviewCard } from '../src/lib/quiz'
import type { QuizQuestion } from '../src/schemas'

const q = (id: string, answer = 0) => ({ id, answer }) as QuizQuestion
describe('quiz scoring', () => {
  it('scores correct answers and percentage', () => {
    expect(score([q('a', 1), q('b', 2), q('c', 0)], { a: 1, b: 0, c: 0 })).toEqual({ correct: 2, total: 3, pct: 67 })
    expect(score([], {})).toEqual({ correct: 0, total: 0, pct: 0 })
  })
})
describe('spaced repetition', () => {
  it('missed questions come back next session, then at growing intervals, then retire', () => {
    let cards: Record<string, ReviewCard> = {}
    cards = review(cards, 'x', false, 1)
    expect(cards.x).toEqual({ id: 'x', box: 0, due: 2 })
    expect(dueCards(cards, 1)).toEqual([])
    expect(dueCards(cards, 2)).toEqual(['x'])
    cards = review(cards, 'x', true, 2)
    expect(cards.x.due).toBe(4)
    cards = review(cards, 'x', true, 4)
    cards = review(cards, 'x', true, 8)
    expect(cards.x).toEqual({ id: 'x', box: 3, due: 16 })
    cards = review(cards, 'x', true, 16)
    expect(cards.x).toBeUndefined()
  })
  it('a correct answer on an unseen question creates no card', () => {
    expect(review({}, 'y', true, 1)).toEqual({})
  })
  it('due questions lead the round, no duplicates', () => {
    const pool = ['a', 'b', 'c', 'd'].map((id) => q(id))
    const cards = review({}, 'c', false, 0)
    const round = buildRound(pool, cards, 1, 3, () => 0.5)
    expect(round[0].id).toBe('c')
    expect(new Set(round.map((r) => r.id)).size).toBe(3)
  })
})
