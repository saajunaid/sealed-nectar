/** Where the letters went: lines from Madinah to each ruler's seat (approximate). Uses the self-hosted basemap;
 *  outside the Hijaz extract the background is plain, so the map focuses on direction and distance. */
import * as maplibregl from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'
import { useEffect, useRef } from 'react'
import { letters } from '../../content/letters'
import { ensureProtocol, mapStyle } from '../map/mapCore'

const MADINAH: [number, number] = [39.611, 24.467]
export default function LettersMap() {
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!letters.length) return
    ensureProtocol()
    const m = new maplibregl.Map({ container: box.current!, style: mapStyle(document.documentElement.dataset.theme === 'dark'), center: [42, 24], zoom: 3, attributionControl: { compact: true } })
    m.on('load', () => {
      m.addSource('letters', { type: 'geojson', data: { type: 'FeatureCollection', features: letters.map((l) => ({ type: 'Feature', properties: { name: l.recipient }, geometry: { type: 'LineString', coordinates: [MADINAH, [l.mapTo.lng, l.mapTo.lat]] } })) } })
      m.addLayer({ id: 'letters', type: 'line', source: 'letters', paint: { 'line-color': '#a8411d', 'line-width': 2.5, 'line-dasharray': [2, 1.5] } })
      for (const l of letters) {
        const b = document.createElement('a')
        b.href = `#${l.id}`; b.className = 'map-marker'; b.style.background = '#a8411d'
        b.setAttribute('aria-label', `Letter to ${l.recipient}, ${l.capital}`)
        b.addEventListener('click', (e) => { e.preventDefault(); document.getElementById(l.id)?.scrollIntoView({ behavior: 'smooth' }) })
        new maplibregl.Marker({ element: b }).setLngLat([l.mapTo.lng, l.mapTo.lat]).setPopup(new maplibregl.Popup({ offset: 16 }).setHTML(`<div style="padding:8px 12px"><strong>${l.recipient}</strong><br><span style="font-size:12px">${l.capital}</span></div>`)).addTo(m)
      }
      const b = new maplibregl.LngLatBounds(MADINAH, MADINAH)
      letters.forEach((l) => b.extend([l.mapTo.lng, l.mapTo.lat]))
      m.fitBounds(b, { padding: 50, duration: 0 })
    })
    return () => m.remove()
  }, [])
  if (!letters.length) return null
  return <div className="card overflow-hidden relative" style={{ height: 'min(55dvh, 420px)' }}><div ref={box} style={{ position: 'absolute', inset: 0 }} role="region" aria-label="Map of the letters sent from Madinah" /></div>
}
