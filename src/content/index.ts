/** Typed access to the content JSON. Validation happens in tests (tests/schema.test.ts), not at runtime. */
import type { z } from 'zod'
import type { Calendar as CalendarSchema, CharacterTopic, Credits as CreditsSchema, Person, Photo, Place, QuizQuestion, TimelineEvent } from '../schemas'
import peopleJson from './people.json'
import timelineJson from './timeline.json'
import placesJson from './places.json'
import photosJson from './photos.json'
import characterJson from './character.json'
import calendarJson from './calendar.json'
import creditsJson from './credits.json'
import qTimeline from './quizzes/timeline.json'
import qPeople from './quizzes/people.json'
import qPlaces from './quizzes/places.json'
import qCharacter from './quizzes/character.json'
import qCalendar from './quizzes/calendar.json'
import qOverview from './quizzes/overview.json'

export const people = peopleJson as unknown as Person[]
export const events = (timelineJson as unknown as TimelineEvent[]).slice().sort((a, b) => a.order - b.order)
export const places = placesJson as unknown as Place[]
export const photos = photosJson as unknown as Photo[]
export const character = characterJson as unknown as z.infer<typeof CharacterTopic>[]
export const calendar = calendarJson as unknown as z.infer<typeof CalendarSchema>
export const credits = creditsJson as unknown as z.infer<typeof CreditsSchema>
export const quizzes = [...qOverview, ...qTimeline, ...qPeople, ...qPlaces, ...qCharacter, ...qCalendar] as unknown as QuizQuestion[]

export const personById = new Map(people.map((p) => [p.id, p]))
export const eventById = new Map(events.map((e) => [e.id, e]))
export const placeById = new Map(places.map((p) => [p.id, p]))
export const photoById = new Map(photos.map((p) => [p.id, p]))

/** Only verified photos are ever displayed (spec §3.4). */
export function photosForPlace(placeId: string): Photo[] {
  const p = placeById.get(placeId)
  return (p?.photoIds ?? []).map((id) => photoById.get(id)).filter((x): x is Photo => !!x && x.verified)
}

export const ERAS = [
  { id: 'pre', label: 'Before Islam' },
  { id: 'early', label: 'Early life' },
  { id: 'makkah', label: 'Makkah' },
  { id: 'hijrah', label: 'Hijrah' },
  { id: 'madinah', label: 'Madinah' },
  { id: 'conquest', label: 'Conquest' },
  { id: 'final', label: 'Final years' },
] as const

export const PERSON_CATEGORIES = [
  { id: 'wives', label: 'Mothers of the Believers' },
  { id: 'children', label: 'Children' },
  { id: 'hashim', label: 'Banu Hashim & household' },
  { id: 'companions', label: 'Companions' },
  { id: 'allies', label: 'Allies & envoys' },
  { id: 'opponents', label: 'Opponents' },
] as const

export const HONORIFIC: Record<string, string> = { saw: 'ﷺ', as: '(AS)', ra: '(RA)', none: '' }
export const displayName = (p: Pick<Person, 'name' | 'honorific'>) => (HONORIFIC[p.honorific] ? `${p.name} ${HONORIFIC[p.honorific]}` : p.name)
