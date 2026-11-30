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
  sea: (time) => (
    <>
      <path d="M0 175 H400 V300 H0Z" fill={time === 'night' ? '#1d3a5c' : '#3f7fa6'} />
      {[195, 220, 250, 280].map((y, i) => <path key={y} d={`M${i * 20} ${y} q20 -8 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0`} stroke="#d8ecf3" strokeWidth="2" fill="none" opacity={0.6} />)}
      <path d="M0 175 Q60 160 120 172 L130 178 H0Z" fill={PAL.sand2} />
    </>
  ),
  'cave-hira': () => (
    <>
      <path d="M0 300 V210 L90 150 L150 70 L210 20 L270 80 L330 150 L400 200 V300Z" fill={PAL.rock2} />
      <path d="M0 300 V240 L110 190 L170 130 L230 110 L300 170 L400 230 V300Z" fill={PAL.rock1} />
      <path d="M182 150 Q200 118 222 150 L224 182 H180Z" fill={PAL.rock3} />
      <path d="M188 182 Q200 140 216 182Z" fill="#1d130c" />
      <path d="M150 300 L178 196 H230 L262 300Z" fill={PAL.rock1} opacity={0.6} />
    </>
  ),
  'cave-thawr': () => (
    <>
      <path d="M0 300 V180 L120 90 L200 60 L290 100 L400 170 V300Z" fill={PAL.rock3} />
      <path d="M0 300 V220 L140 150 L240 140 L400 210 V300Z" fill={PAL.rock2} />
      <ellipse cx="205" cy="200" rx="46" ry="34" fill="#140d08" />
      <path d="M150 230 Q205 205 262 230 L270 300 H140Z" fill={PAL.rock1} />
    </>
  ),
  madinah: () => (
    <>
      <path d="M0 160 L40 120 L80 150 L130 110 L170 150 L0 175Z" fill={PAL.rock3} opacity={0.6} />
      <path d="M0 205 Q200 190 400 206 V300 H0Z" fill={PAL.sand2} />
      {[20, 70, 330, 375].map((x, i) => (
        <g key={x} transform={`translate(${x} ${150 + (i % 2) * 8})`}><path d="M0 60 Q3 30 0 0" stroke="#7a5230" strokeWidth="5" fill="none" /><path d="M0 0 Q-16 -10 -28 2 M0 0 Q16 -10 28 2 M0 0 Q-8 -18 -20 -16 M0 0 Q8 -18 20 -16" stroke={PAL.leaf} strokeWidth="5" fill="none" strokeLinecap="round" /></g>
      ))}
      {[[120, 205], [150, 210], [250, 208], [280, 203]].map(([x, y], i) => <rect key={i} x={x} y={y - 18} width={24} height={18} fill="#c9a77a" stroke={PAL.rock2} />)}
    </>
  ),
  badr: () => (
    <>
      <path d="M0 150 L60 115 L120 140 L190 105 L250 135 L320 110 L400 140 V215 H0Z" fill={PAL.rock1} />
      <path d="M0 190 Q100 170 200 188 T400 182 V300 H0Z" fill={PAL.sand1} />
      <path d="M0 240 Q140 220 280 238 T400 236 V300 H0Z" fill={PAL.sand2} />
    </>
  ),
  uhud: () => (
    <>
      <path d="M0 210 L40 140 L90 100 L150 60 L210 80 L270 55 L330 95 L380 130 L400 150 V230 H0Z" fill="#9c4a2c" />
      <path d="M0 210 L70 150 L130 130 L190 150 L240 120 L310 140 L400 175 V230 H0Z" fill="#b8613b" />
      <path d="M0 240 Q200 220 400 242 V300 H0Z" fill={PAL.sand2} />
      <path d="M250 245 Q285 210 320 245Z" fill={PAL.rock1} />
    </>
  ),
  trench: () => (
    <>
      <path d="M0 150 L60 110 L120 140 L180 100 L240 140 L320 115 L400 145 V200 H0Z" fill={PAL.rock2} opacity={0.6} />
      <path d="M0 190 Q200 175 400 192 V300 H0Z" fill={PAL.sand2} />
      <path d="M0 236 Q200 222 400 238 L400 258 Q200 244 0 258Z" fill={PAL.rock3} />
      <path d="M0 236 Q200 222 400 238" stroke={PAL.sand3} strokeWidth="3" fill="none" />
    </>
  ),
  arafat: () => (
    <>
      <path d="M0 170 L80 140 L150 160 L260 130 L340 150 L400 140 V200 H0Z" fill={PAL.rock1} opacity={0.6} />
      <path d="M150 215 Q200 120 250 215Z" fill={PAL.rock2} />
      <rect x={196} y={140} width={8} height={26} fill={PAL.white} />
      <path d="M0 210 Q200 195 400 212 V300 H0Z" fill={PAL.sand1} />
    </>
  ),
  garden: () => (
    <>
      <path d="M0 200 L60 130 L120 170 L180 120 L250 165 L320 115 L400 160 V230 H0Z" fill="#6f7f4c" />
      <path d="M0 230 Q200 212 400 232 V300 H0Z" fill="#a9b56c" />
      <path d="M0 250 H400" stroke={PAL.rock2} strokeWidth="6" />
      {[40, 120, 200, 280, 360].map((x) => <circle key={x} cx={x} cy={225} r={22} fill={PAL.leaf} />)}
    </>
  ),
  valley: () => (
    <>
      <path d="M0 0 H130 L150 300 H0Z" fill={PAL.rock2} />
      <path d="M400 0 H270 L250 300 H400Z" fill={PAL.rock2} />
      <path d="M0 40 H90 L118 300 H0Z" fill={PAL.rock3} />
      <path d="M400 60 H310 L282 300 H400Z" fill={PAL.rock3} />
      <path d="M118 300 L150 230 H250 L282 300Z" fill={PAL.sand2} />
    </>
  ),
  jerusalem: () => (
    <>
      <path d="M0 230 Q100 170 200 180 T400 220 V300 H0Z" fill="#a89a77" />
      <path d="M90 190 H310 V215 H90Z" fill={PAL.stone} stroke={PAL.stoneDark} />
      {[90, 130, 170, 210, 250, 290].map((x) => <rect key={x} x={x} y={182} width={20} height={10} fill={PAL.stone} stroke={PAL.stoneDark} />)}
      <rect x={170} y={150} width={60} height={40} fill={PAL.stone} stroke={PAL.stoneDark} />
      <path d="M184 190 V172 Q200 156 216 172 V190Z" fill={PAL.stoneDark} />
    </>
  ),
  safa: () => (
    <>
      <path d="M0 210 L80 150 L150 170 L230 120 L300 150 L400 135 V240 H0Z" fill={PAL.rock2} />
      <path d="M0 250 Q200 228 400 250 V300 H0Z" fill={PAL.sand2} />
      <path d="M0 300 V230 Q70 160 150 185 Q200 200 210 300Z" fill={PAL.rock1} />
      {[[280, 258], [320, 252], [360, 256]].map(([x, y], i) => <rect key={i} x={x} y={y - 16} width={18} height={16} fill={PAL.stone} stroke={PAL.stoneDark} />)}
    </>
  ),
  mina: () => (
    <>
      <path d="M0 200 L70 150 L140 175 L200 140 L260 172 L330 145 L400 185 V240 H0Z" fill={PAL.rock1} />
      <path d="M0 260 L0 120 L90 95 L160 190 L120 260Z" fill={PAL.rock2} />
      <path d="M400 260 L400 110 L310 100 L240 190 L280 260Z" fill={PAL.rock2} />
      <path d="M0 250 Q200 222 400 250 V300 H0Z" fill={PAL.sand2} />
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
  sheep: <g>{[[18, 70], [48, 76], [76, 68]].map(([x, y], i) => <g key={i} transform={`translate(${x} ${y})`}><ellipse cx="0" cy="0" rx="12" ry="8" fill="#f4efe4" stroke={PAL.stoneDark} /><circle cx="12" cy="-4" r="5" fill="#5a4a3c" /><rect x="-8" y="6" width="3" height="9" fill="#5a4a3c" /><rect x="5" y="6" width="3" height="9" fill="#5a4a3c" /></g>)}</g>,
  idols: <g>{[[15, 50, 34], [35, 42, 42], [55, 54, 30], [75, 46, 38], [92, 56, 28]].map(([x, y, h], i) => <rect key={i} x={x - 6} y={y} width="12" height={h} rx="3" fill={i % 2 ? '#9a8f80' : '#b3a998'} stroke={PAL.rock3} />)}</g>,
  'idols-broken': <g fill="#9a8f80" stroke={PAL.rock3}>{[[10, 84, 20, 10, -20], [32, 88, 14, 8, 30], [52, 82, 22, 10, 10], [74, 88, 16, 8, -35], [88, 84, 12, 9, 15]].map(([x, y, w, h, r], i) => <rect key={i} x={x} y={y} width={w} height={h} rx="2" transform={`rotate(${r} ${x} ${y})`} />)}</g>,
  ship: (
    <g>
      <path d="M8 66 H92 L80 82 H20Z" fill="#7a5230" />
      <path d="M50 66 V14" stroke={PAL.rock3} strokeWidth="3" />
      <path d="M52 16 Q80 36 52 62Z" fill="#f3e3bd" stroke={PAL.rock2} />
      <path d="M48 22 Q28 40 48 60Z" fill="#e9d3a0" stroke={PAL.rock2} />
    </g>
  ),
  palace: (
    <g>
      <rect x="10" y="40" width="80" height="50" fill={PAL.stone} stroke={PAL.stoneDark} />
      <path d="M6 42 H94 L50 18Z" fill="#a8411d" />
      {[22, 40, 58, 76].map((x) => <rect key={x} x={x - 4} y="50" width="8" height="40" fill={PAL.white} stroke={PAL.stoneDark} />)}
      <rect x="42" y="66" width="16" height="24" fill={PAL.rock2} />
    </g>
  ),
  'spider-web': (
    <g stroke="#f7f4ee" strokeWidth="0.9" fill="none" opacity="0.95">
      {[0, 30, 60, 90, 120, 150].map((a) => <path key={a} d="M50 50 l45 0" transform={`rotate(${a} 50 50)`} />)}
      {[0, 30, 60, 90, 120, 150].map((a) => <path key={`b${a}`} d="M50 50 l-45 0" transform={`rotate(${a} 50 50)`} />)}
      {[10, 20, 30, 40].map((r) => <polygon key={r} points={Array.from({ length: 12 }, (_, i) => `${50 + r * Math.cos((i * Math.PI) / 6)},${50 + r * Math.sin((i * Math.PI) / 6)}`).join(' ')} />)}
      <circle cx="56" cy="44" r="3" fill="#2b2b2b" stroke="none" />
    </g>
  ),
  'dove-nest': (
    <g>
      <ellipse cx="50" cy="72" rx="26" ry="10" fill="#8a6a3e" />
      <path d="M26 70 Q50 86 74 70" stroke="#5f4526" strokeWidth="3" fill="none" />
      <ellipse cx="50" cy="58" rx="16" ry="11" fill="#c9c6c0" />
      <circle cx="62" cy="50" r="7" fill="#d6d3cd" />
      <path d="M68 50 L74 52 L68 53Z" fill={PAL.gold} />
      <circle cx="64" cy="48" r="1.2" fill={PAL.ink} />
      <path d="M36 56 Q28 50 32 62Z" fill="#a9a6a0" />
    </g>
  ),
  horse: (
    <g fill="#8b5a33">
      <path d="M18 52 Q20 38 40 38 H66 Q74 38 76 46 L74 60 H22Z" />
      <path d="M68 44 L80 20 Q84 14 90 18 L94 26 Q92 30 86 30 L78 48Z" />
      <path d="M78 22 Q72 26 74 36" stroke="#3a2414" strokeWidth="4" fill="none" />
      <rect x="24" y="58" width="6" height="22" /><rect x="34" y="58" width="6" height="22" /><rect x="60" y="58" width="6" height="22" /><rect x="68" y="58" width="6" height="22" />
      <path d="M18 46 Q8 52 10 66" stroke="#3a2414" strokeWidth="4" fill="none" />
      <circle cx="88" cy="22" r="1.2" fill={PAL.ink} />
      <path d="M4 74 Q20 64 34 70 Q50 62 66 70 Q80 64 96 74 L96 96 H4Z" fill={PAL.sand2} stroke={PAL.sand3} strokeWidth="1.5" />
    </g>
  ),
  'mosque-palm': (
    <g>
      <rect x="6" y="40" width="88" height="48" fill="#d9bf8f" stroke={PAL.rock2} />
      <path d="M2 40 H98 L94 32 H6Z" fill={PAL.leaf} />
      <path d="M2 34 Q50 26 98 34" stroke="#2c6a44" strokeWidth="3" fill="none" />
      {[18, 34, 50, 66, 82].map((x) => <rect key={x} x={x - 2.5} y="40" width="5" height="48" fill="#7a5230" />)}
      <rect x="0" y="86" width="100" height="4" fill={PAL.rock2} />
    </g>
  ),
  well: (
    <g>
      <ellipse cx="50" cy="56" rx="26" ry="8" fill="#3a2a1c" />
      <path d="M24 56 V76 Q50 86 76 76 V56 Q50 66 24 56Z" fill={PAL.stone} stroke={PAL.stoneDark} />
      <path d="M30 56 V28 M70 56 V28 M26 28 H74" stroke="#7a5230" strokeWidth="4" fill="none" />
      <path d="M50 28 V48" stroke={PAL.rock3} strokeWidth="1.5" /><rect x="45" y="46" width="10" height="8" fill="#7a5230" />
    </g>
  ),
  rain: <g stroke="#8fc0dc" strokeWidth="2" strokeLinecap="round">{Array.from({ length: 22 }, (_, i) => <path key={i} d={`M${(i * 37) % 100} ${(i * 23) % 70} l-4 12`} />)}</g>,
  wind: <g stroke="#e8e2d4" strokeWidth="3" fill="none" strokeLinecap="round" opacity="0.9">{[20, 40, 60, 80].map((y, i) => <path key={y} d={`M${i * 4} ${y} Q40 ${y - 12} 70 ${y} T${100 - i * 3} ${y - 6}`} />)}</g>,
  arrows: <g stroke={PAL.rock3} strokeWidth="2">{[[10, 70], [30, 60], [50, 72], [70, 58], [86, 68]].map(([x, y], i) => <g key={i} transform={`translate(${x} ${y}) rotate(-60)`}><path d="M0 0 H24" /><path d="M24 0 l-5 -3 v6Z" fill={PAL.rock3} /><path d="M0 0 l4 -3 M0 0 l4 3" /></g>)}</g>,
  tree: (
    <g>
      <path d="M48 92 Q46 70 50 52 Q44 44 34 42 M50 60 Q58 48 70 46" stroke="#6b4a2a" strokeWidth="6" fill="none" strokeLinecap="round" />
      <ellipse cx="50" cy="36" rx="40" ry="16" fill="#6f8f45" />
      <ellipse cx="38" cy="30" rx="20" ry="10" fill="#7fa152" />
      <ellipse cx="64" cy="32" rx="22" ry="10" fill="#7fa152" />
    </g>
  ),
  fortress: (
    <g>
      <rect x="10" y="38" width="80" height="52" fill="#a78a64" stroke={PAL.rock3} />
      {[10, 26, 42, 58, 74].map((x) => <rect key={x} x={x} y="30" width="10" height="10" fill="#a78a64" stroke={PAL.rock3} />)}
      <rect x="4" y="24" width="20" height="66" fill="#977a56" stroke={PAL.rock3} /><rect x="76" y="24" width="20" height="66" fill="#977a56" stroke={PAL.rock3} />
      <path d="M42 90 V70 Q50 60 58 70 V90Z" fill={PAL.rock3} />
      {[14, 86].map((x) => <rect key={x} x={x - 2} y="40" width="4" height="10" fill={PAL.rock3} />)}
    </g>
  ),
  campfires: <g>{[[12, 60], [34, 74], [52, 58], [70, 76], [88, 62], [24, 88], [62, 90]].map(([x, y], i) => <g key={i} transform={`translate(${x} ${y})`}><circle r="7" fill="#f6b66b" opacity="0.35" /><path d="M0 -6 Q4 0 0 3 Q-4 0 0 -6Z" fill="#f39a2b" /><path d="M0 -3 Q2 0 0 2 Q-2 0 0 -3Z" fill="#fde29b" /></g>)}</g>,
  grapes: (
    <g>
      <path d="M50 14 Q46 24 50 30" stroke="#6b4a2a" strokeWidth="3" fill="none" />
      <path d="M52 20 Q70 10 80 24 Q64 26 52 20Z" fill={PAL.leaf} />
      {[[44, 34], [56, 34], [38, 44], [50, 44], [62, 44], [44, 54], [56, 54], [50, 64]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="6.5" fill="#6d3b6e" stroke="#4d2650" />)}
    </g>
  ),
  grave: <g><path d="M14 86 Q50 66 86 86Z" fill={PAL.sand3} /><rect x="22" y="70" width="6" height="16" rx="2" fill={PAL.stoneDark} /><rect x="72" y="70" width="6" height="16" rx="2" fill={PAL.stoneDark} /></g>,
  light: (
    <g>
      <defs><radialGradient id="kit-light"><stop offset="0" stopColor="#fff6d6" stopOpacity="0.95" /><stop offset="1" stopColor="#fff6d6" stopOpacity="0" /></radialGradient></defs>
      <circle cx="50" cy="50" r="48" fill="url(#kit-light)" />
      {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((a) => <path key={a} d="M50 50 L50 6" stroke="#fdf0bd" strokeWidth="2" opacity="0.7" transform={`rotate(${a} 50 50)`} />)}
    </g>
  ),
  rock: <g><path d="M12 84 Q14 56 40 50 Q66 44 84 60 Q94 72 88 86Z" fill="#8d7b66" stroke={PAL.rock3} strokeWidth="2" /><path d="M30 62 Q44 56 56 60" stroke="#a8977f" strokeWidth="3" fill="none" /></g>,
  'black-stone': (
    <g>
      <path d="M8 74 L20 50 H80 L92 74Z" fill="#ece3cf" stroke={PAL.stoneDark} />
      {[20, 80].map((x) => <path key={x} d={`M${x} 50 L${x === 20 ? 10 : 90} 40`} stroke={PAL.stoneDark} strokeWidth="2" />)}
      <ellipse cx="50" cy="56" rx="12" ry="8" fill={PAL.kaaba} />
      <ellipse cx="50" cy="56" rx="15" ry="10" fill="none" stroke="#c0c0c0" strokeWidth="2" />
    </g>
  ),
  'scroll-eaten': (
    <g>
      <rect x="22" y="30" width="56" height="40" fill="#f3e3bd" stroke={PAL.rock2} />
      <circle cx="22" cy="50" r="7" fill="#e0c48e" stroke={PAL.rock2} /><circle cx="78" cy="50" r="7" fill="#e0c48e" stroke={PAL.rock2} />
      {[[36, 40, 5], [52, 46, 6], [64, 38, 4], [44, 58, 5], [60, 60, 4], [32, 54, 3]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill={PAL.ink} opacity="0.75" />)}
    </g>
  ),
  inkpot: <g><rect x="34" y="56" width="32" height="26" rx="5" fill="#2e3a52" /><rect x="40" y="50" width="20" height="8" fill="#1d2536" /><path d="M54 52 L84 14" stroke="#c9a76a" strokeWidth="3" /><path d="M84 14 L90 6 Q80 8 78 18Z" fill="#e9dcc0" /></g>,
  monastery: (
    <g>
      <rect x="20" y="44" width="60" height="46" fill={PAL.stone} stroke={PAL.stoneDark} />
      <path d="M16 46 H84 L50 26Z" fill={PAL.stoneDark} />
      <rect x="44" y="64" width="12" height="26" fill={PAL.rock2} />
      <rect x="28" y="54" width="8" height="10" fill={PAL.white} stroke={PAL.stoneDark} /><rect x="64" y="54" width="8" height="10" fill={PAL.white} stroke={PAL.stoneDark} />
    </g>
  ),
  'garland-camels': <g>{[0, 1].map((i) => <g key={i} transform={`translate(${i * 44} ${i * 4}) scale(0.55)`}><path d="M20 60 Q30 35 45 50 Q55 30 66 50 Q72 56 72 62 H20Z" fill="#b98a55" /><path d="M70 55 Q80 45 82 30 Q86 24 92 28 Q92 33 88 34 Q86 50 76 62Z" fill="#b98a55" /><rect x="24" y="60" width="6" height="30" fill="#b98a55" /><rect x="64" y="60" width="6" height="30" fill="#b98a55" /><path d="M78 44 Q84 52 90 40" stroke={PAL.red} strokeWidth="4" fill="none" /><circle cx="84" cy="48" r="3" fill={PAL.gold} /></g>)}</g>,
  'water-flood': <g><path d="M0 60 Q12 52 25 60 T50 60 T75 60 T100 60 V100 H0Z" fill="#6c8fa6" opacity="0.85" /><path d="M0 70 Q12 62 25 70 T50 70 T75 70 T100 70" stroke="#d8ecf3" strokeWidth="2" fill="none" /></g>,
  'mats-lamp': <g><rect x="10" y="74" width="80" height="12" rx="2" fill="#c9a77a" stroke={PAL.rock2} /><path d="M14 80 H86" stroke={PAL.rock2} strokeDasharray="4 3" /><path d="M36 64 Q50 52 64 64 Q50 70 36 64Z" fill={PAL.gold} /><path d="M50 54 Q47 44 50 36 Q53 44 50 54Z" fill="#f7b84a" /><circle cx="50" cy="48" r="22" fill="#fbe3a0" opacity="0.22" /></g>,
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
