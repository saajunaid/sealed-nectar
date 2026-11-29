import type { Place } from '../schemas'
import data from './places.json'
export const places = data as unknown as Place[]
export const placeById = new Map(places.map((p) => [p.id, p]))
