import type { z } from 'zod'
import type { Letter } from '../schemas'
import data from './letters.json'
export const letters = data as unknown as z.infer<typeof Letter>[]
