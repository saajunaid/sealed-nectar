/**
 * Story Mode art kit (spec §3.5, DEPICTION_POLICY D1–D4): flat SVG backgrounds and props — places, animals,
 * objects, light. There are deliberately NO human figures in this file; panels can only use these pieces.
 * Fixed "paper" palette so print-outs look the same in light and dark themes. Panel viewBox: 400 × 300.
 */
import type { ReactElement } from 'react'

export const PAL = {
  ink: '#2b1d14', sand1: '#f0d9a8', sand2: '#e2c07f', sand3: '#c99a55', rock1: '#a77b55', rock2: '#7e5a3c', rock3: '#5b3f2a',
  stone: '#e9ddc6', stoneDark: '#b9a585', kaaba: '#1e1a18', gold: '#d4a640', green: '#2f7a5d', leaf: '#3f8f5a', red: '#a8411d',
  white: '#fffaf0', grey: '#8d8a85', elephant: '#8f8b86', elephantDark: '#6e6a66', bird: '#3b3b46', sky: { day: ['#bcd9e8', '#f7e6c6'], dusk: ['#e9905a', '#f8d6a2'], night: ['#0f1c36', '#2b4266'] },
}
type Time = 'day' | 'dusk' | 'night'
const W = 400, H = 300

function Sky({ time, id }: { time: Time; id: string }) {
  const [a, b] = PAL.sky[time]
  return (
    <>
      <defs><linearGradient id={`sky-${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={a} /><stop offset="1" stopColor={b} /></linearGradient></defs>
      <rect width={W} height={H} fill={`url(#sky-${id})`} />
      {time === 'night' ? (
        <>
          <path d="M330 52a22 22 0 1 0 14 39 26 26 0 0 1-14-39z" fill="#f4e7c2" />
          {[[40, 40], [90, 70], [150, 30], [210, 60], [260, 25], [300, 85], [360, 120], [120, 110]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={1.6} fill="#fdf6dc" />)}
        </>
      ) : <circle cx={time === 'dusk' ? 320 : 330} cy={time === 'dusk' ? 120 : 55} r={time === 'dusk' ? 30 : 22} fill={time === 'dusk' ? '#f6b66b' : '#f9d98a'} opacity={0.9} />}
    </>
  )
}

const BACKGROUNDS: Record<string, (time: Time) => ReactElement> = {
  sky: () => <></>,
  desert: () => (
    <>
      <path d="M0 200 Q100 170 200 195 T400 185 V300 H0Z" fill={PAL.sand2} />
      <path d="M0 235 Q120 205 240 232 T400 225 V300 H0Z" fill={PAL.sand1} />
      <path d="M0 270 Q150 250 300 268 T400 262 V300 H0Z" fill={PAL.sand3} opacity={0.5} />
    </>
  ),
  mountains: () => (
    <>
      <path d="M0 220 L60 140 L110 190 L170 110 L230 185 L290 125 L350 180 L400 150 V300 H0Z" fill={PAL.rock2} />
      <path d="M0 245 L80 185 L140 230 L210 170 L280 228 L340 190 L400 215 V300 H0Z" fill={PAL.rock1} />
      <path d="M0 270 Q200 250 400 272 V300 H0Z" fill={PAL.sand2} />
    </>
  ),
  'makkah-valley': () => (
    <>
      <path d="M0 200 L50 120 L95 175 L130 135 L160 185 L0 230Z" fill={PAL.rock2} />
      <path d="M400 200 L350 115 L305 175 L270 140 L240 190 L400 232Z" fill={PAL.rock2} />
      <path d="M0 230 Q200 205 400 232 V300 H0Z" fill={PAL.sand2} />
      {[[70, 222], [100, 214], [300, 214], [330, 222], [125, 226], [275, 226]].map(([x, y], i) => <rect key={i} x={x} y={y - 16} width={18} height={16} fill={PAL.stone} stroke={PAL.stoneDark} />)}
      <rect x={185} y={196} width={30} height={30} fill={PAL.kaaba} />
      <rect x={185} y={203} width={30} height={4} fill={PAL.gold} />
    </>
  ),
  'kaaba-close': () => (
    <>
      <rect y={225} width={W} height={75} fill={PAL.stone} />
      <path d="M0 225 H400" stroke={PAL.stoneDark} />
      <rect x={140} y={95} width={120} height={140} fill={PAL.kaaba} />
      <rect x={140} y={122} width={120} height={12} fill={PAL.gold} />
      <rect x={222} y={170} width={20} height={50} fill={PAL.gold} opacity={0.85} />
    </>
  ),
  'yemen-city': () => (
    <>
      <path d="M0 235 Q200 220 400 238 V300 H0Z" fill={PAL.sand2} />
      {[[30, 120], [80, 90], [300, 105], [350, 130]].map(([x, h], i) => (
        <g key={i}><rect x={x} y={235 - h} width={42} height={h} fill={PAL.stone} stroke={PAL.rock2} />
          {[0, 1, 2].map((r) => <rect key={r} x={x + 8} y={240 - h + 14 + r * 26} width={26} height={9} fill={PAL.white} stroke={PAL.rock2} />)}</g>
      ))}
    </>
  ),
  road: () => (
    <>
      <path d="M0 200 Q200 185 400 200 V300 H0Z" fill={PAL.sand2} />
      <path d="M170 300 L195 200 H205 L230 300Z" fill={PAL.sand3} opacity={0.7} />
    </>
  ),
}

/** Props are drawn in a local 100 × 100 box and placed by x/y (% of panel) and scale. */
const PROPS: Record<string, ReactElement> = {
  elephant: (
    <g>
      <ellipse cx="50" cy="55" rx="34" ry="24" fill={PAL.elephant} />
      <rect x="24" y="66" width="11" height="26" rx="3" fill={PAL.elephantDark} />
      <rect x="40" y="68" width="11" height="24" rx="3" fill={PAL.elephant} />
      <rect x="58" y="68" width="11" height="24" rx="3" fill={PAL.elephantDark} />
      <rect x="72" y="66" width="11" height="26" rx="3" fill={PAL.elephant} />
      <circle cx="86" cy="42" r="15" fill={PAL.elephant} />
      <path d="M96 46 Q104 70 92 84 Q90 86 88 83 Q97 68 90 52Z" fill={PAL.elephantDark} />
      <path d="M78 34 Q70 46 80 56 Q74 44 84 36Z" fill={PAL.elephantDark} />
      <circle cx="90" cy="38" r="1.8" fill={PAL.ink} />
      <path d="M94 52 Q102 54 104 50" stroke={PAL.white} strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <path d="M16 50 Q8 56 12 64" stroke={PAL.elephantDark} strokeWidth="3" fill="none" />
      <rect x="34" y="27" width="34" height="9" rx="2" fill={PAL.red} />
      <rect x="34" y="27" width="34" height="3" fill={PAL.gold} />
    </g>
  ),
  'elephant-kneel': (
    <g transform="translate(0 14)">
      <ellipse cx="50" cy="60" rx="34" ry="20" fill={PAL.elephant} />
      <ellipse cx="30" cy="78" rx="12" ry="6" fill={PAL.elephantDark} /><ellipse cx="72" cy="78" rx="12" ry="6" fill={PAL.elephantDark} />
      <circle cx="84" cy="52" r="14" fill={PAL.elephant} />
      <path d="M93 56 Q100 72 92 80 Q90 82 88 79 Q95 70 88 60Z" fill={PAL.elephantDark} />
      <path d="M76 44 Q68 56 78 64 Q72 52 82 46Z" fill={PAL.elephantDark} />
      <circle cx="88" cy="48" r="1.8" fill={PAL.ink} />
      <rect x="34" y="34" width="34" height="9" rx="2" fill={PAL.red} /><rect x="34" y="34" width="34" height="3" fill={PAL.gold} />
    </g>
  ),
  'elephant-small': (
    <g transform="translate(25 35) scale(0.5)">
      <ellipse cx="50" cy="55" rx="34" ry="24" fill={PAL.elephant} /><circle cx="86" cy="42" r="15" fill={PAL.elephant} />
      <rect x="26" y="66" width="11" height="26" fill={PAL.elephantDark} /><rect x="70" y="66" width="11" height="26" fill={PAL.elephantDark} />
      <path d="M96 46 Q104 70 92 84" stroke={PAL.elephantDark} strokeWidth="7" fill="none" />
    </g>
  ),
  birds: (
    <g fill={PAL.bird}>
      {[[10, 20], [30, 10], [50, 25], [70, 12], [90, 28], [20, 40], [45, 45], [65, 38], [85, 50], [35, 60]].map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y})`}><path d="M-7 0 Q-3 -5 0 0 Q3 -5 7 0 Q3 -2 0 1 Q-3 -2 -7 0Z" /><circle cx="0" cy="3.5" r="1.3" fill="#7a6a58" /></g>
      ))}
    </g>
  ),
  stones: <g fill="#7a6a58">{[[20, 60], [40, 75], [55, 55], [70, 80], [35, 90], [80, 62]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="2.4" />)}</g>,
  camel: (
    <g fill="#b98a55">
      <path d="M20 60 Q30 35 45 50 Q55 30 66 50 Q72 56 72 62 H20Z" />
      <path d="M70 55 Q80 45 82 30 Q86 24 92 28 Q92 33 88 34 Q86 50 76 62Z" />
      <rect x="24" y="60" width="6" height="30" /><rect x="34" y="60" width="6" height="30" /><rect x="56" y="60" width="6" height="30" /><rect x="64" y="60" width="6" height="30" />
      <circle cx="89" cy="29" r="1.2" fill={PAL.ink} />
    </g>
  ),
  camels: <g>{[0, 1, 2].map((i) => <g key={i} transform={`translate(${i * 30} ${i % 2 ? 6 : 0}) scale(0.45)`}><path d="M20 60 Q30 35 45 50 Q55 30 66 50 Q72 56 72 62 H20Z" fill="#b98a55" /><path d="M70 55 Q80 45 82 30 Q86 24 92 28 Q92 33 88 34 Q86 50 76 62Z" fill="#b98a55" /><rect x="24" y="60" width="6" height="30" fill="#b98a55" /><rect x="64" y="60" width="6" height="30" fill="#b98a55" /></g>)}</g>,
  tents: <g>{[0, 1, 2].map((i) => <g key={i} transform={`translate(${i * 32} 0)`}><path d="M2 80 L18 50 L34 80Z" fill={i % 2 ? '#d9c39c' : '#c8ab7a'} /><path d="M18 50 L18 80" stroke={PAL.rock3} /></g>)}</g>,
  banners: <g>{[10, 40, 70].map((x, i) => <g key={i}><path d={`M${x} 90 V25`} stroke={PAL.rock3} strokeWidth="2" /><path d={`M${x} 27 L${x + 20} 33 L${x} 40Z`} fill={i === 1 ? PAL.gold : PAL.red} /></g>)}</g>,
  dust: <g fill={PAL.sand3} opacity="0.55">{[[20, 70, 18], [40, 62, 22], [62, 70, 20], [82, 66, 16], [50, 78, 24]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} />)}</g>,
  lamp: <g><path d="M30 70 Q50 50 70 70 Q50 78 30 70Z" fill={PAL.gold} /><path d="M50 52 Q46 40 50 30 Q54 40 50 52Z" fill="#f7b84a" /><circle cx="50" cy="45" r="20" fill="#fbe3a0" opacity="0.25" /></g>,
  palm: <g><path d="M48 95 Q52 60 50 30" stroke="#7a5230" strokeWidth="6" fill="none" /><path d="M50 30 Q30 18 14 30 M50 30 Q70 18 86 30 M50 30 Q40 10 26 12 M50 30 Q62 10 76 12 M50 30 Q50 12 50 6" stroke={PAL.leaf} strokeWidth="5" fill="none" strokeLinecap="round" /></g>,
  kaaba: <g><rect x="25" y="30" width="50" height="55" fill={PAL.kaaba} /><rect x="25" y="40" width="50" height="6" fill={PAL.gold} /></g>,
  cloud: <g fill="#ffffff" opacity="0.9"><ellipse cx="40" cy="55" rx="24" ry="13" /><ellipse cx="62" cy="50" rx="20" ry="15" /><ellipse cx="52" cy="60" rx="28" ry="10" /></g>,
  church: <g><rect x="25" y="40" width="50" height="50" fill={PAL.stone} stroke={PAL.rock2} /><path d="M20 42 L50 18 L80 42Z" fill={PAL.red} /><rect x="44" y="64" width="12" height="26" fill={PAL.rock2} /><path d="M50 4 V18 M44 9 H56" stroke={PAL.gold} strokeWidth="3" /></g>,
  scroll: <g><rect x="22" y="30" width="56" height="40" fill="#f3e3bd" stroke={PAL.rock2} /><circle cx="22" cy="50" r="7" fill="#e0c48e" stroke={PAL.rock2} /><circle cx="78" cy="50" r="7" fill="#e0c48e" stroke={PAL.rock2} />{[40, 48, 56].map((y) => <path key={y} d={`M32 ${y} H68`} stroke={PAL.rock2} />)}</g>,
  house: <g><rect x="25" y="45" width="50" height="45" fill={PAL.stone} stroke={PAL.stoneDark} /><rect x="44" y="65" width="12" height="25" fill={PAL.rock2} /><rect x="32" y="54" width="9" height="8" fill={PAL.white} stroke={PAL.stoneDark} /></g>,
}

export interface Composition { bg: string; time?: Time; props?: { id: string; x: number; y: number; scale?: number; flip?: boolean }[]; label?: string }

export function ArtPanel({ art, id, title }: { art: Composition; id: string; title?: string }) {
  const time = art.time ?? 'day'
  const Bg = BACKGROUNDS[art.bg] ?? BACKGROUNDS.sky
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={title} className="block w-full h-auto" preserveAspectRatio="xMidYMid slice">
      <Sky time={time} id={id} />
      {Bg(time)}
      {(art.props ?? []).map((p, i) => {
        const s = (p.scale ?? 1) * 1.2
        const tx = (p.x / 100) * W - 50 * s, ty = (p.y / 100) * H - 50 * s
        return <g key={i} transform={`translate(${tx} ${ty}) scale(${p.flip ? -s : s} ${s})${p.flip ? ' translate(-100 0)' : ''}`}>{PROPS[p.id]}</g>
      })}
      {art.label && <text x={W / 2} y={44} textAnchor="middle" fontFamily="Amiri, serif" fontSize="30" fill={time === 'night' ? '#f4e7c2' : PAL.ink}>{art.label}</text>}
      {time === 'night' && <rect width={W} height={H} fill="#0a1430" opacity="0.18" />}
    </svg>
  )
}

export const ART_PROPS = Object.keys(PROPS)
export const ART_BACKGROUNDS = Object.keys(BACKGROUNDS)
