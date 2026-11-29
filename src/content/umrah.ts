import type { z } from 'zod'
import type { Dua, UmrahPage, UmrahStep } from '../schemas'
import umrah from './umrah.json'
import duaData from './duas.json'
import tools from './umrah-tools.json'
export const steps = ((umrah as { steps: unknown[] }).steps as z.infer<typeof UmrahStep>[]).slice().sort((a, b) => a.order - b.order)
export const umrahPages = (umrah as { pages: unknown[] }).pages as z.infer<typeof UmrahPage>[]
export const duas = duaData as unknown as z.infer<typeof Dua>[]
export const duaById = new Map(duas.map((d) => [d.id, d]))
export const umrahTools = tools
