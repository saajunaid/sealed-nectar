/**
 * Hijri ↔ CE conversion for the Seerah era (spec §5, fix §7.4).
 *
 * Why not `CE − 621`: lunar years are ~11 days shorter, so the offset drifts (it is 622→1 AH but 2024→1446 AH).
 * Why not Intl 'islamic-umalqura': real Umm al-Qura data only covers ~1300–1600 AH, and Intl uses the proleptic
 * Gregorian calendar, which is 3 days off the Julian dates historians use for the 6th–7th centuries.
 *
 * We use the standard tabular ("islamic-civil") calendar — epoch Friday 16 July 622 Julian — and the Julian
 * calendar for CE dates before 15 October 1582. Tabular dates can differ by a day or two from dates fixed by
 * sighting the crescent at the time, so every result is labelled approximate in the UI.
 */

export const ISLAMIC_EPOCH_JD = 1948439.5 // 1 Muharram 1 AH (civil) = 16 July 622 Julian
const GREGORIAN_REFORM_JD = 2299160.5 // 15 Oct 1582 Gregorian

export const HIJRI_MONTHS = [
  'Muharram', 'Safar', "Rabi' al-Awwal", "Rabi' al-Akhir", 'Jumada al-Ula', 'Jumada al-Akhirah',
  'Rajab', "Sha'ban", 'Ramadan', 'Shawwal', "Dhu al-Qa'dah", 'Dhu al-Hijjah',
] as const
export const CE_MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'] as const

export interface YMD { year: number; month: number; day: number }
export interface CEDate extends YMD { calendar: 'julian' | 'gregorian' }

export function julianToJD({ year, month, day }: YMD): number {
  const a = Math.floor((14 - month) / 12)
  const y = year + 4800 - a
  const m = month + 12 * a - 3
  return day + Math.floor((153 * m + 2) / 5) + 365 * y + Math.floor(y / 4) - 32083 - 0.5
}

export function gregorianToJD({ year, month, day }: YMD): number {
  const a = Math.floor((14 - month) / 12)
  const y = year + 4800 - a
  const m = month + 12 * a - 3
  return day + Math.floor((153 * m + 2) / 5) + 365 * y + Math.floor(y / 4) - Math.floor(y / 100) + Math.floor(y / 400) - 32045 - 0.5
}

export function jdToJulian(jd: number): YMD {
  const c = Math.floor(jd + 0.5) + 32082
  const d = Math.floor((4 * c + 3) / 1461)
  const e = c - Math.floor((1461 * d) / 4)
  const m = Math.floor((5 * e + 2) / 153)
  return { day: e - Math.floor((153 * m + 2) / 5) + 1, month: m + 3 - 12 * Math.floor(m / 10), year: d - 4800 + Math.floor(m / 10) }
}

export function jdToGregorian(jd: number): YMD {
  const a = Math.floor(jd + 0.5) + 32044
  const b = Math.floor((4 * a + 3) / 146097)
  const c = a - Math.floor((146097 * b) / 4)
  const d = Math.floor((4 * c + 3) / 1461)
  const e = c - Math.floor((1461 * d) / 4)
  const m = Math.floor((5 * e + 2) / 153)
  return { day: e - Math.floor((153 * m + 2) / 5) + 1, month: m + 3 - 12 * Math.floor(m / 10), year: 100 * b + d - 4800 + Math.floor(m / 10) }
}

/** CE date using the historians' convention: Julian before the 1582 reform, Gregorian after. */
export function jdToCE(jd: number): CEDate {
  return jd < GREGORIAN_REFORM_JD ? { ...jdToJulian(jd), calendar: 'julian' } : { ...jdToGregorian(jd), calendar: 'gregorian' }
}
export function ceToJD(d: YMD): number {
  const g = gregorianToJD(d)
  return g < GREGORIAN_REFORM_JD ? julianToJD(d) : g
}

/**
 * Arithmetic Hijri year: 1 = 1 AH, 0 = 1 BH, −1 = 2 BH … (tabular calendar extended backwards in lunar years).
 */
export function islamicToJD({ year, month, day }: YMD): number {
  return day + Math.ceil(29.5 * (month - 1)) + (year - 1) * 354 + Math.floor((3 + 11 * year) / 30) + ISLAMIC_EPOCH_JD - 1
}

export function jdToIslamic(jd: number): YMD {
  const j = Math.floor(jd) + 0.5
  const year = Math.floor((30 * (j - ISLAMIC_EPOCH_JD) + 10646) / 10631)
  const month = Math.min(12, Math.ceil((j - (29 + islamicToJD({ year, month: 1, day: 1 }))) / 29.5) + 1)
  const day = j - islamicToJD({ year, month, day: 1 }) + 1
  return { year, month, day }
}

/** Arithmetic year → display label. 1 → "1 AH", 0 → "1 BH", −12 → "13 BH". */
export function hijriYearLabel(y: number): string {
  return y >= 1 ? `${y} AH` : `${1 - y} BH`
}
/** Display year (positive AH, or negative for BH: −13 = 13 BH) → arithmetic year. */
export function displayToArithmetic(display: number): number {
  if (display === 0) throw new RangeError('There is no year 0 AH/BH')
  return display > 0 ? display : display + 1
}

export interface YearSpan { label: string; startJD: number; endJD: number }

/** Which Hijri years overlap a CE year? Usually two (sometimes three are touched only at the edges). */
export function ceYearToHijri(ceYear: number): YearSpan[] {
  const start = ceToJD({ year: ceYear, month: 1, day: 1 })
  const end = ceToJD({ year: ceYear + 1, month: 1, day: 1 }) - 1
  const first = jdToIslamic(start).year
  const last = jdToIslamic(end).year
  const out: YearSpan[] = []
  for (let y = first; y <= last; y++) {
    out.push({ label: hijriYearLabel(y), startJD: islamicToJD({ year: y, month: 1, day: 1 }), endJD: islamicToJD({ year: y + 1, month: 1, day: 1 }) - 1 })
  }
  return out
}

/** Start and end CE dates of a Hijri year (arithmetic numbering). */
export function hijriYearToCE(y: number): { start: CEDate; end: CEDate } {
  return { start: jdToCE(islamicToJD({ year: y, month: 1, day: 1 })), end: jdToCE(islamicToJD({ year: y + 1, month: 1, day: 1 }) - 1) }
}

export function formatCE(d: CEDate, withCalendar = true): string {
  const s = `${d.day} ${CE_MONTHS[d.month - 1]} ${d.year} CE`
  return withCalendar && d.calendar === 'julian' ? `${s} (Julian)` : s
}
export function formatHijri(d: YMD): string {
  return `${d.day} ${HIJRI_MONTHS[d.month - 1]} ${hijriYearLabel(d.year)}`
}

/** Label used by the calendar slider: "622 CE ≈ 1 BH – 1 AH". */
export function ceYearLabel(ceYear: number): string {
  const spans = ceYearToHijri(ceYear)
  return spans.length === 1 ? `${ceYear} CE ≈ ${spans[0].label}` : `${ceYear} CE ≈ ${spans[0].label} – ${spans[spans.length - 1].label}`
}
