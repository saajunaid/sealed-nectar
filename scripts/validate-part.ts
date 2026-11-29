/** Dev helper for content batches: validate a part file {items, quizzes} against the schemas + key rules. */
import { readFileSync } from 'node:fs'
import { z } from 'zod'
import { CharacterTopic, Person, Place, QuizQuestion, TimelineEvent } from '../src/schemas'

const [kind, file] = process.argv.slice(2)
const schema = { event: TimelineEvent, person: Person, place: Place, character: CharacterTopic }[kind as 'event']
if (!schema || !file) throw new Error('usage: validate-part <event|person|place|character> <file>')
const data = JSON.parse(readFileSync(file, 'utf8'))
let bad = 0
const wc = (v: unknown): number => (typeof v === 'string' ? v.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length : Array.isArray(v) ? v.reduce((a, x) => a + wc(x), 0) : v && typeof v === 'object' ? Object.values(v).reduce<number>((a, x) => a + wc(x), 0) : 0)
for (const it of data.items ?? []) {
  const r = schema.safeParse(it)
  if (!r.success) { bad++; console.log(`✗ ${it.id}: ${z.prettifyError(r.error)}`) }
  else console.log(`✓ ${it.id}  kids=${wc(it.kids)} deep=${wc(it.deep)}`)
}
for (const q of data.quizzes ?? []) {
  const r = QuizQuestion.safeParse(q)
  if (!r.success) { bad++; console.log(`✗ quiz ${q.id}: ${z.prettifyError(r.error)}`) }
}
const text = JSON.stringify(data)
const prophet = text.match(/\bthe Prophet(?!\s*ﷺ|['’]s|s\b|hood|ic|\s+(Yunus|Musa|'?Isa|Ibrahim|Isma'?il|Nuh|Adam|Harun|Yusuf|Sulayman|Dawud))/g)
if (prophet) { bad++; console.log(`✗ ${prophet.length}× "the Prophet" without ﷺ`) }
for (const [re, why] of [[/\bexact (site|spot|location)\b/i, 'exact site'], [/sermon (on|atop|from) (mount |jabal )?(arafat|al-rahmah|ar-rahmah)/i, 'sermon on Arafat'], [/CE\s*[−-]\s*621/, 'CE-621']] as const)
  if (re.test(text)) { bad++; console.log(`✗ banned wording: ${why}`) }
console.log(`${(data.items ?? []).length} items, ${(data.quizzes ?? []).length} quizzes, ${bad} problems`)
process.exit(bad ? 1 : 0)
