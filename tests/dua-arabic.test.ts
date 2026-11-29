/**
 * Arabic integrity (spec §2.4: "a wrong dua is the worst bug this app can have").
 * Every dua's Arabic must appear VERBATIM in the saved source record it was copied from
 * (content/dua-sources/, fetched from quran.com or the hadith dataset). This catches any hand-typed or
 * "corrected" Arabic. Human review by an Arabic reader is still required before release.
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { ROOT, readJson } from './load'

const dir = join(ROOT, 'content', 'dua-sources')
const index = JSON.parse(readFileSync(join(dir, 'index.json'), 'utf8')) as Record<string, string>
const duas = readJson<{ id: string; arabic: string; datasetRef?: string }[]>('duas.json')

function sourceText(file: string): string {
  const j = JSON.parse(readFileSync(join(dir, file), 'utf8'))
  if (j.verse) return j.verse.text_uthmani
  return (j.hadiths ?? []).map((h: { text: string }) => h.text).join('\n')
}

describe('dua Arabic is copied verbatim from its stored source', () => {
  for (const d of duas)
    it(d.id, () => {
      expect(d.datasetRef, `${d.id} needs datasetRef`).toBeTruthy()
      const file = index[d.datasetRef!]
      expect(file, `${d.id}: no saved source for ${d.datasetRef}`).toBeTruthy()
      expect(sourceText(file).includes(d.arabic), `${d.id}: Arabic not found verbatim in ${file}`).toBe(true)
    })
})
