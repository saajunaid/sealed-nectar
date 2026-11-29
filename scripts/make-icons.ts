/** Generates PWA icons from an SVG: an eight-point star (khatam) in an arch — geometric only, no figures. */
import sharp from 'sharp'
import { writeFileSync } from 'node:fs'
import { join } from 'node:path'

const OUT = join(import.meta.dirname, '..', 'public', 'icons')
const star = (cx: number, cy: number, r: number) => {
  const sq = (rot: number) => [0, 1, 2, 3].map((i) => { const a = (Math.PI / 2) * i + rot; return `${cx + r * Math.cos(a)},${cy + r * Math.sin(a)}` }).join(' ')
  return `<polygon points="${sq(Math.PI / 4)}"/><polygon points="${sq(0)}"/>`
}
const svg = (pad: number) => {
  const s = 512, inner = s - pad * 2
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 ${s} ${s}">
  <rect width="${s}" height="${s}" fill="#a8411d"/>
  <path d="M${pad + inner * 0.18} ${pad + inner * 0.92} V${pad + inner * 0.42} Q${s / 2} ${pad - inner * 0.02} ${pad + inner * 0.82} ${pad + inner * 0.42} V${pad + inner * 0.92} Z" fill="#faf6ef"/>
  <g fill="#c9973e">${star(s / 2, pad + inner * 0.58, inner * 0.2)}</g>
  <circle cx="${s / 2}" cy="${pad + inner * 0.58}" r="${inner * 0.07}" fill="#1d6356"/>
</svg>`
}
writeFileSync(join(OUT, 'favicon.svg'), svg(40))
await sharp(Buffer.from(svg(40))).resize(192).png().toFile(join(OUT, 'icon-192.png'))
await sharp(Buffer.from(svg(40))).resize(512).png().toFile(join(OUT, 'icon-512.png'))
await sharp(Buffer.from(svg(110))).resize(512).png().toFile(join(OUT, 'maskable-512.png'))
await sharp(Buffer.from(svg(40))).resize(180).png().toFile(join(OUT, 'apple-touch-icon.png'))
console.log('icons written')
