/** Constants and helpers shared by every page — no content JSON here, so importing this is free. */
export const ERAS = [
  { id: 'pre', label: 'Before Islam' },
  { id: 'early', label: 'Early life' },
  { id: 'makkah', label: 'Makkah' },
  { id: 'hijrah', label: 'Hijrah' },
  { id: 'madinah', label: 'Madinah' },
  { id: 'conquest', label: 'Conquest' },
  { id: 'final', label: 'Final years' },
] as const

export const PERSON_CATEGORIES = [
  { id: 'wives', label: 'Mothers of the Believers' },
  { id: 'children', label: 'Children' },
  { id: 'hashim', label: 'Banu Hashim & household' },
  { id: 'companions', label: 'Companions' },
  { id: 'allies', label: 'Allies & envoys' },
  { id: 'opponents', label: 'Opponents' },
] as const

export const HONORIFIC: Record<string, string> = { saw: 'ﷺ', as: '(AS)', ra: '(RA)', none: '' }
export const displayName = (p: { name: string; honorific: string }) => (HONORIFIC[p.honorific] ? `${p.name} ${HONORIFIC[p.honorific]}` : p.name)
