import type { z } from 'zod'
import type { Calendar, CharacterTopic, Credits } from '../schemas'
import characterJson from './character.json'
import calendarJson from './calendar.json'
import creditsJson from './credits.json'
export const character = characterJson as unknown as z.infer<typeof CharacterTopic>[]
export const calendar = calendarJson as unknown as z.infer<typeof Calendar>
export const credits = creditsJson as unknown as z.infer<typeof Credits>
