import { Link } from '@tanstack/react-router'
import { credits } from '../../content/misc'
import { photos } from '../../content/photos'
import { counts, placeRef } from '../../content/lookup'
import { OrnamentRule, SectionHeader } from '../../components/ui'
import { Credit } from '../../components/Photo'

export function About() {
  return (
    <div className="flex flex-col gap-6 max-w-3xl">
      <SectionHeader kicker="About" title="About & sources" lede="What this app is, where its content comes from, and how it treats your privacy." />
      <section className="card p-5">
        <OrnamentRule>Our main source</OrnamentRule>
        <h2 className="h-card mt-3">{credits.book.title} — <span lang="ar" dir="rtl">{credits.book.arabicTitle}</span></h2>
        <p>by {credits.book.author}. {credits.book.note}</p>
      </section>
      <section className="card p-5">
        <OrnamentRule>How we write</OrnamentRule>
        <ul className="mt-3 pl-5 flex flex-col gap-1">
          <li>Everything is in our own words. Words of the Prophet ﷺ or anyone in history appear only as quotes with a source (Qur'an surah:ayah or hadith collection and number).</li>
          <li>Where reports differ, we say so and give the view of <em>The Sealed Nectar</em>. Weaker traditions are labelled "Tradition holds…".</li>
          <li>We never draw or show the Prophet ﷺ, any prophet, his family or his companions — not even a silhouette. People cards use names in calligraphy. Photos show places only.</li>
          <li>All content is currently a <strong>draft awaiting review</strong> by a knowledgeable scholar. Please tell us about mistakes.</li>
          <li>Coordinates are approximate and checked against Wikipedia/OpenStreetMap. Visiting tips go out of date — check official sources before travelling.</li>
        </ul>
      </section>
      <section className="card p-5">
        <OrnamentRule>Privacy</OrnamentRule>
        <p className="mt-3 mb-0"><strong>Nothing leaves your device.</strong> There are no accounts, no analytics, no ads and no third-party servers. The map, photos and fonts are all served from this app's own site, and your saved items, quiz scores and settings stay in your browser's storage.</p>
      </section>
      <p><Link to="/credits">Full credits: photos, map data and software →</Link></p>
      <p className="text-sm text-ink-soft">{counts.places} places · {counts.verifiedPhotos} verified photos.</p>
    </div>
  )
}

export function Credits() {
  const verified = photos.filter((p) => p.verified)
  return (
    <div className="flex flex-col gap-6">
      <SectionHeader kicker="Credits" title="Credits" lede="Thank you to everyone whose work makes this app possible." />
      <section className="card p-5">
        <h2 className="h-card">Data</h2>
        <ul className="pl-5">{credits.data.map((d) => <li key={d.name}><a href={d.url} target="_blank" rel="noopener noreferrer">{d.name}</a> — {d.licence}. {d.note}</li>)}</ul>
      </section>
      <section className="card p-5">
        <h2 className="h-card">Photos ({verified.length})</h2>
        <ul className="pl-5 flex flex-col gap-1">{verified.map((p) => <li key={p.id}><strong>{placeRef[p.placeId]?.name}:</strong> {p.alt}. <Credit photo={p} className="inline" /></li>)}</ul>
      </section>
      <section className="card p-5">
        <h2 className="h-card">Software</h2>
        <ul className="pl-5">{credits.software.map((s) => <li key={s.name}><a href={s.url} target="_blank" rel="noopener noreferrer">{s.name}</a> — {s.licence}</li>)}</ul>
      </section>
    </div>
  )
}
