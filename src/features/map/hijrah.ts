/**
 * The Hijrah route (spec §3.3). Dates and stops follow The Sealed Nectar, "The Migration of the Prophet"
 * (print pp. 168–176). The book says the guide 'Abdullah ibn Urayqit took little-used paths along the coastal route;
 * the exact track is NOT recorded, so the coastal line below is a schematic, approximate path only.
 */
export interface Stop { day: string; title: string; text: string; lng: number; lat: number; approxPath?: boolean }

export const HIJRAH_STOPS: Stop[] = [
  { day: 'Day 1 · 27 Safar', title: 'Leaving Makkah', text: 'He ﷺ left at night with Abu Bakr (RA), while \'Ali (RA) lay in his bed. The book dates this to 27 Safar, the 14th year of Prophethood (12/13 September 622).', lng: 39.826, lat: 21.423 },
  { day: 'Days 1–3', title: 'Cave Thawr', text: 'Instead of heading north to Madinah, they went south toward Yemen and hid in a cave on Mount Thawr for three nights while Quraysh searched.', lng: 39.85, lat: 21.377 },
  { day: 'Day 4 · Rabi\' al-Awwal', title: 'Setting off by the coast', text: 'Their guide brought the camels. They set out along little-used paths near the Red Sea coast. The exact route is not recorded — this line is approximate.', lng: 39.55, lat: 21.3, approxPath: true },
  { day: 'On the way', title: 'Along the coastal plain', text: 'They travelled through the coastal plain (Tihamah) for several days, avoiding the main road. Suraqah ibn Malik caught up with them on the way but could not reach them.', lng: 39.08, lat: 22.4, approxPath: true },
  { day: 'On the way', title: 'Turning inland', text: 'Nearer Madinah the route turned inland toward the city. Again, the precise path is not known.', lng: 39.05, lat: 23.6, approxPath: true },
  { day: 'Day 11 · Mon 8 Rabi\' al-Awwal', title: 'Arrival at Quba', text: 'The book dates the arrival at Quba to Monday 8 Rabi\' al-Awwal (23 September 622). He stayed four days and the foundation of Quba Mosque was laid.', lng: 39.617, lat: 24.439 },
  { day: 'Day 15 · Friday', title: 'The first Jumu\'ah', text: 'On Friday he rode toward Madinah and led the Friday prayer in the valley of Banu Salim ibn \'Awf, where Masjid al-Jumu\'ah stands today.', lng: 39.614, lat: 24.449 },
  { day: 'Day 15', title: 'Entering Madinah', text: 'He entered Madinah to a joyful welcome. Where his camel knelt, the Prophet\'s Mosque ﷺ was later built.', lng: 39.611, lat: 24.467 },
]

/** Densified line through the stops (simple linear interpolation; for drawing animation). */
export function routeLine(steps = 24): [number, number][] {
  const pts: [number, number][] = []
  for (let i = 0; i < HIJRAH_STOPS.length - 1; i++) {
    const a = HIJRAH_STOPS[i], b = HIJRAH_STOPS[i + 1]
    for (let k = 0; k < steps; k++) pts.push([a.lng + ((b.lng - a.lng) * k) / steps, a.lat + ((b.lat - a.lat) * k) / steps])
  }
  const last = HIJRAH_STOPS[HIJRAH_STOPS.length - 1]
  pts.push([last.lng, last.lat])
  return pts
}
export const pointsPerStop = (steps = 24) => HIJRAH_STOPS.map((_, i) => i * steps)
