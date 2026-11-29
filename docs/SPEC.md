# Seerah Explorer — Product & Build Spec (v3)

Repo: `saajunaid/sealed-nectar` · Hosting: GitHub Pages · Type: installable PWA (desktop + mobile)
Source reference: *Ar-Raheeq Al-Makhtum* (The Sealed Nectar), Safi-ur-Rahman al-Mubarakpuri — the factual guide, credited, never reproduced.
Reference prototype: `reference/notebooklm-prototype.html` (the NotebookLM "Digital Museum" build). Port its structure, interactions and design tokens; fix its errors (section 7).

---

## 1. What we are building

An app kids actively *want* to open — deep content, real photos, real interactive maps, things to tap, drag, count and collect. The prototype's main failure was thinness (one or two sentences per item, drawings instead of photos, no real map). Depth is a requirement, not a nice-to-have (section 3.0).

Four areas:

- **Museum** — the full interactive explorer from the prototype: overview, people, timeline, character, mosques, mountains & wells, calendar, visitor's guide, quiz. Real photographs and an interactive map. *Kids / Deep-dive* reading toggle on every page.
- **Story Mode** — the Seerah as comic-style episodes for children aged **8–12**: panels, captions, narrator speech bubbles, page turns, quiz and badge per episode. Looks like a comic; is a respectful learning tool, not entertainment fiction.
- **Umrah Guide** — a complete, step-by-step, interactive guide to performing Umrah from authentic sources, with every relevant dua (section 3.6).
- **Duas** — a library of authentic duas organised by situation, built for kids to learn and memorise (section 3.7).

## 2. Non-negotiable content rules

These override every design or feature decision. Put them in `CLAUDE.md` and enforce in tests where possible.

### 2.1 Depiction policy (`docs/DEPICTION_POLICY.md`)
- **Never draw or show** the Prophet ﷺ, any prophet, his wives, children, family, or any named companion — no face, silhouette, shadow, back view or outline. Applies to illustrations *and* photos (no paintings, film stills or "artist's impressions").
- Show his presence through places, objects, animals, light and calligraphy (his name in Arabic calligraphy, a soft glow, the spider's web at Thawr, the camel Qaswa).
- The only drawn characters are **fictional present-day narrators**: two children and a grandparent storyteller.
- People cards use calligraphy/geometric fronts — **never portraits**, for anyone, including opponents.
- Final rules to be confirmed with a scholar; keep the policy file easy to tighten.

### 2.2 Speech policy
- Only the fictional narrators get speech bubbles.
- Words of the Prophet ﷺ or any historical person appear only as a **quote** with a required `source` (Qur'an surah:ayah, or hadith collection + number). No source → narrate indirectly.
- Never invent or paraphrase dialogue as if spoken by him ﷺ.

### 2.3 Accuracy & copyright
- All text in **our own words**. No verbatim passages from The Sealed Nectar. Credit the book on an About/Sources page and in the footer.
- Every content item carries `sourceRef` and `reviewStatus: "draft" | "reviewed"`. A build script prints a report of all `draft` items. Nothing goes public as "reviewed" without a knowledgeable human check.
- **Never fabricate** hadith references, dates, numbers or coordinates. Where reports differ, say so and give the book's view.
- Weakly sourced traditions (e.g. the cloud at Masjid al-Ghamamah) are labelled "tradition holds…", not stated as fact.
- ﷺ after the Prophet's name, (AS) for prophets, (RA) for companions.
- Battles: explain what happened and why it matters; no gore, no glorifying. In Kids mode, keep it gentle.
- Opponents: factual and calm, no mockery.
- The book PDF is committed at `source/sealed-nectar.pdf` for reference only. It must **never be served by the app**: keep `source/` outside `public/`, never import it, and add a build check that fails if any file from `source/` appears in `dist/`. It is a scanned image PDF (no text layer): OCR it in the session (`ocrmypdf` / `tesseract`) into `source/text/`, which is **gitignored**. Never commit OCR output.

### 2.4 Umrah & dua sourcing
- **Every ruling, step and dua must have a source** the reader can check: Qur'an (surah:ayah, link to quran.com), hadith (collection + number, link to sunnah.com, with grading), and/or a fatwa (islamqa.info question number + link, or another established source). No source → it does not go in.
- **Primary references:** islamqa.info for rulings and the Umrah method; sunnah.com and quran.com for texts; *Hisn al-Muslim* (Fortress of the Muslim) as the index of everyday duas; the Saudi Ministry of Hajj & Umrah / Nusuk for current practical rules (permits, Rawdah booking, miqat locations). Supporting: the manasik works of Shaykh Ibn Baz, Ibn 'Uthaymin and al-Albani.
- **Copyright:** these sites' text is copyrighted. Write explanations in our own words and link to the source; quote only the Qur'an/hadith texts themselves. The Arabic of a dua is prophetic text and can be shown in full; English translations and transliterations are our own.
- **Authentic only:** include only duas graded sahih or hasan (or Qur'anic). Show the grading.
- **No invented specifics:** there is no fixed dua for each round of tawaf or sa'i. Do not include "dua for round 1, round 2…" lists; teach that any dua is fine, and show only the specific words the Sunnah gives (the talbiyah, the takbir at the Black Stone, *Rabbana atina* between the Yemeni Corner and the Black Stone, the dhikr on Safa and Marwah, the verse at the start of sa'i, etc.).
- **Rulings classes:** label each element as pillar (rukn), obligation (wajib) or sunnah, and what to do if it's missed. Where the four schools differ in a way that changes what a family does (e.g. classification of an act, women's ihram details), say so in one plain line and link the source; follow islamqa.info as the default.
- **Arabic accuracy:** LLMs make mistakes in Arabic diacritics. Every Arabic text must be copied from (and checked character by character against) quran.com or sunnah.com, with the source URL stored. **A person who reads Arabic well must review every dua before release.** A wrong dua is the worst bug this app can have.
- **Kids-specific:** include how Umrah works for children (a child's Umrah is valid; a guardian makes the intention for a young child), with sources.

## 3. Features

### 3.0 Content depth standard (applies everywhere)
Every content item has **two levels**: *Kids* (simple, short sentences) and *Deep-dive*. Minimums — the build's content report flags anything under them:

| Item | Kids | Deep-dive | Also required |
|---|---|---|---|
| Timeline event | 80–150 words | 400–800 words in sub-sections: *what happened · who was there · where · why it matters · lesson for us* | dual date, linked people & places, 1–3 photos or map view, 3+ quiz questions, sources |
| Person | 60–120 words | 200–400 words: *who they were · their story with the Prophet ﷺ · what they're remembered for · passing* | Arabic name, relationships (ids), linked events, 2+ quiz questions |
| Place (mosque/mountain/well/site) | 60–120 words | 200–400 words: *history · events here · today* | verified coordinates, **3–6 verified photos**, map pin, linked events, visiting notes |
| Umrah step | 60–120 words | 200–500 words with rulings | duas, sources, common mistakes, diagram/animation |
| Dua | when + meaning in simple words | full meaning, virtue, context | Arabic (verified), transliteration, translation, source + grading |

Generate content **era by era in batches**, not all at once, so each batch can be reviewed. Volume is large (roughly 50–60k words in total), so the review step is planned, not an afterthought.

### 3.1 App shell (port from prototype)
- Collapsible left sidebar with icon-only mode + tooltips (desktop), overlay drawer (mobile ≤640px), plus a **bottom tab bar on mobile** for the 4–5 main destinations.
- Header: theme toggle (light / dark, follows system by default), saved-items pill, Kids/Deep-dive toggle.
- Hash routes per section (`#/people`, `#/timeline/badr`, …) so every view is linkable and the back button works.
- Global search across people, events and places.
- Bookmarks ("Saved") across all card types, persisted in `localStorage`.

### 3.2 Museum sections (port all prototype sections, then deepen)
1. **Overview** — hero, stat cards (23-year mission, 13 Makkan / 10 Madinan years, 63-year life), phase chart, section directory, "continue where you left off", quiz best scores.
2. **People & relationships** — 47+ profiles in categories (Mothers of the Believers, children, Banu Hashim, companions, allies & envoys, opponents). Search, category pills, **3D flip cards** (front: name in English + Arabic, role, dates, traits; back: role in the Seerah, key contributions, passing). Add a **relationship view**: simple family/lineage tree for Banu Hashim and the household.
3. **Timeline & events** — every era: pre-Islamic Arabia & lineage, birth & early years, youth & marriage, first revelation, secret & open da'wah, Abyssinia, boycott, Year of Grief, Ta'if, Isra' & Mi'raj, 'Aqabah, Hijrah, Badr, Uhud, Trench, Hudaybiyah, Khaybar, Mu'tah, Conquest of Makkah, Hunayn, Tabuk, Year of Delegations, Farewell Hajj, his passing ﷺ. Era filter pills, search, dual dates (Hijri / CE), 2-sentence summary, expandable narrative (Kids vs Deep-dive length), linked people and places, key lesson.
4. **Character (Shama'il)** — physical description **text only, from sourced narrations**; character, daily life, treatment of children, animals, neighbours and enemies.
5. **Mosques** — 10 mosques (Al-Haram, An-Nabawi, Quba, Al-Qiblatayn, Al-Jumu'ah, Al-Ghamamah, Al-Bay'ah, Al-Jinn, Al-Khayf, the Seven Mosques). City filter, search, photo card, detail view with gallery.
6. **Mountains & wells** — 7 mountains, 8 wells. Type filter, search, photo cards, current status.
7. **Calendar origins** — pre-Islamic lunar months & Nasi', Year of the Elephant dating, 'Umar (RA) and the Hijri era, comparison table, and a **correct** interactive converter (section 5).
8. **Visitor's guide** — Makkah, Madinah, Badr, Ta'if, Hudaybiyah; Famous vs Hidden-gem filter, region filter, visiting tips with a `lastChecked` date (these go stale).
9. **Quiz** — Kids (beginner) and Deep-dive modes, per-section and per-episode question sets, instant green/red feedback with explanation, progress bar, score, best scores saved, missed questions revisited later (simple spaced repetition).

### 3.3 Interactive map (real map, self-hosted)
- **MapLibre GL JS + a self-hosted PMTiles vector map** of the Hijaz (OpenStreetMap data via a Protomaps extract) served from GitHub Pages, which supports the HTTP range requests PMTiles needs. No third-party tile servers, no API keys, no kids' data sent anywhere. Self-host the style, glyphs (fonts) and sprites too. Show "© OpenStreetMap contributors" (ODbL requires it).
- Keep the `.pmtiles` extract small: Hijaz bounding box (Makkah–Madinah–Badr–Ta'if–Tabuk), max zoom ~14, **under 50 MB** (GitHub warns above 50 MB and blocks 100 MB files). Lower max zoom outside the cities if needed.
- **Offline:** a hosted PMTiles file is still read over the network. Add a "Download map for offline" button that caches the whole file, and serve range requests from the cache with `workbox-range-requests`.
- **Features:** pan/zoom/rotate; markers by layer (mosques, mountains, wells, battle sites, visitor sites) with photo popups → place page; **animated Hijrah route** (Makkah → Cave Thawr → coastal route → Quba → Madinah) that plays step by step with day markers; battle maps for Badr, Uhud and the Trench showing positions as simple shapes (no people); "fly to" from any timeline event or place; **"Where in Arabia?" map game** (tap where Badr is).
- Stretch: 3D terrain for Uhud, Thawr and Hira from a self-hosted terrain PMTiles.
- Every coordinate verified (section 7 item 6). Each place also gets an "Open in Maps" link.

### 3.4 Real landmark photos
- **Source:** Wikimedia Commons (clear licences and author metadata via API). Unsplash only if downloaded and verified. **Do not use any image URL from the prototype or the original Gemini brief** — they are unverified, and several were flagged as suspicious.
- **Pipeline:** `content/photos.manifest.json` maps place id → Commons file. `scripts/fetch-photos.ts` downloads each original via the Commons API, records `author`, `licence`, `licenceUrl`, `sourcePage`, strips EXIF, and outputs AVIF + WebP at 480 / 960 / 1600 px with `sharp` into `public/photos/`.
- **Verification:** after downloading, open and look at every image and confirm it shows the named place. Set `verified: true` only then. **The build fails if a displayed photo is unverified** or missing licence data.
- **Display:** responsive `<picture>` with lazy loading, a blurred-placeholder or SVG scene while loading, a lightbox gallery (swipe, arrows, Esc), and a visible credit line on every photo ("Photo: Author · CC BY-SA 4.0 · Wikimedia Commons", linked). A Credits page lists all.
- **Photo rules:** places only. No photos where people are the subject (distant crowds are fine), nothing claiming to show relics, no artwork depicting people.
- **Offline:** precache the 480 px thumbnails; larger sizes cached on first view (Workbox CacheFirst with expiry). Keep the precache under ~15 MB.
- Keep the prototype's procedural SVG scenes as the fallback when a photo can't load.

### 3.5 Story Mode
- **Journey map** home: stylised path Makkah → Madinah with episode stops; locked/unlocked/completed states.
- **Comic reader:** one panel at a time on mobile (swipe, Next/Previous, arrow keys), page grid on desktop. Panel types: `scene` (SVG art + caption), `narrator` (narrator + speech bubble), `quote` (calligraphic card + source), `fact` ("Did you know?"), `map`, and `photo` ("the real place today", from the verified photo set).
- **Episode 1: The Year of the Elephant** — 10–15 panels + 5–8 quiz questions + badge. (Before his birth ﷺ, so it is easy to tell well under the depiction rules.)
- **Art:** an SVG asset kit in `src/art/` — backgrounds (desert day/night, Makkah valley, Kaaba, mountains, palms), props (camels, elephant, birds, spider web, lanterns, scrolls), the three narrators in 5–6 poses. Flat shapes, consistent line weight, the app palette. Design for reuse; this is the bottleneck.
- Optional later: read-aloud per panel via Web Speech API.

### 3.6 Umrah Guide
- **Interactive walkthrough** in order, one step per screen, swipe/next, progress bar: preparation (intention, sincerity, permits/Nusuk, packing list) → **miqat** (interactive map of the five miqats, which applies to which travel route, flying over a miqat) → **ihram** (what to do before, men's and women's dress, what becomes forbidden, what to do if something forbidden happens by mistake) → **talbiyah** (when to start, when to stop) → entering Makkah and Al-Masjid Al-Haram (dua for entering a mosque) → **tawaf** (start line at the Black Stone, idtiba' and raml for men, touching/pointing, the Yemeni corner, *Rabbana atina*, seven rounds) → two rak'ahs behind Maqam Ibrahim (recommended surahs) → **Zamzam** → **sa'i** (verse at Safa, the dhikr on Safa and Marwah, the green markers, seven laps from Safa to Marwah) → **halq or taqsir** → Umrah complete.
- **Interactive tools:** a top-down animated diagram of the Kaaba with a **tawaf round counter** (tap to count rounds, highlights the Black Stone and Yemeni corner, anticlockwise motion); a **sa'i lap counter** between Safa and Marwah (shows which hill you should end on); an ihram do's & don'ts sorter game; a printable-style **checklist** (shown on screen with a Copy button).
- **Each step page:** what to do, Kids and Deep-dive explanations, rulings class (rukn / wajib / sunnah), the duas for that step (linked from the Duas library), **common mistakes**, sources.
- **Extra pages:** Umrah for children; Umrah for women (including what to do if her period starts); difference between Umrah and Hajj in one clear table; FAQs (from islamqa.info answers, in our words, linked); etiquette in the Two Holy Mosques; visiting Madinah (separate from Umrah, with its own sources).
- Map integration: miqats, Masjid al-Haram, Safa/Marwah on the real map.

### 3.7 Duas library
- **Scope:** authentic duas organised by situation — morning & evening, waking & sleeping, eating & drinking, entering/leaving home, the toilet, the mosque, wudu, after salah, travel, rain & weather, illness & visiting the sick, distress & worry, gratitude, forgiveness, parents & family, protection, the Qur'anic "Rabbana" duas, and all Umrah duas. Start with ~60–80 that children use most (*Hisn al-Muslim* as the index), then grow. "Every dua ever" is not a goal — authentic and learnable is.
- **Each dua card:** large Arabic with full harakat (`lang="ar"`, Amiri), transliteration, our English translation, when to say it, a short kid-friendly "why", source + grading with link.
- **Learning mode (the part that makes it fun):** tap word-by-word to reveal meaning; **memorise mode** that hides words progressively until you can say it all; flashcards; "dua of the day" on the home screen; stars per dua (heard → read → memorised); collections ("My 10 duas"); badges for categories completed.
- **Audio:** each dua has an optional audio slot. Use recordings you make or have permission to use (e.g. a teacher or family member reciting) — not ripped audio, and not Arabic text-to-speech (it mispronounces). Audio files live in `public/audio/` and are cached for offline.
- Search across Arabic, transliteration and English.

### 3.8 Things that make it fun (across the app)
- **Explorer passport:** visiting a place page or finishing an episode stamps a passport with that place's stamp.
- **Games:** timeline ordering (drag events into order), matching (person ↔ role), "Where in Arabia?" map game, Umrah step sorter, dua memorise challenges.
- **Progress:** badges, passport, stars — all local, no leaderboards, no streak guilt.
- **Polish:** flip, page-turn and route-drawing animations; sound effects off by default; everything works one-handed on a phone.

### Out of scope
Accounts, backend, analytics, ads, AI chat, third-party map tiles, user uploads.

## 4. Design

- **Base:** port the prototype's design tokens (ivory/terracotta light, midnight-emerald/burnished-gold dark), arch-top cards, ornament rules, flip cards, filter pills, 44px targets. Self-host fonts with `@fontsource` (no Google Fonts request at runtime). Add Amiri for Arabic.
- **Story Mode** gets its own comic layer on the same tokens: bold panel borders, caption boxes, speech bubbles, a friendlier rounded display font (e.g. Baloo 2) and a highly readable body font (e.g. Lexend).
- Respect `prefers-reduced-motion`; one purposeful animation per screen (flip, page turn).
- Accessibility: WCAG AA contrast in both themes, keyboard operable everything (flip cards, lightbox, map markers), alt text for every photo and panel, `lang="ar"` + `dir="rtl"` on Arabic spans.

## 5. Technical

- **Stack:** React 19 + Vite + TypeScript + Tailwind CSS v4 + TanStack Router (**hash history**) + `vite-plugin-pwa` (Workbox, incl. `workbox-range-requests`) + `lucide-react` + `motion` + `maplibre-gl` + `pmtiles`. Drag-and-drop for games: `@dnd-kit`. Charts: Chart.js or hand-built SVG.
- **No backend, no runtime third-party requests.** Fully usable offline after first load (photos at thumbnail size at minimum).
- **Vite `base`:** `/sealed-nectar/`; manifest `scope` and `start_url` match.
- **Content as data** in `src/content/`: `people.json`, `timeline.json`, `places.json` (mosques, mountains, wells, guide — one schema with a `kind` field), `character.json`, `calendar.json`, `quizzes/*.json`, `episodes/*.json`, `umrah.json`, `duas.json`, `credits.json`. Validated with **zod** at build and in tests.
- **Content tests (must fail the build):** speech bubble for a non-narrator; `quote` without `source`; photo not `verified` or missing licence; place without coordinates; dangling cross-references (event → person/place ids); dua or Umrah step without source link, grading or (for Arabic) `arabicSourceUrl`; any "dua for round N" entry.
- **Hijri conversion:** use `Intl.DateTimeFormat` with `calendar: 'islamic-umalqura'` (or a tested algorithm) — never `CE − 621`. Show ranges where a CE year spans two AH years.
- **Tests:** Vitest for schemas, content rules, quiz scoring, date conversion, storage. One Playwright smoke test per mode.
- **CI/CD:** GitHub Actions → lint, test, build → `actions/deploy-pages` on push to `main`. (Manual step: Settings → Pages → Source: GitHub Actions.)
- **PWA:** manifest, icons (192/512 + maskable), install button, offline fallback page, "new version available" toast.
- **Privacy:** nothing leaves the device; say so on the About page.

## 6. Phases

**Phase 1 — Platform + Museum**
Scaffold, CLAUDE.md, policies, schemas & content tests (incl. depth report), CI deploy. Port every prototype section and interaction, with data in JSON and section-7 errors fixed. Photo pipeline with verified photos for every place. MapLibre + PMTiles map with layers and the animated Hijrah route. Content written to the section 3.0 depth standard, era by era — start with the Makkan period and the Hijrah, then continue. All content `draft`.

**Phase 2 — Umrah Guide + Duas**
Full Umrah walkthrough with tawaf and sa'i counters, miqat map, extra pages; duas library with learning modes. Arabic texts verified against quran.com / sunnah.com; human Arabic review before release.

**Phase 3 — Story Mode**
Journey map, comic reader, art kit, Episode 1 with quiz and badge. Test with real kids before more episodes.

**Phase 4+** — remaining eras to full depth, more episodes, games (3.8), relationship tree, read-aloud, 3D terrain, review passes.

### Acceptance (each phase)
- [ ] Deployed at `https://saajunaid.github.io/sealed-nectar/` from CI.
- [ ] Installs on Android Chrome, iOS Safari (Add to Home Screen), desktop Chrome/Edge; works offline after first visit.
- [ ] Lighthouse mobile: Accessibility ≥ 95, Performance ≥ 90, installable.
- [ ] Every view correct at 360 px and 1440 px, both themes.
- [ ] Every photo verified, credited, and loads from the app's own origin.
- [ ] All content tests pass; `draft` and depth reports generated; nothing under the 3.0 minimums in that phase's scope.
- [ ] Map works offline after "Download map"; PMTiles file under 50 MB.
- [ ] (Phase 2) Every dua and Umrah step has a working source link and grading; every Arabic text has a stored source URL.
- [ ] No PDF, OCR text or book passages in `dist/` or the deployed site; no OCR text committed.

## 7. Known errors in the prototype — fix when porting

1. **Birth date:** prototype says 12 Rabi' al-Awwal. The Sealed Nectar gives **Monday 9 Rabi' al-Awwal, Year of the Elephant (20 or 22 April 571 CE)**. Use the book's view; note that the 12th is the widely commemorated date.
2. **Farewell Sermon location:** not "on" Jabal al-Rahmah. It was delivered in the valley of 'Uranah (Batn al-Wadi) at 'Arafah; he stood near Jabal al-Rahmah afterwards. Fix the Arafat place card and timeline entry.
3. **Calendar anachronism:** the prototype says Abyssinia, Byzantium, Najran and Levantine trade records used the "Era of 'Isa / AD". AD dating wasn't in common use then (Byzantium used indiction cycles and the Anno Mundi era; the Seleucid era was common in the Levant). Rewrite that panel and table row.
4. **Epoch slider maths:** `AH = CE − 621` ignores that lunar years are shorter. Replace with real conversion (section 5).
5. **Bi'r Ghars:** the prototype merges two separate reports — the "seven waterskins" narration (which doesn't name a well) and a separate, weaker report about Bi'r Ghars. Split them or drop the claim; fix the matching Deep-dive quiz question.
6. **Coordinates & "exact site" claims:** treat every coordinate as unverified. Check each against Wikipedia/OpenStreetMap, round to 3 decimals, label as approximate. Remove "exact site" wording (e.g. Hudaybiyah).
7. **Traditions stated as fact:** Masjid al-Ghamamah's cloud, "seventy prophets prayed" at Masjid al-Khayf, the Seven Mosques as command posts → "tradition holds…".
8. **Umayyah ibn Khalaf:** "slain by the very man he once enslaved" oversimplifies — Bilal (RA) called him out and others joined. Reword.
9. **Visitor tips** (Nusuk booking for Ar-Rawdah, opening hours, hikes) — add `lastChecked`, re-verify before release.
