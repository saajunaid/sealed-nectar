/**
 * Content schemas (spec §5 "Content as data"). Every JSON file in src/content is parsed with these
 * in tests/schema.test.ts, which fails the build on any violation.
 * Prose fields are arrays of paragraphs so the JSON stays reviewable line by line.
 */
import { z } from 'zod'

export const ReviewStatus = z.enum(['draft', 'reviewed'])
const Id = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'ids are kebab-case')
const Paras = z.array(z.string().min(1)).min(1)

export const SourceRef = z
  .object({
    kind: z.enum(['book', 'quran', 'hadith', 'web']),
    label: z.string().min(1),
    /** Book: chapter title in The Sealed Nectar, plus printed page range (reference, never quoted). */
    chapter: z.string().optional(),
    pages: z.string().optional(),
    surah: z.number().int().min(1).max(114).optional(),
    ayah: z.string().optional(),
    collection: z.string().optional(),
    number: z.string().optional(),
    grading: z.string().optional(),
    url: z.string().url().optional(),
    /** false until a human (or a reachable primary site) has confirmed the reference. */
    refChecked: z.boolean(),
  })
  .superRefine((s, ctx) => {
    if (s.kind === 'quran' && (!s.surah || !s.ayah)) ctx.addIssue({ code: 'custom', message: 'quran ref needs surah + ayah' })
    if (s.kind === 'hadith' && (!s.collection || !s.number)) ctx.addIssue({ code: 'custom', message: 'hadith ref needs collection + number' })
    if (s.kind === 'web' && !s.url) ctx.addIssue({ code: 'custom', message: 'web ref needs url' })
    if (s.kind === 'book' && !s.chapter) ctx.addIssue({ code: 'custom', message: 'book ref needs chapter' })
  })
export type SourceRef = z.infer<typeof SourceRef>

/** Spec §2.2: words of the Prophet ﷺ or any historical person appear only as a quote WITH a source. */
export const Quote = z.object({
  text: z.string().min(1),
  speaker: z.string().min(1),
  source: SourceRef,
})

export const DualDate = z.object({
  /** Negative = before Hijrah (BH). Year 0 does not exist. */
  hijriYear: z.number().int().refine((y) => y !== 0, 'no year 0').optional(),
  hijriDisplay: z.string().min(1),
  ceYear: z.number().int().min(400).max(700),
  ceDisplay: z.string().min(1),
  approx: z.boolean(),
  note: z.string().optional(),
})

export const MapView = z.object({ lng: z.number(), lat: z.number(), zoom: z.number().min(2).max(16) })

export const Coords = z.object({
  lat: z.number().min(15).max(32),
  lng: z.number().min(34).max(45),
  approx: z.literal(true),
  /** URLs of the references the coordinate was checked against (spec §7.6). */
  checkedAgainst: z.array(z.string().url()).min(1),
  checkedOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
})

export const Era = z.enum(['pre', 'early', 'makkah', 'hijrah', 'madinah', 'conquest', 'final'])

export const PersonCategory = z.enum(['wives', 'children', 'hashim', 'companions', 'allies', 'opponents', 'prophet'])
export const Honorific = z.enum(['saw', 'as', 'ra', 'none'])
export const Relationship = z.object({
  type: z.enum(['spouse', 'child', 'parent', 'grandparent', 'grandchild', 'sibling', 'uncle', 'aunt', 'cousin', 'foster', 'in-law']),
  personId: Id,
})

export const Person = z.object({
  id: Id,
  name: z.string().min(1),
  arabic: z.string().min(1),
  category: PersonCategory,
  honorific: Honorific,
  roleLine: z.string().min(1),
  dates: z.string().min(1),
  traits: z.array(z.string()).min(1),
  relationships: z.array(Relationship),
  eventIds: z.array(Id),
  kids: Paras,
  deep: z.object({ who: Paras, story: Paras, remembered: Paras, passing: Paras.optional() }),
  quotes: z.array(Quote).optional(),
  sourceRefs: z.array(SourceRef).min(1),
  reviewStatus: ReviewStatus,
})
export type Person = z.infer<typeof Person>

export const TimelineEvent = z.object({
  id: Id,
  era: Era,
  order: z.number(),
  title: z.string().min(1),
  date: DualDate,
  summary: z.string().min(1),
  kids: Paras,
  deep: z.object({
    whatHappened: Paras,
    whoWasThere: Paras,
    where: Paras,
    whyItMatters: Paras,
    lesson: Paras,
  }),
  keyLesson: z.string().min(1),
  personIds: z.array(Id),
  placeIds: z.array(Id),
  mapView: MapView.optional(),
  reportsDiffer: z.object({ summary: z.string(), bookView: z.string() }).optional(),
  quotes: z.array(Quote).optional(),
  sourceRefs: z.array(SourceRef).min(1),
  reviewStatus: ReviewStatus,
})
export type TimelineEvent = z.infer<typeof TimelineEvent>

export const PlaceKind = z.enum(['mosque', 'mountain', 'well', 'site'])
export const Scene = z.enum(['haram', 'nabawi', 'quba', 'qiblatayn', 'dome', 'seven', 'arch', 'zamzam', 'well', 'badrwell', 'hira', 'thawr', 'uhud', 'rumat', 'badr', 'safa', 'arafat', 'mountain', 'city'])

export const Place = z.object({
  id: Id,
  kind: PlaceKind,
  /** Which Museum sections list it. */
  sections: z.array(z.enum(['mosques', 'geography', 'guide', 'sites'])).min(1),
  mapLayer: z.enum(['mosques', 'mountains', 'wells', 'battles', 'visitor']),
  name: z.string().min(1),
  arabic: z.string().min(1),
  city: z.enum(['Makkah', 'Madinah', 'Badr', "Ta'if", 'Hudaybiyah', 'Other']),
  region: z.string().min(1),
  era: z.string().min(1),
  coords: Coords,
  summary: z.string().min(1),
  kids: Paras,
  deep: z.object({ history: Paras, eventsHere: Paras, today: Paras }),
  /** Spec §2.3/§7.7: weakly sourced traditions must be labelled. */
  traditionNotes: z.array(z.string().regex(/^(Tradition holds|Some reports|It is commonly said|A weaker report)/, 'tradition notes must be labelled as tradition')).optional(),
  eventIds: z.array(Id),
  photoIds: z.array(Id),
  scene: Scene,
  visiting: z.object({
    tier: z.enum(['Famous', 'Hidden gem']).optional(),
    tips: z.array(z.string()).min(1),
    lastChecked: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  }),
  sourceRefs: z.array(SourceRef).min(1),
  reviewStatus: ReviewStatus,
})
export type Place = z.infer<typeof Place>

export const Photo = z.object({
  id: Id,
  placeId: Id,
  commonsFile: z.string().startsWith('File:'),
  base: z.string().min(1), // public/photos/<base>-<w>.<ext>
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  alt: z.string().min(8),
  author: z.string().min(1),
  licence: z.string().min(1),
  licenceUrl: z.string().url().optional(),
  sourcePage: z.string().url(),
  verified: z.boolean(),
  verifiedNote: z.string().optional(),
  lqip: z.string().startsWith('data:image/').optional(),
})
export type Photo = z.infer<typeof Photo>

export const CharacterTopic = z.object({
  id: Id,
  kicker: z.string(),
  title: z.string(),
  kids: Paras,
  deep: Paras,
  quotes: z.array(Quote).optional(),
  sourceRefs: z.array(SourceRef).min(1),
  reviewStatus: ReviewStatus,
})

export const QuizQuestion = z
  .object({
    id: Id,
    set: z.enum(['overview', 'people', 'timeline', 'places', 'calendar', 'character']),
    level: z.enum(['kids', 'deep']),
    q: z.string().min(1),
    options: z.array(z.string().min(1)).min(2).max(5),
    answer: z.number().int().min(0),
    explanation: z.string().min(1),
    eventId: Id.optional(),
    personId: Id.optional(),
    placeId: Id.optional(),
    sourceRefs: z.array(SourceRef).min(1),
    reviewStatus: ReviewStatus,
  })
  .refine((q) => q.answer < q.options.length, 'answer index out of range')
export type QuizQuestion = z.infer<typeof QuizQuestion>

export const Calendar = z.object({
  panels: z.array(z.object({ id: Id, title: z.string(), kids: Paras, deep: Paras, sourceRefs: z.array(SourceRef).min(1) })),
  months: z.array(z.object({ n: z.number().int().min(1).max(12), name: z.string(), arabic: z.string(), meaning: z.string(), sacred: z.boolean() })).length(12),
  comparison: z.array(z.object({ system: z.string(), usedBy: z.string(), basis: z.string(), note: z.string() })),
  reviewStatus: ReviewStatus,
})

/** Story Mode panels (Phase 3) — defined now so the speech rule is enforced from day one. */
export const NarratorId = z.enum(['narrator-girl', 'narrator-boy', 'narrator-grandparent'])
export const Panel = z.discriminatedUnion('type', [
  z.object({ type: z.literal('scene'), art: z.string(), caption: z.string() }),
  z.object({ type: z.literal('narrator'), speaker: NarratorId, pose: z.string(), bubble: z.string() }),
  z.object({ type: z.literal('quote'), quote: Quote }),
  z.object({ type: z.literal('fact'), text: z.string() }),
  z.object({ type: z.literal('map'), view: MapView, caption: z.string() }),
  z.object({ type: z.literal('photo'), photoId: Id, caption: z.string() }),
])

/** Duas and Umrah (Phase 2) — rules from spec §2.4, enforced as soon as data arrives. */
export const Dua = z.object({
  id: Id,
  arabic: z.string().min(1),
  arabicSourceUrl: z.string().url().refine((u) => /quran\.com|sunnah\.com/.test(u), 'Arabic must come from quran.com or sunnah.com'),
  transliteration: z.string(),
  translation: z.string(),
  when: z.string(),
  source: SourceRef.refine((s) => !!s.url, 'dua source needs a link'),
  grading: z.enum(['quran', 'sahih', 'hasan']),
  reviewStatus: ReviewStatus,
})

export const Credits = z.object({
  book: z.object({ title: z.string(), arabicTitle: z.string(), author: z.string(), note: z.string() }),
  data: z.array(z.object({ name: z.string(), licence: z.string(), url: z.string().url(), note: z.string() })),
  software: z.array(z.object({ name: z.string(), licence: z.string(), url: z.string().url() })),
})
