/** Shared self-hosted map setup (PMTiles protocol, style, glyphs, sprites) for every map in the app. */
import * as maplibregl from 'maplibre-gl'
import type { StyleSpecification } from 'maplibre-gl'
import { Protocol } from 'pmtiles'
import { layers, namedFlavor } from '@protomaps/basemaps'
// MapLibre 6 loads its worker relative to its own module URL, which bundling breaks: let Vite bundle the worker.
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url'

export const BASE = import.meta.env.BASE_URL
// String concatenation on purpose: new URL() would percent-encode the {fontstack}/{range} placeholders.
export const abs = (p: string) => `${window.location.origin}${BASE}${p}`
export const PMTILES_URL = abs('map/hijaz.pmtiles')
export const PMTILES_CACHE = 'map-pmtiles'

let protocolAdded = false
export function ensureProtocol() {
  if (protocolAdded) return
  maplibregl.setWorkerUrl(workerUrl)
  maplibregl.addProtocol('pmtiles', new Protocol().tile)
  protocolAdded = true
}

export function mapStyle(dark: boolean): StyleSpecification {
  return {
    version: 8,
    glyphs: abs('map/style/fonts/{fontstack}/{range}.pbf'),
    sprite: abs(`map/style/sprites/${dark ? 'dark' : 'light'}`),
    sources: {
      protomaps: { type: 'vector', url: `pmtiles://${PMTILES_URL}`, attribution: '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap contributors</a> · Protomaps' },
    },
    layers: layers('protomaps', namedFlavor(dark ? 'dark' : 'light'), { lang: 'en' }),
  }
}
