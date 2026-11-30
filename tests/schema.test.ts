import { describe, expect, it } from 'vitest'
import { z } from 'zod'
import { Calendar, CharacterTopic, Credits, Dua, Episode, Family, Letter, UmrahPage, UmrahStep, Person, Photo, Place, QuizQuestion, TimelineEvent } from '../src/schemas'
import { readDir, readJson } from './load'

function parseAll<T extends z.ZodTypeAny>(schema: T, items: unknown[], label: string) {
  items.forEach((item, i) => {
    const r = schema.safeParse(item)
    if (!r.success) throw new Error(`${label}[${i}] ${(item as { id?: string }).id ?? ''}: ${z.prettifyError(r.error)}`)
  })
}

describe('schemas', () => {
  it('people.json', () => parseAll(Person, readJson<unknown[]>('people.json'), 'people'))
  it('timeline.json', () => parseAll(TimelineEvent, readJson<unknown[]>('timeline.json'), 'timeline'))
  it('places.json', () => parseAll(Place, readJson<unknown[]>('places.json'), 'places'))
  it('photos.json', () => parseAll(Photo, readJson<unknown[]>('photos.json'), 'photos'))
  it('character.json', () => parseAll(CharacterTopic, readJson<unknown[]>('character.json'), 'character'))
  it('calendar.json', () => parseAll(Calendar, [readJson('calendar.json')], 'calendar'))
  it('family.json', () => parseAll(Family, [readJson('family.json')], 'family'))
  it('letters.json', () => parseAll(Letter, readJson<unknown[]>('letters.json'), 'letters'))
  it('credits.json', () => parseAll(Credits, [readJson('credits.json')], 'credits'))
  it('quizzes/*.json', () => {
    for (const { file, data } of readDir<unknown[]>('quizzes')) parseAll(QuizQuestion, data, file)
  })
  it('umrah.json steps and pages', () => {
    const u = readJson<{ steps: unknown[]; pages: unknown[] }>('umrah.json')
    parseAll(UmrahStep, u.steps, 'umrah.steps')
    parseAll(UmrahPage, u.pages, 'umrah.pages')
  })
  it('duas.json (Phase 2)', () => parseAll(Dua, readJson<unknown[]>('duas.json'), 'duas'))
  it('episodes/*.json (Story Mode)', () => {
    for (const { file, data } of readDir('episodes')) parseAll(Episode, [data], file)
  })
  it('ids are unique within each collection', () => {
    for (const f of ['people.json', 'timeline.json', 'places.json', 'photos.json', 'character.json']) {
      const ids = readJson<{ id: string }[]>(f).map((x) => x.id)
      expect(ids.length, f).toBe(new Set(ids).size)
    }
    const qids = readDir<{ id: string }[]>('quizzes').flatMap((d) => d.data.map((q) => q.id))
    expect(qids.length).toBe(new Set(qids).size)
  })
})
