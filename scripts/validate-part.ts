/** Dev helper for content batches: validate a part file {items, quizzes} against the schemas + key rules. */
import { readFileSync } from 'node:fs'
import { z } from 'zod'
import { CharacterTopic, Episode, Person, Place, QuizQuestion, TimelineEvent } from '../src/schemas'

const [kind, file] = process.argv.slice(2)
const schema = { event: TimelineEvent, person: Person, place: Place, character: CharacterTopic, episode: Episode }[kind as 'event']
if (!schema || !file) throw new Error('usage: validate-part <event|person|place|character|episode> <file>')
const data = JSON.parse(readFileSync(file, 'utf8'))
let bad = 0
const wc = (v: unknown): number => (typeof v === 'string' ? v.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length : Array.isArray(v) ? v.reduce((a, x) => a + wc(x), 0) : v && typeof v === 'object' ? Object.values(v).reduce<number>((a, x) => a + wc(x), 0) : 0)
for (const it of data.items ?? []) {
  const r = schema.safeParse(it)
  if (!r.success) { bad++; console.log(`✗ ${it.id}: ${z.prettifyError(r.error)}`) }
  else if (kind === 'episode') console.log(`✓ ${it.id}  panels=${it.panels.length} words=${wc(it.panels)} quizzes=${(data.quizzes ?? []).filter((q: { eventId?: string }) => q.eventId === it.eventId).length}`)
  else console.log(`✓ ${it.id}  kids=${wc(it.kids)} deep=${wc(it.deep)}`)
  if (kind === 'episode') {
    // Story Mode extra rules (DEPICTION_POLICY D4/S1–S4, owner decisions round 2).
    const human = /\b(person|people|man|men|woman|women|boy|girl|child|children|soldier|soldiers|rider|figure|silhouette|shadow|face|hand|hands|crowd|angel|buraq|narrator)\b/i
    const panels = it.panels ?? []
    if (panels.length < 12 || panels.length > 16) { bad++; console.log(`✗ ${it.id}: needs 12–16 panels`) }
    if (!panels.some((p: { type: string }) => p.type === 'fact')) { bad++; console.log(`✗ ${it.id}: needs a "Did you know?" fact panel`) }
    for (const [i, p] of panels.entries()) {
      if (p.alt && human.test(p.alt)) { bad++; console.log(`✗ ${it.id} panel ${i}: alt text mentions a person/figure: "${p.alt}"`) }
      const cap = p.caption ?? p.text ?? ''
      if (cap && wc(cap) > 48) { bad++; console.log(`✗ ${it.id} panel ${i}: caption over 48 words (${wc(cap)})`) }
      if (/["“”]/.test(cap)) { bad++; console.log(`✗ ${it.id} panel ${i}: quotation marks in a caption — use a quote panel or narrate indirectly`) }
      if (!['scene', 'quote', 'fact'].includes(p.type)) { bad++; console.log(`✗ ${it.id} panel ${i}: only scene, quote and fact panels are supported`) }
      if (p.type === 'quote' && (p.quote?.source?.kind !== 'quran' || p.quote?.source?.refChecked !== true || !p.quote?.arabic)) { bad++; console.log(`✗ ${it.id} panel ${i}: quote panels must be Qur'an, fetched (refChecked true) with Arabic`) }
    }
  }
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
