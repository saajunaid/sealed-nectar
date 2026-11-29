import type { Person } from '../schemas'
import data from './people.json'
export const people = data as unknown as Person[]
export const personById = new Map(people.map((p) => [p.id, p]))
