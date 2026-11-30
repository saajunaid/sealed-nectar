/**
 * Comic panel shapes (Story Mode). Every shape is a CSS `clip-path: polygon()` that mixes percentages with
 * fixed lengths held in custom properties (--sl slant, --arch arch height, --z tooth depth), so the cut edges
 * stay the same size however big the panel is, and text can be kept clear of them with plain padding.
 * The same polygon is applied to the ink-coloured `.comic-frame` and to the panel inside it (3 px smaller),
 * which draws a true outline around slanted and arched shapes.
 */

const S = 'var(--sl)'
const pt = (x: string, y: string) => `${x} ${y}`
const minus = (len: string) => `calc(100% - ${len})`

/**
 * Four interlocking slots on a 2×2 page: the vertical gutters lean (opposite ways on each row) and the
 * horizontal gutter is a shallow inverted V. Opposite edges across a gutter are parallel.
 */
const SLOTS = [
  [pt('0', '0'), pt('100%', '0'), pt(minus(S), minus(S)), pt('0', '100%')],
  [pt(S, '0'), pt('100%', '0'), pt('100%', '100%'), pt('0', minus(S))],
  [pt('0', S), pt(minus(S), '0'), pt('100%', '100%'), pt('0', '100%')],
  [pt('0', '0'), pt('100%', S), pt('100%', '100%'), pt(S, '100%')],
]

export function slotShape(slot: number): string {
  return `polygon(${SLOTS[((slot % 4) + 4) % 4].join(', ')})`
}

/** Mosque-window arch: straight sides, a pointed top of height --arch. Used for Qur'an/hadith quotes and the cover. */
export function archShape(steps = 14): string {
  const left: string[] = []
  const right: string[] = []
  for (let i = 0; i <= steps; i++) {
    const u = i / steps // 0 at the side, 1 at the apex
    const v = 1 - Math.pow(u, 0.45) // vertical tangent at the side, pointed at the apex
    const y = `calc(var(--arch) * ${v.toFixed(3)})`
    left.push(pt(`${(50 * u).toFixed(2)}%`, y))
    right.unshift(pt(`${(100 - 50 * u).toFixed(2)}%`, y))
  }
  right.shift() // the apex is already in `left`
  return `polygon(${['0 100%', ...left, ...right, '100% 100%'].join(', ')})`
}

/** Postage-stamp zigzag edge on all four sides (teeth of depth --z). Used for "Did you know?" panels. */
export function zigzagShape(across = 16, down = 20): string {
  const Z = 'var(--z)'
  const pts: string[] = []
  for (let i = 0; i < across; i++) pts.push(pt(`${((100 * i) / across).toFixed(2)}%`, i % 2 ? Z : '0'))
  for (let i = 0; i < down; i++) pts.push(pt(i % 2 ? minus(Z) : '100%', `${((100 * i) / down).toFixed(2)}%`))
  for (let i = 0; i < across; i++) pts.push(pt(`${(100 - (100 * i) / across).toFixed(2)}%`, i % 2 ? minus(Z) : '100%'))
  for (let i = 0; i < down; i++) pts.push(pt(i % 2 ? Z : '0', `${(100 - (100 * i) / down).toFixed(2)}%`))
  return `polygon(${pts.join(', ')})`
}

/** A 12-point starburst for the "Did you know?" badge (percentages only; it is a label, not a panel). */
export function burstShape(points = 12, inner = 0.78): string {
  const pts: string[] = []
  for (let i = 0; i < points * 2; i++) {
    const a = (Math.PI * i) / points - Math.PI / 2
    const r = i % 2 ? inner : 1
    pts.push(pt(`${(50 + 50 * r * Math.cos(a)).toFixed(2)}%`, `${(50 + 50 * r * Math.sin(a)).toFixed(2)}%`))
  }
  return `polygon(${pts.join(', ')})`
}

/** A ribbon with notched ends, for the cover title. */
export const ribbonShape = 'polygon(0 0, 100% 0, calc(100% - 1.1rem) 50%, 100% 100%, 0 100%, 1.1rem 50%)'

export const ARCH = archShape()
export const ZIGZAG = zigzagShape()
export const BURST = burstShape()
