import { Link, useNavigate, useSearch } from '@tanstack/react-router'
import { Download, Gamepad2, Pause, Play, Route, SkipBack, SkipForward, Trash2 } from 'lucide-react'
import * as maplibregl from 'maplibre-gl'
import type { Map as MLMap } from 'maplibre-gl'
import { BASE, PMTILES_CACHE, PMTILES_URL, ensureProtocol, mapStyle } from './mapCore'
import 'maplibre-gl/dist/maplibre-gl.css'
import { useCallback, useEffect, useRef, useState } from 'react'
import { eventById, events } from '../../content/events'
import { placeById, places } from '../../content/places'
import { photosForPlace } from '../../content/photos'
import type { Place } from '../../schemas'
import { HIJRAH_STOPS, pointsPerStop, routeLine } from './hijrah'
import { BATTLES } from './battles'
import { WhereGame } from './WhereGame'

export const LAYER_META = {
  mosques: { label: 'Mosques', color: '#1d6356' },
  mountains: { label: 'Mountains', color: '#8e5a2b' },
  wells: { label: 'Wells', color: '#2d6f9a' },
  battles: { label: 'Battle sites', color: '#8c3838' },
  visitor: { label: 'Visitor sites', color: '#7a5a10' },
  expeditions: { label: 'Expeditions', color: '#5b3f8a' },
} as const
type LayerId = keyof typeof LAYER_META

export function MapPage() {
  const search = useSearch({ from: '/map' })
  const navigate = useNavigate()
  const box = useRef<HTMLDivElement>(null)
  const map = useRef<MLMap | null>(null)
  const markers = useRef<{ m: maplibregl.Marker; p: Place }[]>([])
  const [ready, setReady] = useState(false)
  const [visible, setVisible] = useState<Record<LayerId, boolean>>({ mosques: true, mountains: true, wells: true, battles: true, visitor: true, expeditions: false })
  const expMarkers = useRef<maplibregl.Marker[]>([])
  const [mode, setMode] = useState<'explore' | 'hijrah' | 'game' | 'battle'>(search.route === 'hijrah' ? 'hijrah' : 'explore')
  const [battle, setBattle] = useState<string>('badr')
  const dark = document.documentElement.dataset.theme === 'dark'

  useEffect(() => {
    ensureProtocol()
    const m = new maplibregl.Map({
      container: box.current!,
      style: mapStyle(dark),
      center: [39.3, 22.9],
      zoom: 5.6,
      maxBounds: [[35.3, 19.8], [42.0, 29.7]],
      minZoom: 4.5,
      maxZoom: 16,
      attributionControl: { compact: false },
      cooperativeGestures: false,
    })
    m.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), 'top-right')
    m.addControl(new maplibregl.ScaleControl({ unit: 'metric' }), 'bottom-left')
    m.on('load', () => setReady(true))
    map.current = m
    return () => { m.remove(); map.current = null; setReady(false) }
  }, [dark])

  // Markers (HTML buttons → keyboard operable, spec §4).
  useEffect(() => {
    const m = map.current
    if (!m || !ready) return
    markers.current.forEach(({ m: mk }) => mk.remove())
    markers.current = places.map((p) => {
      const el = document.createElement('button')
      el.type = 'button'
      el.className = 'map-marker'
      el.style.background = LAYER_META[p.mapLayer].color
      el.setAttribute('aria-label', `${p.name} (${LAYER_META[p.mapLayer].label})`)
      el.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="#fff" aria-hidden="true"><circle cx="12" cy="12" r="6"/></svg>`
      const ph = photosForPlace(p.id)[0]
      const pop = document.createElement('div')
      pop.style.width = '240px'
      pop.innerHTML = `${ph ? `<img src="${BASE}photos/${ph.base}-480.webp" alt="" style="width:100%;height:120px;object-fit:cover;display:block">` : ''}<div style="padding:10px 12px"><strong style="display:block">${escapeHtml(p.name)}</strong><span style="font-size:12px;opacity:.8">${escapeHtml(p.city)} · approximate location</span><p style="font-size:13px;margin:6px 0">${escapeHtml(p.summary)}</p><a href="#/places/${p.id}" style="font-weight:600">Open place page →</a>${ph ? `<p style="font-size:10px;opacity:.75;margin:6px 0 0">Photo: ${escapeHtml(ph.author)} · ${escapeHtml(ph.licence)} · Wikimedia Commons</p>` : ''}</div>`
      const mk = new maplibregl.Marker({ element: el }).setLngLat([p.coords.lng, p.coords.lat]).setPopup(new maplibregl.Popup({ offset: 18, maxWidth: '260px' }).setDOMContent(pop)).addTo(m)
      return { m: mk, p }
    })
  }, [ready])

  useEffect(() => {
    markers.current.forEach(({ m, p }) => { m.getElement().style.display = visible[p.mapLayer] && mode !== 'game' ? '' : 'none' })
    expMarkers.current.forEach((m) => { m.getElement().style.display = visible.expeditions && mode === 'explore' ? '' : 'none' })
  }, [visible, mode, ready])

  // Expeditions layer: one marker per expedition/mission destination (approximate; mapView from the content).
  useEffect(() => {
    const m = map.current
    if (!m || !ready) return
    expMarkers.current.forEach((mk) => mk.remove())
    // Only pins whose map view is a sourced site location (zoomed in); regional views (zoom < 8) would look like precise pins.
    expMarkers.current = events.filter((e) => (e.kind === 'ghazwah' || e.kind === 'sariyyah' || e.kind === 'major') && e.mapView && e.mapView.zoom >= 8).map((e) => {
      const el = document.createElement('button')
      el.type = 'button'; el.className = 'map-marker'; el.style.background = LAYER_META.expeditions.color; el.style.width = '22px'; el.style.height = '22px'
      el.setAttribute('aria-label', `${e.title} (${e.date.hijriDisplay})`)
      el.style.display = 'none'
      const pop = document.createElement('div'); pop.style.padding = '10px 12px'; pop.style.maxWidth = '240px'
      pop.innerHTML = `<strong>${escapeHtml(e.title)}</strong><br><span style="font-size:12px">${escapeHtml(e.date.hijriDisplay)} · ${escapeHtml(e.date.ceDisplay)}</span><p style="font-size:13px;margin:6px 0">${escapeHtml(e.summary)}</p><a href="#/timeline/${e.id}" style="font-weight:600">Read more →</a>`
      return new maplibregl.Marker({ element: el }).setLngLat([e.mapView!.lng, e.mapView!.lat]).setPopup(new maplibregl.Popup({ offset: 14 }).setDOMContent(pop)).addTo(m)
    })
  }, [ready])

  // Fly-to from ?place= or ?event=
  useEffect(() => {
    const m = map.current
    if (!m || !ready) return
    if (search.place) {
      const p = placeById.get(search.place)
      if (p) { m.flyTo({ center: [p.coords.lng, p.coords.lat], zoom: 14 }); markers.current.find((x) => x.p.id === p.id)?.m.togglePopup() }
    } else if (search.event) {
      const e = eventById.get(search.event)
      const p = e && placeById.get(e.placeIds[0])
      if (e?.id === 'hijrah') setMode('hijrah')
      else if (e?.mapView) m.flyTo({ center: [e.mapView.lng, e.mapView.lat], zoom: e.mapView.zoom })
      else if (p) m.flyTo({ center: [p.coords.lng, p.coords.lat], zoom: 13 })
    }
  }, [ready, search.place, search.event])

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-2 items-center" role="group" aria-label="Map mode">
        <button type="button" className="pill" aria-pressed={mode === 'explore'} onClick={() => setMode('explore')}>Explore places</button>
        <button type="button" className="pill" aria-pressed={mode === 'hijrah'} onClick={() => setMode('hijrah')}><Route size={16} aria-hidden /> The Hijrah route</button>
        <button type="button" className="pill" aria-pressed={mode === 'battle'} onClick={() => setMode('battle')}>Battle maps</button>
        <button type="button" className="pill" aria-pressed={mode === 'game'} onClick={() => setMode('game')}><Gamepad2 size={16} aria-hidden /> Where in Arabia?</button>
      </div>
      <div className="relative card overflow-hidden" style={{ height: 'min(70dvh, 640px)' }}>
        {/* inline position: maplibre-gl.css sets .maplibregl-map { position: relative }, which would beat a Tailwind class */}
        <div ref={box} style={{ position: 'absolute', inset: 0 }} role="region" aria-label="Map of the Hijaz" />
        {!ready && <div className="absolute inset-0 grid place-items-center text-ink-soft">Loading map…</div>}
      </div>
      {mode === 'explore' && (
        <fieldset className="card p-4 border-0 m-0">
          <legend className="label">Layers</legend>
          <div className="flex flex-wrap gap-2 mt-2">
            {(Object.keys(LAYER_META) as LayerId[]).map((k) => (
              <button key={k} type="button" className="pill" aria-pressed={visible[k]} onClick={() => setVisible({ ...visible, [k]: !visible[k] })}>
                <span className="inline-block w-3 h-3 rounded-full" style={{ background: LAYER_META[k].color }} aria-hidden /> {LAYER_META[k].label}
              </button>
            ))}
          </div>
          <p className="text-sm text-ink-soft mb-0 mt-3">Tap a marker for a photo and a link to the place. All locations are approximate.</p>
        </fieldset>
      )}
      {mode === 'hijrah' && ready && map.current && <HijrahPlayer map={map.current} />}
      {mode === 'battle' && ready && map.current && <BattlePanel map={map.current} battle={battle} setBattle={setBattle} />}
      {mode === 'game' && ready && map.current && <WhereGame map={map.current} onExit={() => setMode('explore')} />}
      <OfflineMap />
      <p className="text-xs text-ink-soft">Map data © OpenStreetMap contributors (ODbL), served from this app — no third-party map servers. <Link to="/credits">Credits</Link> · <button type="button" className="underline bg-transparent border-0 p-0 cursor-pointer text-primary" onClick={() => navigate({ to: '/map', search: {} })}>Reset view</button></p>
    </div>
  )
}

function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)
}

function HijrahPlayer({ map }: { map: MLMap }) {
  const [step, setStep] = useState(0)
  const [playing, setPlaying] = useState(false)
  const line = useRef(routeLine())
  const stops = useRef(pointsPerStop())
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  useEffect(() => {
    const coords = line.current
    if (!map.getSource('hijrah-full')) {
      map.addSource('hijrah-full', { type: 'geojson', data: { type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: coords } } })
      map.addSource('hijrah-drawn', { type: 'geojson', data: { type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: coords.slice(0, 2) } } })
      map.addSource('hijrah-stops', { type: 'geojson', data: { type: 'FeatureCollection', features: HIJRAH_STOPS.map((s, i) => ({ type: 'Feature', properties: { n: i + 1, title: s.title }, geometry: { type: 'Point', coordinates: [s.lng, s.lat] } })) } })
      map.addLayer({ id: 'hijrah-full', type: 'line', source: 'hijrah-full', paint: { 'line-color': '#b84a24', 'line-width': 2, 'line-opacity': 0.35, 'line-dasharray': [2, 2] } })
      map.addLayer({ id: 'hijrah-drawn', type: 'line', source: 'hijrah-drawn', paint: { 'line-color': '#b84a24', 'line-width': 5 }, layout: { 'line-cap': 'round', 'line-join': 'round' } })
      map.addLayer({ id: 'hijrah-stops', type: 'circle', source: 'hijrah-stops', paint: { 'circle-radius': 9, 'circle-color': '#fffdf9', 'circle-stroke-color': '#b84a24', 'circle-stroke-width': 3 } })
      map.addLayer({ id: 'hijrah-stop-n', type: 'symbol', source: 'hijrah-stops', layout: { 'text-field': ['to-string', ['get', 'n']], 'text-font': ['Noto Sans Medium'], 'text-size': 11, 'text-allow-overlap': true }, paint: { 'text-color': '#7d2e12' } })
    }
    map.fitBounds([[38.7, 21.2], [40.1, 24.6]], { padding: 40, duration: reduced ? 0 : 800 })
    return () => { for (const id of ['hijrah-stop-n', 'hijrah-stops', 'hijrah-drawn', 'hijrah-full']) if (map.getLayer(id)) map.removeLayer(id); for (const id of ['hijrah-stops', 'hijrah-drawn', 'hijrah-full']) if (map.getSource(id)) map.removeSource(id) }
  }, [map, reduced])

  const drawTo = useCallback((target: number, animate: boolean) => {
    const src = map.getSource('hijrah-drawn') as maplibregl.GeoJSONSource | undefined
    const coords = line.current
    const end = stops.current[target] + 1
    const s = HIJRAH_STOPS[target]
    map.easeTo({ center: [s.lng, s.lat], zoom: target < 2 || target > 4 ? 10 : 7, duration: animate ? 1200 : 0 })
    if (!animate) { src?.setData({ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: coords.slice(0, Math.max(end, 2)) } }); return }
    const startN = target > 0 ? stops.current[target - 1] + 1 : 1
    let n = startN
    const tick = () => {
      n = Math.min(end, n + 1)
      src?.setData({ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: coords.slice(0, Math.max(n, 2)) } })
      if (n < end) requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
  }, [map])

  useEffect(() => { drawTo(step, !reduced) }, [step, drawTo, reduced])
  useEffect(() => {
    if (!playing) return
    if (step >= HIJRAH_STOPS.length - 1) { setPlaying(false); return }
    const t = setTimeout(() => setStep((s) => s + 1), 2600)
    return () => clearTimeout(t)
  }, [playing, step])

  const s = HIJRAH_STOPS[step]
  return (
    <section className="card p-5" aria-labelledby="hijrah-h">
      <div className="flex flex-wrap items-center gap-2">
        <h2 id="hijrah-h" className="h-card flex-1">The Hijrah: Makkah → Cave Thawr → the coast → Quba → Madinah</h2>
        <button type="button" className="btn btn-icon" onClick={() => setStep(Math.max(0, step - 1))} aria-label="Previous stop" disabled={step === 0}><SkipBack size={18} aria-hidden /></button>
        <button type="button" className="btn btn-primary" onClick={() => { if (step >= HIJRAH_STOPS.length - 1) setStep(0); setPlaying(!playing) }}>{playing ? <><Pause size={18} aria-hidden /> Pause</> : <><Play size={18} aria-hidden /> Play</>}</button>
        <button type="button" className="btn btn-icon" onClick={() => setStep(Math.min(HIJRAH_STOPS.length - 1, step + 1))} aria-label="Next stop" disabled={step === HIJRAH_STOPS.length - 1}><SkipForward size={18} aria-hidden /></button>
      </div>
      <ol className="flex gap-1 list-none p-0 my-3 overflow-x-auto" aria-label="Stops">
        {HIJRAH_STOPS.map((x, i) => (
          <li key={i}><button type="button" className="pill" aria-pressed={i === step} aria-label={`Stop ${i + 1}: ${x.title}`} onClick={() => { setPlaying(false); setStep(i) }}>{i + 1}</button></li>
        ))}
      </ol>
      <div aria-live="polite">
        <span className="label">{s.day}</span>
        <h3 className="h-card mt-1">{s.title}</h3>
        <p className="m-0">{s.text}</p>
        {s.approxPath && <p className="tag tag-warn mt-2">Approximate path</p>}
      </div>
      <p className="text-xs text-ink-soft mt-3 mb-0">Dates follow <em>The Sealed Nectar</em>. The dashed line is schematic: sources describe the coastal route but not its exact track. <Link to="/timeline/$id" params={{ id: 'hijrah' }}>Read the full story</Link>.</p>
    </section>
  )
}

function BattlePanel({ map, battle, setBattle }: { map: MLMap; battle: string; setBattle: (b: string) => void }) {
  const b = BATTLES.find((x) => x.id === battle)!
  useEffect(() => {
    map.addSource('battle', { type: 'geojson', data: b.features })
    map.addLayer({ id: 'battle-fill', type: 'fill', source: 'battle', filter: ['==', ['geometry-type'], 'Polygon'], paint: { 'fill-color': ['get', 'color'], 'fill-opacity': 0.35 } })
    map.addLayer({ id: 'battle-line', type: 'line', source: 'battle', filter: ['!=', ['geometry-type'], 'Point'], paint: { 'line-color': ['get', 'color'], 'line-width': ['coalesce', ['get', 'width'], 3], 'line-dasharray': [1, 0] } })
    map.addLayer({ id: 'battle-label', type: 'symbol', source: 'battle', filter: ['==', ['geometry-type'], 'Point'], layout: { 'text-field': ['get', 'label'], 'text-font': ['Noto Sans Medium'], 'text-size': 13, 'text-allow-overlap': true }, paint: { 'text-color': '#231914', 'text-halo-color': '#fffdf9', 'text-halo-width': 2 } })
    map.flyTo({ center: b.center, zoom: b.zoom })
    return () => { for (const id of ['battle-label', 'battle-line', 'battle-fill']) if (map.getLayer(id)) map.removeLayer(id); if (map.getSource('battle')) map.removeSource('battle') }
  }, [map, b])
  return (
    <section className="card p-5">
      <div className="flex flex-wrap gap-2">{BATTLES.map((x) => <button key={x.id} type="button" className="pill" aria-pressed={x.id === battle} onClick={() => setBattle(x.id)}>{x.name}</button>)}</div>
      <p className="mt-3">{b.text}</p>
      <ul className="text-sm pl-5">{b.legend.map((l) => <li key={l}>{l}</li>)}</ul>
      <p className="text-xs text-ink-soft m-0">Schematic only: shapes show roughly where groups stood, based on the book's description. No people are drawn. <Link to="/timeline/$id" params={{ id: b.eventId }}>Read about {b.name}</Link>.</p>
    </section>
  )
}

/** "Download map for offline" (spec §3.3): caches the whole PMTiles file; the SW then serves range requests from it. */
function OfflineMap() {
  const [state, setState] = useState<'unknown' | 'none' | 'downloading' | 'ready' | 'error'>('unknown')
  const [pct, setPct] = useState(0)
  const [size, setSize] = useState<number | null>(null)
  useEffect(() => {
    if (!('caches' in window)) { setState('error'); return }
    caches.open(PMTILES_CACHE).then((c) => c.match(PMTILES_URL)).then((r) => setState(r ? 'ready' : 'none')).catch(() => setState('none'))
  }, [])
  const download = async () => {
    setState('downloading'); setPct(0)
    try {
      const res = await fetch(PMTILES_URL, { cache: 'no-store' })
      if (!res.ok || !res.body) throw new Error(String(res.status))
      const total = Number(res.headers.get('content-length')) || 0
      setSize(total || null)
      const reader = res.body.getReader()
      const chunks: Uint8Array[] = []
      let got = 0
      for (;;) {
        const { done, value } = await reader.read()
        if (done) break
        chunks.push(value); got += value.length
        if (total) setPct(Math.round((got / total) * 100))
      }
      const blob = new Blob(chunks as BlobPart[], { type: 'application/octet-stream' })
      const cache = await caches.open(PMTILES_CACHE)
      await cache.put(PMTILES_URL, new Response(blob, { status: 200, headers: { 'Content-Type': 'application/octet-stream', 'Content-Length': String(blob.size) } }))
      setSize(blob.size); setState('ready')
    } catch { setState('error') }
  }
  const remove = async () => { await caches.open(PMTILES_CACHE).then((c) => c.delete(PMTILES_URL)); setState('none') }
  return (
    <section className="card p-4 flex flex-wrap items-center gap-3" aria-live="polite">
      <Download size={20} className="text-primary" aria-hidden />
      <div className="flex-1 min-w-[200px]">
        <strong>Offline map</strong>
        <p className="text-sm text-ink-soft m-0">{state === 'ready' ? `Saved on this device${size ? ` (${(size / 1048576).toFixed(0)} MB)` : ''}. The map works without internet.` : state === 'downloading' ? `Downloading… ${pct}%` : state === 'error' ? 'Download failed or not supported in this browser. Try again on Wi-Fi.' : 'Download the whole map (about 25 MB) to use it without internet.'}</p>
        {state === 'downloading' && <div className="h-2 mt-2 rounded-full bg-surface-mid overflow-hidden" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Map download"><div className="h-full bg-primary" style={{ width: `${pct}%` }} /></div>}
      </div>
      {state === 'ready' ? <button type="button" className="btn" onClick={remove}><Trash2 size={16} aria-hidden /> Remove</button> : <button type="button" className="btn btn-primary" onClick={download} disabled={state === 'downloading'}>Download map for offline</button>}
    </section>
  )
}
