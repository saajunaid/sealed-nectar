import type { TimelineEvent } from '../schemas'
import data from './timeline.json'
export const events = (data as unknown as TimelineEvent[]).slice().sort((a, b) => a.order - b.order)
export const eventById = new Map(events.map((e) => [e.id, e]))
