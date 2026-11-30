/** The five miqats (Sahih al-Bukhari 1524) on the self-hosted map, with which route uses which. */
import * as maplibregl from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'
import { useEffect, useRef, useState } from 'react'
import { umrahTools } from '../../content/umrah'
import { ensureProtocol, mapStyle } from '../map/mapCore'

export default function MiqatMap() {
  const box = useRef<HTMLDivElement>(null)
  const [sel, setSel] = useState<string | null>(null)
  const items = umrahTools.miqats.items
  useEffect(() => {
    ensureProtocol()
    const m = new maplibregl.Map({ container: box.current!, style: mapStyle(document.documentElement.dataset.theme === 'dark'), center: [39.9, 22.6], zoom: 5.6, attributionControl: { compact: true } })
    m.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right')
    m.on('load', () => {
      const el = document.createElement('div')
      el.innerHTML = '<svg width="22" height="22" viewBox="0 0 22 22"><rect x="5" y="5" width="12" height="12" fill="#1e1a18"/><rect x="5" y="8" width="12" height="2" fill="#d4a640"/></svg>'
      el.setAttribute('aria-label', 'Makkah, Masjid al-Haram')
      new maplibregl.Marker({ element: el }).setLngLat([39.826, 21.423]).addTo(m)
      for (const it of items) {
        const b = document.createElement('button')
        b.type = 'button'; b.className = 'map-marker'; b.style.background = '#1d6356'
        b.setAttribute('aria-label', `${it.name}: ${it.for}`)
        b.onclick = () => setSel(it.id)
        new maplibregl.Marker({ element: b }).setLngLat([it.lng, it.lat]).setPopup(new maplibregl.Popup({ offset: 16 }).setHTML(`<div style="padding:10px 12px;max-width:220px"><strong>${it.name}</strong><p style="margin:4px 0 0;font-size:13px">${it.for}</p></div>`)).addTo(m)
      }
    })
    return () => m.remove()
  }, [items])
  return (
    <section className="card overflow-hidden" aria-labelledby="miqat-h">
      <div className="p-5 pb-3"><h3 id="miqat-h" className="h-card">The five miqats</h3>
        <p className="text-sm text-ink-soft m-0">Enter ihram at (or before) the miqat on your route. Flying? Make your intention when the plane passes over or level with your miqat — the crew often announce it.</p></div>
      <div className="relative" style={{ height: 'min(55dvh, 420px)' }}><div ref={box} style={{ position: 'absolute', inset: 0 }} role="region" aria-label="Map of the miqats around Makkah" /></div>
      <ul className="p-5 m-0 grid gap-2 sm:grid-cols-2 list-none">
        {items.map((it) => (
          <li key={it.id} className="p-3 rounded-lg border" style={{ borderColor: sel === it.id ? 'var(--primary)' : 'var(--outline-variant)' }}>
            <strong>{it.name}</strong><span className="block text-sm">{it.for}</span>{'note' in it && it.note && <span className="block text-xs text-ink-soft">{it.note}</span>}
          </li>
        ))}
      </ul>
      <p className="text-xs text-ink-soft px-5 pb-4 m-0">Source: <a href={umrahTools.miqats.source.url} target="_blank" rel="noopener noreferrer">{umrahTools.miqats.source.label}, {umrahTools.miqats.source.collection} {umrahTools.miqats.source.number}</a>. Locations approximate, checked against Wikipedia.</p>
    </section>
  )
}
