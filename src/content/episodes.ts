import type { z } from 'zod'
import type { Episode } from '../schemas'
type Ep = z.infer<typeof Episode>
const mods = import.meta.glob<{ default: unknown }>('./episodes/*.json', { eager: true })
export const episodes = Object.values(mods).map((m) => m.default as Ep).sort((a, b) => a.number - b.number)
export const episodeById = new Map(episodes.map((e) => [e.id, e]))
export const episodeForEvent = (eventId: string) => episodes.find((e) => e.eventId === eventId)
