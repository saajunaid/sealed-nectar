/**
 * Procedural SVG scenes ported from reference/notebooklm-prototype.html. Places and buildings only — no people.
 * Used as the loading placeholder and as the fallback when a photo can't load (spec §3.4).
 */
import { memo } from 'react'

export function buildSceneSVG(sceneType: string): string {
      const sky = `<defs>
        <linearGradient id="skyGrad-${sceneType}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="var(--sky-top)"/>
          <stop offset="100%" stop-color="var(--sky-bot)"/>
        </linearGradient>
      </defs>
      <rect width="400" height="200" fill="url(#skyGrad-${sceneType})"/>
      <circle cx="330" cy="46" r="24" fill="var(--sun-glow)" opacity="0.55"/>`;

      if (sceneType === 'haram') {
        return `<svg viewBox="0 0 400 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${sky}
          <rect x="0" y="130" width="400" height="70" fill="var(--stone-light)"/>
          <path d="M0 130 L400 130 L400 105 L360 105 L360 120 L330 120 L330 105 L70 105 L70 120 L40 120 L40 105 L0 105 Z" fill="var(--stone-mid)"/>
          <!-- Twin Minarets -->
          <rect x="65" y="42" width="14" height="88" fill="var(--stone-light)" stroke="var(--stone-dark)" stroke-width="1"/>
          <polygon points="65,42 72,22 79,42" fill="var(--gold-leaf)"/>
          <rect x="321" y="42" width="14" height="88" fill="var(--stone-light)" stroke="var(--stone-dark)" stroke-width="1"/>
          <polygon points="321,42 328,22 335,42" fill="var(--gold-leaf)"/>
          <!-- Kaaba -->
          <rect x="165" y="88" width="70" height="72" rx="2" fill="var(--kaaba-black)"/>
          <rect x="165" y="102" width="70" height="8" fill="var(--gold-leaf)"/>
          <rect x="208" y="122" width="12" height="24" fill="var(--gold-leaf)" opacity="0.85"/>
          <path d="M135 162 Q200 176 265 162" fill="none" stroke="var(--stone-dark)" stroke-width="1.5" stroke-dasharray="4 4"/>
        </svg>`;
      }
      if (sceneType === 'nabawi') {
        return `<svg viewBox="0 0 400 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${sky}
          <rect x="0" y="142" width="400" height="58" fill="var(--stone-light)"/>
          <!-- Colonnade -->
          <rect x="35" y="104" width="330" height="42" fill="var(--stone-mid)"/>
          <path d="M48 146 V120 Q58 108 68 120 V146 M82 146 V120 Q92 108 102 120 V146 M116 146 V120 Q126 108 136 120 V146 M264 146 V120 Q274 108 284 120 V146 M298 146 V120 Q308 108 318 120 V146 M332 146 V120 Q342 108 352 120 V146" fill="var(--stone-dark)" opacity="0.45"/>
          <!-- Green Dome -->
          <path d="M158 108 C158 62 242 62 242 108 Z" fill="var(--dome-green)"/>
          <path d="M196 64 L200 50 L204 64 Z" fill="var(--gold-leaf)"/>
          <rect x="150" y="108" width="100" height="38" fill="var(--stone-light)" stroke="var(--stone-dark)" stroke-width="1"/>
          <!-- Minarets -->
          <rect x="85" y="34" width="12" height="74" fill="var(--stone-light)" stroke="var(--stone-dark)" stroke-width="1"/>
          <polygon points="85,34 91,16 97,34" fill="var(--gold-leaf)"/>
          <rect x="303" y="34" width="12" height="74" fill="var(--stone-light)" stroke="var(--stone-dark)" stroke-width="1"/>
          <polygon points="303,34 309,16 315,34" fill="var(--gold-leaf)"/>
        </svg>`;
      }
      if (sceneType === 'quba' || sceneType === 'qiblatayn' || sceneType === 'dome' || sceneType === 'seven') {
        const domes = sceneType === 'seven'
          ? `<path d="M90 120 C90 95 130 95 130 120 Z" fill="var(--stone-light)" stroke="var(--stone-dark)"/><path d="M175 112 C175 80 225 80 225 112 Z" fill="var(--dome-green)"/><path d="M270 120 C270 95 310 95 310 120 Z" fill="var(--stone-light)" stroke="var(--stone-dark)"/>`
          : `<path d="M155 112 C155 72 245 72 245 112 Z" fill="var(--stone-light)" stroke="var(--stone-dark)" stroke-width="1.2"/>
             <path d="M198 76 L200 62 L202 76 Z" fill="var(--gold-leaf)"/>`;
        return `<svg viewBox="0 0 400 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${sky}
          <rect x="0" y="148" width="400" height="52" fill="var(--stone-mid)"/>
          <rect x="75" y="112" width="250" height="44" fill="var(--stone-light)" stroke="var(--stone-dark)" stroke-width="1"/>
          ${domes}
          <rect x="100" y="42" width="13" height="76" fill="var(--stone-light)" stroke="var(--stone-dark)"/>
          <polygon points="100,42 106.5,24 113,42" fill="var(--gold-leaf)"/>
          <rect x="287" y="42" width="13" height="76" fill="var(--stone-light)" stroke="var(--stone-dark)"/>
          <polygon points="287,42 293.5,24 300,42" fill="var(--gold-leaf)"/>
          <path d="M180 156 V132 Q200 116 220 132 V156 Z" fill="var(--dome-dark)"/>
        </svg>`;
      }
      if (sceneType === 'arch') {
        return `<svg viewBox="0 0 400 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${sky}
          <path d="M0 140 Q120 110 220 138 T400 130 V200 H0 Z" fill="var(--stone-mid)"/>
          <rect x="85" y="96" width="230" height="56" rx="4" fill="var(--stone-light)" stroke="var(--stone-dark)"/>
          <path d="M105 152 V122 Q125 104 145 122 V152 M165 152 V122 Q185 104 205 122 V152 M225 152 V122 Q245 104 265 122 V152" fill="var(--stone-dark)" opacity="0.55"/>
          <path d="M175 96 C175 74 225 74 225 96 Z" fill="var(--gold-leaf)" opacity="0.85"/>
        </svg>`;
      }
      if (sceneType === 'zamzam' || sceneType === 'well' || sceneType === 'badrwell') {
        return `<svg viewBox="0 0 400 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${sky}
          <path d="M0 145 Q180 132 400 148 V200 H0 Z" fill="var(--stone-mid)"/>
          <!-- Stone Well Head & Oasis Palms -->
          <path d="M72 150 Q78 100 66 72" stroke="var(--stone-dark)" stroke-width="5" fill="none"/>
          <path d="M66 72 Q40 62 28 80 M66 72 Q92 60 105 78 M66 72 Q68 48 84 44" stroke="var(--dome-green)" stroke-width="3.5" fill="none" stroke-linecap="round"/>
          <ellipse cx="200" cy="140" rx="58" ry="16" fill="var(--water-tone)" stroke="var(--stone-light)" stroke-width="4"/>
          <rect x="142" y="140" width="116" height="36" fill="var(--stone-light)" stroke="var(--stone-dark)" stroke-width="1.5"/>
          <path d="M142 158 H258 M170 140 V176 M200 140 V176 M230 140 V176" stroke="var(--stone-dark)" stroke-width="1" opacity="0.6"/>
          <path d="M156 140 V92 H244 V140" fill="none" stroke="var(--gold-leaf)" stroke-width="2.5"/>
        </svg>`;
      }
      // Mountains (hira, thawr, uhud, rumat, badr, safa, arafat)
      const peakHighlight = sceneType === 'arafat'
        ? `<rect x="197" y="42" width="6" height="26" fill="var(--stone-light)" stroke="var(--stone-dark)"/>`
        : sceneType === 'hira' || sceneType === 'thawr'
        ? `<ellipse cx="212" cy="96" rx="14" ry="10" fill="var(--kaaba-black)" opacity="0.75"/>`
        : ``;
      return `<svg viewBox="0 0 400 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${sky}
        <polygon points="0,165 95,92 175,148 250,74 335,134 400,104 400,200 0,200" fill="var(--stone-mid)"/>
        <polygon points="105,172 205,54 315,172" fill="var(--stone-dark)"/>
        <polygon points="205,54 248,108 195,126 170,96" fill="var(--stone-light)" opacity="0.35"/>
        ${peakHighlight}
        <path d="M0 165 Q200 152 400 168 V200 H0 Z" fill="var(--stone-light)" opacity="0.65"/>
      </svg>`;
    }

export const SceneSVG = memo(function SceneSVG({ scene, className = '' }: { scene: string; className?: string }) {
  const svg = buildSceneSVG(scene === 'mountain' ? 'thawr' : scene === 'city' ? 'arch' : scene)
  return <div className={className} aria-hidden="true" dangerouslySetInnerHTML={{ __html: svg }} />
})
