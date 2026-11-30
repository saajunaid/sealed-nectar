# Depiction & Speech Policy

Status: **working policy, pending scholar review.** Every rule is numbered so it can be tightened without rewording the rest. When in doubt, apply the stricter reading. Rules marked **[test]** are enforced by `tests/content-rules.test.ts` and fail the build.

## D — What may be drawn or shown

- **D1. Never depicted.** The Prophet Muhammad ﷺ, any prophet (AS), his wives, his children, his family, and any named companion (RA). No face, silhouette, shadow, back view, outline, hand, or crowd member "standing in" for them.
- **D2. Applies to every medium.** Illustrations, SVG scenes, icons, photos, paintings, film stills, "artist's impressions", AI images.
- **D3. Showing presence without depiction.** Use places, objects, animals, light and calligraphy: his name in Arabic calligraphy, a soft glow, the spider's web at Thawr, the camel al-Qaswa', an empty path. Footprints, hands and shadows are **not** allowed (too close to a body).
- **D4. No drawn people at all.** (Decided by the project owner, round 2: no fictional narrators.) Story Mode comics show places, animals, objects, light and calligraphy only; no human figure of any kind is drawn — not the Prophet ﷺ, not companions, not opponents, not crowds or soldiers. An army is shown by tents, banners, dust and an elephant, never by figures. **[test]** panel art ids must come from the art kit, which contains no human figures.
- **D5. People cards.** Calligraphy or geometric fronts only. **No portraits for anyone**, including opponents and unnamed people. **[test]** `people.json` has no image field.
- **D6. Opponents and battles.** No people in battle maps; positions are simple shapes (rectangles, arrows). No gore.

## P — Photos

- **P1. Places only.** No photo where a person is the subject. Distant crowds (e.g. the mataf from above) are acceptable.
- **P2. No relics.** No photo that claims to show a relic, hair, footprint, sword, or garment of the Prophet ﷺ or a companion.
- **P3. No artwork showing people,** including museum dioramas and reconstructions with figures.
- **P4. Provenance.** Wikimedia Commons (or Unsplash if downloaded and checked) with author and licence recorded. **[test]** every displayed photo has `verified: true`, `author`, `licence`, `sourcePage`.
- **P5. Verification means a person looked.** `verified: true` is set only after the image file was opened and confirmed to show the named place. Never from the filename alone.

## S — Speech

- **S1. No speech bubbles.** Comics are narrated by the author in caption boxes, like a non-fiction comic. **[test]** any `bubble` field, or a `narrator` panel, fails the build.
- **S2. Historical words are quotes, never dialogue.** Words of the Prophet ﷺ or any historical person appear only in a `quote` with a required `source`: Qur'an (surah:ayah) or hadith (collection + number). **[test]** a quote without a complete source fails.
- **S3. No source → narrate indirectly.** "He told them to be patient," not a quotation.
- **S4. Never invent or paraphrase speech as if he ﷺ said it.** Indirect narration must still follow a known report.

## H — Honorifics and tone

- **H1.** ﷺ after the Prophet's name; (AS) for prophets; (RA) for companions. **[test, heuristic]** "the Prophet" in prose is followed by ﷺ.
- **H2.** Battles: what happened and why it matters; no glorifying. Kids mode stays gentle.
- **H3.** Opponents: factual and calm, no mockery.
- **H4.** Weakly sourced traditions are labelled "Tradition holds…" (or "A weaker report…"), never stated as fact. **[test]** `traditionNotes` must start with such a label.

## Changing this policy

Open a PR that edits the numbered rule and, if it is marked **[test]**, the matching test. Do not loosen a rule without a named reviewer.
