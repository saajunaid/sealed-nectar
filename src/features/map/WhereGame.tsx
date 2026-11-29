import type { Map as MLMap, MapMouseEvent } from 'maplibre-gl'
import * as maplibregl from 'maplibre-gl'
import { useEffect, useMemo, useRef, useState } from 'react'
import { places } from '../../content/places'

/** "Where in Arabia?" — tap where a place is; score by distance (spec §3.3, §3.8). */
const ROUNDS = 5
function km(a: [number, number], b: [number, number]) {
  const R = 6371, toR = Math.PI / 180
  const dLat = (b[1] - a[1]) * toR, dLng = (b[0] - a[0]) * toR
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a[1] * toR) * Math.cos(b[1] * toR) * Math.sin(dLng / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(h))
}
const pointsFor = (d: number) => (d < 5 ? 100 : d < 25 ? 80 : d < 75 ? 50 : d < 200 ? 20 : 0)

export function WhereGame({ map, onExit }: { map: MLMap; onExit: () => void }) {
  // Spread-out targets: one per city cluster, so the game is about regions, not streets.
  const targets = useMemo(() => {
    const pool = ['masjid-al-haram', 'masjid-an-nabawi', 'badr-battlefield', 'taif', 'jabal-thawr', 'hudaybiyah', 'jabal-uhud', 'jabal-ar-rahmah', 'masjid-quba']
      .map((id) => places.find((p) => p.id === id)).filter((p): p is NonNullable<typeof p> => !!p)
    return pool.sort(() => Math.random() - 0.5).slice(0, ROUNDS)
  }, [])
  const [n, setN] = useState(0)
  const [total, setTotal] = useState(0)
  const [last, setLast] = useState<{ d: number; pts: number } | null>(null)
  const marks = useRef<maplibregl.Marker[]>([])
  const t = targets[n]

  useEffect(() => {
    map.flyTo({ center: [39.3, 22.9], zoom: 5.6 })
    return () => marks.current.forEach((m) => m.remove())
  }, [map])

  useEffect(() => {
    if (!t || last) return
    const onClick = (e: MapMouseEvent) => {
      const guess: [number, number] = [e.lngLat.lng, e.lngLat.lat]
      const real: [number, number] = [t.coords.lng, t.coords.lat]
      const d = km(guess, real), pts = pointsFor(d)
      marks.current.push(new maplibregl.Marker({ color: '#b84a24' }).setLngLat(guess).addTo(map), new maplibregl.Marker({ color: '#1d6356' }).setLngLat(real).addTo(map))
      setLast({ d, pts }); setTotal((x) => x + pts)
    }
    map.on('click', onClick)
    return () => { map.off('click', onClick) }
  }, [map, t, last])

  const next = () => { marks.current.forEach((m) => m.remove()); marks.current = []; setLast(null); setN(n + 1); map.flyTo({ center: [39.3, 22.9], zoom: 5.6 }) }
  if (!t) return (
    <section className="card p-5 text-center" role="status">
      <h2 className="h-card">Game over — {total} / {ROUNDS * 100} points</h2>
      <div className="flex gap-2 justify-center mt-3"><button type="button" className="btn btn-primary" onClick={onExit}>Back to exploring</button></div>
    </section>
  )
  return (
    <section className="card p-5" aria-live="polite">
      <span className="label">Round {n + 1} of {ROUNDS} · {total} points</span>
      <h2 className="h-card mt-1">Tap the map where you think <strong className="text-primary">{t.name}</strong> is.</h2>
      {last ? (
        <div className="mt-2">
          <p className="m-0">You were <strong>{last.d < 1 ? 'less than 1 km' : `${Math.round(last.d)} km`}</strong> away — {last.pts} points. The green pin shows {t.name} ({t.city}).</p>
          <button type="button" className="btn btn-primary mt-3" onClick={next}>{n + 1 < ROUNDS ? 'Next place' : 'See score'}</button>
        </div>
      ) : <p className="text-sm text-ink-soft m-0 mt-1">Hint: it's in or near {t.city === 'Other' ? 'the plain of \'Arafah' : t.city}. Keyboard users: zoom with + and −, then press Enter on the map is not supported — use “Skip”.</p>}
      {!last && <button type="button" className="btn mt-3" onClick={() => { setLast({ d: NaN, pts: 0 }) }}>Skip</button>}
    </section>
  )
}
