import type { ArtFn } from './types'

/* Drawings for the Life Skills tiles. Same outline style as the rest of the art library (100 x 100 boxes). */
const OUT = '#2B3550'
const S = { stroke: OUT, strokeWidth: 2.5, strokeLinejoin: 'round', strokeLinecap: 'round' } as const
const L = { fill: 'none', ...S } as const
const TYRE = '#4A5068'

export const LIFE: Record<string, ArtFn> = {
  motorbike: () => (
    <g>
      <circle cx="22" cy="66" r="15" fill={TYRE} {...S} />
      <circle cx="22" cy="66" r="7" fill="#DDE3EA" {...S} />
      <circle cx="78" cy="66" r="15" fill={TYRE} {...S} />
      <circle cx="78" cy="66" r="7" fill="#DDE3EA" {...S} />
      <path d="M22 66 L38 46 H62 L78 66" {...L} strokeWidth={4} />
      <path d="M30 44 Q34 34 46 34 H60 Q66 34 66 42 L62 50 H38 Z" fill="#3FA3DD" {...S} />
      <path d="M44 34 Q46 28 54 28 H60 Q62 34 58 34 Z" fill="#4A5068" {...S} />
      <path d="M66 42 L72 30 L80 28" {...L} strokeWidth={3} />
      <rect x="38" y="50" width="18" height="12" rx="3" fill="#DDE3EA" {...S} />
      <ellipse cx="82" cy="36" rx="4" ry="3" fill="#FFD966" {...S} />
    </g>
  ),
  necktie: () => (
    <g>
      <path d="M30 10 L50 22 L70 10 L66 24 L50 30 L34 24 Z" fill="#FFFFFF" {...S} />
      <path d="M43 22 H57 L55 32 H45 Z" fill="#E8705F" {...S} />
      <path d="M45 32 H55 L62 78 L50 92 L38 78 Z" fill="#E8705F" {...S} />
      <path d="M47 44 L60 56 M43 58 L61 74 M41 72 L52 82" stroke="#FFD966" strokeWidth={3} strokeLinecap="round" fill="none" />
    </g>
  ),
  helmet: () => (
    <g>
      <path d="M14 66 Q14 24 52 22 Q88 22 88 60 L88 66 Z" fill="#FF8A80" {...S} />
      <path d="M52 22 Q56 40 50 66 M30 32 Q34 46 32 66 M72 30 Q76 46 74 66" {...L} strokeWidth={2} />
      <path d="M10 66 H92 Q94 66 94 70 Q94 74 90 74 H12 Q8 74 8 70 Q8 66 10 66 Z" fill="#4A5068" {...S} />
      <path d="M22 74 Q24 86 34 88 M80 74 Q78 86 68 88" {...L} strokeWidth={2} />
    </g>
  ),
  car_auto: () => (
    <g>
      <path d="M8 66 V54 Q8 46 16 46 H26 L36 30 Q39 25 45 25 H64 Q70 25 74 30 L84 46 H86 Q93 46 93 54 V66 Q93 72 87 72 H14 Q8 72 8 66 Z" fill="#FFB347" {...S} />
      <path d="M38 44 L45 31 H53 V44 Z M58 44 V31 H63 Q67 31 69 34 L75 44 Z" fill="#CDEBFA" {...S} />
      <circle cx="28" cy="72" r="11" fill={TYRE} {...S} /><circle cx="28" cy="72" r="4" fill="#DDE3EA" />
      <circle cx="72" cy="72" r="11" fill={TYRE} {...S} /><circle cx="72" cy="72" r="4" fill="#DDE3EA" />
      <rect x="40" y="6" width="22" height="18" rx="5" fill="#FFFFFF" {...S} />
      <text x="51" y="20" textAnchor="middle" fontSize="14" fontWeight="900" fill={OUT}>A</text>
    </g>
  ),
  swim: () => (
    <g>
      <path d="M4 56 Q16 48 28 56 T52 56 T76 56 T100 56 V96 H4 Z" fill="#7EC8F2" {...S} />
      <circle cx="38" cy="46" r="10" fill="#F2C49B" {...S} />
      <path d="M28 44 Q30 32 40 34 Q48 36 47 44 Q40 38 28 44 Z" fill="#FF8A80" {...S} />
      <path d="M48 52 Q62 30 78 36" {...L} strokeWidth={6} stroke="#F2C49B" />
      <path d="M48 52 Q62 30 78 36" {...L} strokeWidth={2} />
      <path d="M10 74 Q22 66 34 74 T58 74 T82 74" fill="none" stroke="#FFFFFF" strokeWidth={3} strokeLinecap="round" />
    </g>
  ),
  road_cross: () => (
    <g>
      <rect x="4" y="30" width="92" height="44" fill="#6B7280" {...S} />
      {[12, 30, 48, 66, 84].map(x => <rect key={x} x={x - 6} y="34" width="10" height="36" fill="#FFFFFF" stroke="none" />)}
      <rect x="4" y="74" width="92" height="16" fill="#E5D3B3" {...S} />
      <rect x="4" y="14" width="92" height="16" fill="#E5D3B3" {...S} />
      <circle cx="70" cy="66" r="6" fill="#F2C49B" {...S} />
      <path d="M70 72 V86 M64 78 H76 M70 86 L66 94 M70 86 L74 94" {...L} />
      <circle cx="56" cy="72" r="4.5" fill="#F2C49B" {...S} />
      <path d="M56 76 V86 M52 80 H62 M56 86 L53 92 M56 86 L59 92" {...L} strokeWidth={2} />
    </g>
  ),
}
