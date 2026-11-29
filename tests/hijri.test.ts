import { describe, expect, it } from 'vitest'
import {
  ceYearToHijri, ceYearLabel, displayToArithmetic, gregorianToJD, hijriYearLabel, hijriYearToCE, islamicToJD, jdToCE,
  jdToGregorian, jdToIslamic, jdToJulian, julianToJD,
} from '../src/lib/hijri'

describe('calendar primitives', () => {
  it('epoch: 1 Muharram 1 AH = Friday 16 July 622 Julian (tabular civil)', () => {
    const jd = islamicToJD({ year: 1, month: 1, day: 1 })
    expect(jdToJulian(jd)).toEqual({ year: 622, month: 7, day: 16 })
    // JD 1948439.5 → weekday: (JD+1.5) mod 7, 0 = Sunday → 5 = Friday
    expect(Math.floor(jd + 1.5) % 7).toBe(5)
  })
  it('Julian and Gregorian differ by 3 days in the 7th century', () => {
    const jd = julianToJD({ year: 622, month: 7, day: 16 })
    expect(jdToGregorian(jd)).toEqual({ year: 622, month: 7, day: 19 })
  })
  it('round-trips Julian, Gregorian and Hijri', () => {
    for (let jd = 1900000.5; jd < 2500000; jd += 997) {
      expect(julianToJD(jdToJulian(jd))).toBe(jd)
      expect(gregorianToJD(jdToGregorian(jd))).toBe(jd)
      expect(islamicToJD(jdToIslamic(jd))).toBe(jd)
    }
  })
  it('matches ICU islamic-civil for modern dates (independent implementation)', () => {
    const fmt = new Intl.DateTimeFormat('en-u-ca-islamic-civil', { day: 'numeric', month: 'numeric', year: 'numeric', timeZone: 'UTC' })
    for (let jd = gregorianToJD({ year: 1990, month: 1, day: 1 }); jd < gregorianToJD({ year: 2040, month: 1, day: 1 }); jd += 37) {
      const g = jdToGregorian(jd)
      const parts = fmt.formatToParts(new Date(Date.UTC(g.year, g.month - 1, g.day)))
      const get = (t: string) => Number(parts.find((p) => p.type === t)!.value.replace(/\D/g, ''))
      const h = jdToIslamic(jd)
      expect([h.year, h.month, h.day]).toEqual([get('year'), get('month'), get('day')])
    }
  })
})

describe('year spans (the old CE − 621 bug)', () => {
  it('622 CE spans 1 BH and 1 AH', () => {
    expect(ceYearToHijri(622).map((s) => s.label)).toEqual(['1 BH', '1 AH'])
    expect(ceYearLabel(622)).toBe('622 CE ≈ 1 BH – 1 AH')
  })
  it('632 CE (his passing ﷺ) spans 10–11 AH', () => {
    expect(ceYearToHijri(632).map((s) => s.label)).toEqual(['10 AH', '11 AH'])
  })
  it('638 CE spans 16–17 AH; 17 AH (when the era was adopted) begins in January 638', () => {
    expect(ceYearToHijri(638).map((s) => s.label)).toEqual(['16 AH', '17 AH'])
    expect(hijriYearToCE(17).start).toMatchObject({ year: 638, month: 1 })
  })
  it('drift: 2024 CE is 1445–1446 AH, not 1403', () => {
    expect(ceYearToHijri(2024).map((s) => s.label)).toEqual(['1445 AH', '1446 AH'])
  })
  it('610 CE (first revelation) falls in 13–12 BH by lunar reckoning', () => {
    expect(ceYearToHijri(610).map((s) => s.label)).toEqual(['13 BH', '12 BH'])
  })
  it('labels and arithmetic numbering', () => {
    expect(hijriYearLabel(1)).toBe('1 AH')
    expect(hijriYearLabel(0)).toBe('1 BH')
    expect(displayToArithmetic(-13)).toBe(-12)
    expect(() => displayToArithmetic(0)).toThrow()
  })
  it('1 AH runs 16 July 622 – 4 July 623 (Julian)', () => {
    const r = hijriYearToCE(1)
    expect(r.start).toMatchObject({ year: 622, month: 7, day: 16, calendar: 'julian' })
    expect(r.end).toMatchObject({ year: 623, month: 7, day: 4 })
  })
  it('switches to Gregorian after 1582', () => {
    expect(jdToCE(gregorianToJD({ year: 2000, month: 1, day: 1 })).calendar).toBe('gregorian')
  })
})
