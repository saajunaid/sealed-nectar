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
  /** Original Arabic, copied verbatim from quran.com / the hadith dataset (never typed by hand). */
  arabic: z.string().optional(),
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
  lng: z.number().min(34).max(50), // up to al-Ahsa (Jawatha)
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
  /** event = life event; major = major battle/turning point (full depth); ghazwah = expedition he ﷺ led; sariyyah = mission he sent. */
  kind: z.enum(['event', 'major', 'ghazwah', 'sariyyah']).default('event'),
  /** Commander of a sariyyah (personId) — or a name when the person has no card. */
  leaderId: Id.optional(),
  leaderName: z.string().optional(),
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
    set: z.enum(['overview', 'people', 'timeline', 'places', 'calendar', 'character', 'story']),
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

/**
 * Story Mode (comic) — owner decision round 2: NO drawn people and NO speech bubbles. Panels are compositions of
 * art-kit pieces (places, animals, objects, light) with an author caption. The art kit (src/art) has no human figures,
 * and these enums are the only pieces a panel can use, so a drawn person cannot be expressed in content.
 */
export const ArtBackground = z.enum(['desert', 'makkah-valley', 'kaaba-close', 'mountains', 'yemen-city', 'road', 'sky', 'sea', 'cave-hira', 'cave-thawr', 'madinah', 'badr', 'uhud', 'trench', 'arafat', 'garden', 'valley', 'jerusalem', 'safa', 'mina'])
export const ArtProp = z.enum(['elephant', 'elephant-kneel', 'elephant-small', 'birds', 'stones', 'camel', 'camels', 'tents', 'banners', 'dust', 'lamp', 'palm', 'kaaba', 'cloud', 'church', 'scroll', 'house', 'sheep', 'idols', 'idols-broken', 'ship', 'palace', 'spider-web', 'dove-nest', 'horse', 'mosque-palm', 'well', 'rain', 'wind', 'arrows', 'tree', 'fortress', 'campfires', 'grapes', 'grave', 'light', 'rock', 'black-stone', 'scroll-eaten', 'inkpot', 'monastery', 'garland-camels', 'water-flood', 'mats-lamp'])
export const ArtComposition = z.object({
  bg: ArtBackground,
  time: z.enum(['day', 'dusk', 'night']).default('day'),
  props: z.array(z.object({ id: ArtProp, x: z.number().min(0).max(100), y: z.number().min(0).max(100), scale: z.number().min(0.2).max(3).default(1), flip: z.boolean().optional() })).default([]),
  label: z.string().optional(), // optional calligraphy/text label drawn in the panel
})
export const Panel = z.discriminatedUnion('type', [
  z.object({ type: z.literal('scene'), art: ArtComposition, caption: z.string().min(1), alt: z.string().min(8) }),
  z.object({ type: z.literal('quote'), quote: Quote, caption: z.string().optional() }),
  z.object({ type: z.literal('fact'), title: z.string(), text: z.string() }),
  z.object({ type: z.literal('map'), view: MapView, caption: z.string(), alt: z.string().min(8) }),
  z.object({ type: z.literal('photo'), photoId: Id, caption: z.string() }),
])
export const Episode = z.object({
  id: Id,
  number: z.number().int().positive(),
  eventId: Id,
  title: z.string(),
  subtitle: z.string(),
  cover: ArtComposition,
  panels: z.array(Panel).min(10).max(20),
  badge: z.object({ name: z.string(), description: z.string() }),
  sourceRefs: z.array(SourceRef).min(1),
  reviewStatus: ReviewStatus,
})

/** Duas and Umrah (spec §2.4, §3.6–3.7). */
export const Dua = z.object({
  id: Id,
  title: z.string().min(1),
  /** Copied programmatically from quran.com / the hadith dataset; never typed by hand. */
  arabic: z.string().min(1),
  arabicSourceUrl: z.string().url().refine((u) => /quran\.com|sunnah\.com/.test(u), 'Arabic must come from quran.com or sunnah.com'),
  /** The exact file the Arabic was copied from (for audit). */
  datasetRef: z.string().url().optional(),
  /** Set when a human must fix or confirm the Arabic before release (e.g. a dataset typo). Shown in the UI. */
  arabicIssue: z.string().optional(),
  transliteration: z.string(),
  translation: z.string(),
  when: z.string(),
  why: z.string().optional(),
  source: SourceRef.refine((s) => !!s.url, 'dua source needs a link'),
  grading: z.enum(['quran', 'sahih', 'hasan']),
  gradingNote: z.string().optional(),
  umrahStep: z.enum(['preparation', 'ihram', 'entering', 'tawaf', 'prayer', 'zamzam', 'sai', 'leaving']).optional(),
  reviewStatus: ReviewStatus,
})

export const UmrahStep = z.object({
  id: Id,
  order: z.number().int(),
  title: z.string().min(1),
  arabicTitle: z.string().optional(),
  ruling: z.enum(['preparation', 'rukn', 'wajib', 'sunnah']),
  /** What to do if this is missed (required for rukn / wajib). */
  ifMissed: z.string().optional(),
  whatToDo: z.array(z.string().min(1)).min(1),
  kids: Paras,
  deep: Paras,
  forWomen: z.array(z.string()).optional(),
  duaIds: z.array(Id),
  commonMistakes: z.array(z.string().min(1)).min(1),
  tool: z.enum(['miqat-map', 'tawaf-counter', 'sai-counter', 'ihram-sorter', 'checklist']).optional(),
  sourceRefs: z.array(SourceRef.refine((s) => !!s.url, 'Umrah sources need a link')).min(1),
  reviewStatus: ReviewStatus,
}).refine((s) => s.ruling === 'preparation' || s.ruling === 'sunnah' || !!s.ifMissed, 'rukn/wajib steps must say what to do if missed')

export const UmrahPage = z.object({
  id: Id,
  title: z.string(),
  kids: Paras,
  deep: Paras,
  table: z.object({ head: z.array(z.string()), rows: z.array(z.array(z.string())) }).optional(),
  faqs: z.array(z.object({ q: z.string(), a: z.string(), url: z.string().url() })).optional(),
  sourceRefs: z.array(SourceRef.refine((s) => !!s.url, 'Umrah sources need a link')).min(1),
  reviewStatus: ReviewStatus,
})

/** Letters to kings and rulers (round 2). Words of the letters only as sourced quotes; otherwise indirect. */
export const Letter = z.object({
  id: Id,
  recipient: z.string().min(1),
  realm: z.string().min(1),
  capital: z.string().min(1),
  envoyName: z.string().min(1),
  envoyId: Id.optional(),
  hijriDisplay: z.string().min(1),
  ceDisplay: z.string().min(1),
  approx: z.boolean(),
  kids: Paras,
  deep: z.object({ theLetter: Paras, howItWasReceived: Paras, outcome: Paras }),
  mapTo: z.object({ lng: z.number(), lat: z.number() }),
  quotes: z.array(Quote).optional(),
  sourceRefs: z.array(SourceRef).min(1),
  reviewStatus: ReviewStatus,
})

export const Credits = z.object({
  book: z.object({ title: z.string(), arabicTitle: z.string(), author: z.string(), note: z.string() }),
  data: z.array(z.object({ name: z.string(), licence: z.string(), url: z.string().url(), note: z.string() })),
  software: z.array(z.object({ name: z.string(), licence: z.string(), url: z.string().url() })),
})

/** Family tree data (src/content/family.json). Nodes either link a person card or give a name only. */
const FamilyNode = z.object({ personId: Id.optional(), name: z.string().optional(), note: z.string().optional() }).refine((n) => n.personId || n.name, 'node needs personId or name')
export const Family = z.object({
  grandfather: FamilyNode,
  grandfatherChildren: z.array(FamilyNode),
  parents: z.array(FamilyNode),
  nurses: z.array(FamilyNode),
  carers: z.array(FamilyNode),
  wives: z.array(z.object({ personId: Id, father: FamilyNode.optional(), children: z.array(Id), note: z.string().optional() })),
  daughters: z.array(z.object({ personId: Id, husbands: z.array(FamilyNode), children: z.array(FamilyNode), note: z.string().optional() })),
  household: z.array(FamilyNode),
  reviewStatus: ReviewStatus,
  sourceRefs: z.array(SourceRef).min(1),
})
