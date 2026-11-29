/**
 * Battle maps (spec §3.3): positions as simple shapes, NO people. Schematic, not survey-accurate: placed relative to
 * landmarks as the book describes them (Badr: The Sealed Nectar print pp. 210–224; Uhud: pp. 245–270; Trench: "The
 * Confederates" chapter). Labels say "schematic" in the UI.
 */
import type { FeatureCollection } from 'geojson'

type Battle = { id: string; name: string; eventId: string; center: [number, number]; zoom: number; text: string; legend: string[]; features: FeatureCollection }
const rect = (lng: number, lat: number, w: number, h: number): [number, number][][] => [[[lng - w, lat - h], [lng + w, lat - h], [lng + w, lat + h], [lng - w, lat + h], [lng - w, lat - h]]]
const pt = (lng: number, lat: number, label: string) => ({ type: 'Feature' as const, properties: { label }, geometry: { type: 'Point' as const, coordinates: [lng, lat] } })
const poly = (c: [number, number][][], color: string) => ({ type: 'Feature' as const, properties: { color }, geometry: { type: 'Polygon' as const, coordinates: c } })
const line = (c: [number, number][], color: string, width = 4) => ({ type: 'Feature' as const, properties: { color, width }, geometry: { type: 'LineString' as const, coordinates: c } })
const MUSLIM = '#1d6356', QURAYSH = '#8c3838', NEUTRAL = '#b5893e'

export const BATTLES: Battle[] = [
  {
    id: 'badr', name: 'Badr (2 AH)', eventId: 'badr', center: [38.79, 23.777], zoom: 13.2,
    text: 'The Muslims, about 313, camped by the wells on the side of the valley nearer Madinah; the Quraysh army of about 1,000 came from the far side. Following al-Hubab ibn al-Mundhir\'s advice, the Muslims took position at the well closest to the enemy.',
    legend: ['Green: Muslim camp (near side of the valley)', 'Red: Quraysh camp (far side)', 'Gold: the wells'],
    features: { type: 'FeatureCollection', features: [
      poly(rect(38.792, 23.784, 0.004, 0.0025), MUSLIM), pt(38.792, 23.7875, 'Muslims (schematic)'),
      poly(rect(38.786, 23.769, 0.005, 0.003), QURAYSH), pt(38.786, 23.7645, 'Quraysh (schematic)'),
      poly(rect(38.790, 23.7775, 0.0015, 0.001), NEUTRAL), pt(38.790, 23.7755, 'Wells'),
    ] },
  },
  {
    id: 'uhud', name: 'Uhud (3 AH)', eventId: 'uhud', center: [39.611, 24.502], zoom: 13.6,
    text: 'The Muslims stood with Mount Uhud behind them. Fifty archers were placed on a small hill (Jabal ar-Rumat) to protect their back. When most archers left the hill, cavalry led by Khalid ibn al-Walid (then not yet Muslim) came around it.',
    legend: ['Grey: Mount Uhud (behind the Muslims)', 'Green: Muslim lines', 'Gold: archers\' hill', 'Red: Quraysh army and the cavalry\'s path'],
    features: { type: 'FeatureCollection', features: [
      poly(rect(39.612, 24.512, 0.012, 0.003), '#6b6b6b'), pt(39.612, 24.516, 'Mount Uhud'),
      poly(rect(39.613, 24.5055, 0.004, 0.0012), MUSLIM), pt(39.613, 24.5075, 'Muslims (schematic)'),
      poly(rect(39.6114, 24.5015, 0.0012, 0.0008), NEUTRAL), pt(39.6114, 24.5, 'Archers\' hill'),
      poly(rect(39.614, 24.496, 0.006, 0.0015), QURAYSH), pt(39.614, 24.4935, 'Quraysh (schematic)'),
      line([[39.606, 24.497], [39.603, 24.501], [39.606, 24.5045], [39.609, 24.5055]], QURAYSH, 3),
    ] },
  },
  {
    id: 'trench', name: 'The Trench (5 AH)', eventId: 'trench', center: [39.6, 24.485], zoom: 13,
    text: 'On Salman al-Farsi\'s (RA) advice, the Muslims dug a trench across the open northern approach to Madinah, where lava fields did not already protect the city. The Muslims camped with Mount Sal\' behind them; the Confederates camped beyond the trench.',
    legend: ['Brown line: the trench (schematic)', 'Green: Muslim camp by Mount Sal\'', 'Red: the Confederate armies'],
    features: { type: 'FeatureCollection', features: [
      line([[39.583, 24.488], [39.593, 24.492], [39.605, 24.491], [39.617, 24.488]], '#7a4a1e', 6), pt(39.6, 24.4945, 'Trench (schematic)'),
      poly(rect(39.598, 24.479, 0.005, 0.003), MUSLIM), pt(39.598, 24.4755, 'Muslims by Mount Sal\''),
      poly(rect(39.6, 24.503, 0.014, 0.004), QURAYSH), pt(39.6, 24.508, 'Confederates (schematic)'),
    ] },
  },
]
