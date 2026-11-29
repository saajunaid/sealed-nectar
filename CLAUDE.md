# Seerah Explorer — working rules

Source of truth: `docs/SPEC.md`. Depiction & speech rules: `docs/DEPICTION_POLICY.md`. **Section 2 of the spec overrides every design or feature decision.**

## Non-negotiable content rules (spec §2)

1. **Depiction.** Never draw or show the Prophet ﷺ, any prophet, his wives, children, family or any named companion — not a face, silhouette, shadow, back view or outline, in illustrations or photos. Show presence through places, objects, animals, light, calligraphy. **No drawn people at all** — Story Mode is narrated in author caption boxes (owner decision; no fictional narrators). People cards use calligraphy/geometric fronts — never portraits, for anyone.
2. **Speech.** No speech bubbles anywhere. Words of the Prophet ﷺ or any historical person appear only as a `quote` with a `source` (Qur'an surah:ayah, or hadith collection + number). No source → narrate indirectly. Never invent or paraphrase dialogue as if spoken by him ﷺ.
3. **Own words.** No verbatim passages from *The Sealed Nectar* (or islamqa.info / sunnah.com prose). Credit the book on About/Sources and in the footer.
4. **Every content item** has `sourceRefs` and `reviewStatus: "draft" | "reviewed"`. Only a knowledgeable human sets `reviewed`. An AI never does.
5. **Never fabricate** hadith references, dates, numbers or coordinates. Where reports differ, say so and give the book's view. If unsure of a hadith number, don't cite one — narrate indirectly and cite the book chapter. Hadith refs carry `refChecked: false` until checked on sunnah.com.
6. **Weak traditions** are labelled "Tradition holds…".
7. **Honorifics:** ﷺ after the Prophet's name, (AS) prophets, (RA) companions.
8. **Battles:** what happened and why it matters; no gore, no glorifying; gentle in Kids mode. **Opponents:** factual and calm.
9. **The book never ships.** `source/` stays outside `public/`, is never imported (ESLint blocks it), and `scripts/check-dist.ts` fails the build if any `source/` file, PDF or OCR text appears in `dist/`. OCR output lives in `source/text/` (gitignored) — **never commit it**.
10. **Umrah & duas (Phase 2):** every ruling, step and dua has a checkable source (quran.com / sunnah.com with grading / islamqa.info). Only sahih, hasan or Qur'anic duas. No "dua for round N" lists. Arabic copied from quran.com/sunnah.com with `arabicSourceUrl`; a human Arabic reader reviews every dua before release.
11. **Photos:** places only; no relics; no artwork of people. `verified: true` only after looking at the image.
12. **Privacy:** no runtime third-party requests, no analytics, nothing leaves the device.

## Depth standard (spec §3.0)

Every item has a Kids and a Deep-dive level; `npm run report` writes `reports/depth.md` with everything under the minimums. Content is written **era by era in batches** for review.

## Commands

| | |
|---|---|
| `npm run dev` | dev server (http://localhost:5173/sealed-nectar/) |
| `npm test` | Vitest: schemas, content rules, Hijri conversion, quiz, storage — **fails the build on rule violations** |
| `npm run build` | type-check, Vite build, then `check-dist` |
| `npm run report` | `reports/draft.md` + `reports/depth.md` |
| `npm run e2e` | Playwright smoke test |
| `npm run ocr` | OCR the book into `source/text/` (local only, ~1 h) |
| `npm run check:overlap` | flags 8-word runs shared with the OCR text (local only) |
| `npm run photos` | fetch + convert photos listed in `content/photos.manifest.json` |
| `npm run map` | rebuild `public/map/hijaz.pmtiles` + style assets |

## Layout

- `src/content/*.json` — all content, validated by `src/schemas/index.ts`.
- `content/photos.manifest.json` — place → Commons files; `scripts/fetch-photos.ts` writes `public/photos/` and `src/content/photos.json`.
- `src/lib/hijri.ts` — tabular Hijri + Julian conversion. Never use `CE − 621` or Intl umalqura for 7th-century dates.
- `src/sw/sw.ts` — service worker (precache, photo CacheFirst, PMTiles range requests).
