import type { ArtFn } from './types'

const OUT = '#2B3550'
const S = { stroke: OUT, strokeWidth: 2.5, strokeLinejoin: 'round', strokeLinecap: 'round' } as const
const L = { fill: 'none', ...S } as const
const HI = { fill: '#FFFFFF', stroke: 'none' } as const

const GOLD = '#F2D56B'
const GOLD_D = '#C9A227'
const SILVER = '#DDE3EA'
const WOOD = '#C98A4B'
const GLASS = '#CDEBFA'
const GREY = '#4A5068'

/** Closed ellipse as path data (for even-odd rings). */
function ell(cx: number, cy: number, rx: number, ry: number): string {
  return `M${cx - rx} ${cy} A${rx} ${ry} 0 1 0 ${cx + rx} ${cy} A${rx} ${ry} 0 1 0 ${cx - rx} ${cy} Z`
}

/** Heart centred on (cx, cy) with half-width s. */
function heart(cx: number, cy: number, s: number): string {
  const k = s / 10
  return (
    `M${cx} ${cy + 9 * k} C${cx - 14 * k} ${cy + 1 * k} ${cx - 11 * k} ${cy - 10 * k} ${cx - 5 * k} ${cy - 10 * k} ` +
    `C${cx - 2 * k} ${cy - 10 * k} ${cx} ${cy - 8 * k} ${cx} ${cy - 5 * k} ` +
    `C${cx} ${cy - 8 * k} ${cx + 2 * k} ${cy - 10 * k} ${cx + 5 * k} ${cy - 10 * k} ` +
    `C${cx + 11 * k} ${cy - 10 * k} ${cx + 14 * k} ${cy + 1 * k} ${cx} ${cy + 9 * k} Z`
  )
}

/** A comb: rounded spine with a row of teeth, as one closed path. */
function combPath(): string {
  const tw = 4.4
  const n = 11
  const gap = (80 - n * tw) / (n - 1)
  let d = 'M10 34 Q10 26 18 26 H82 Q90 26 90 34 V46'
  for (let i = 0; i < n; i++) {
    const xr = 90 - i * (tw + gap)
    const xl = xr - tw
    const tip = i === 0 || i === n - 1 ? 70 : 76
    d += ` L${xr.toFixed(2)} 46 V${tip} Q${(xr - tw / 2).toFixed(2)} ${tip + 3} ${xl.toFixed(2)} ${tip} V46`
  }
  return d + ' Z'
}

/** Short tick marks across a strip, used for zipper teeth. */
function ticks(x0: number, x1: number, ys: number[]): string {
  return ys.map((y) => `M${x0} ${y} H${x1}`).join(' ')
}

export const OBJECTS: Record<string, ArtFn> = {
  ball: () => (
    <g>
      <path d="M50 12 A38 38 0 0 0 50 88 C30 70 30 30 50 12 Z" fill="#FF6B6B" {...S} />
      <path d="M50 12 A38 38 0 0 1 50 88 C70 70 70 30 50 12 Z" fill="#7EC8F2" {...S} />
      <path d="M50 12 C30 30 30 70 50 88 C70 70 70 30 50 12 Z" fill="#FFD966" {...S} />
      <ellipse cx="30" cy="34" rx="4" ry="8" transform="rotate(35 30 34)" {...HI} />
    </g>
  ),
  bat: () => (
    <g>
      <g transform="rotate(-35 50 50)">
        <rect x="45" y="2" width="10" height="32" rx="4" fill="#FF6B6B" {...S} />
        <path d="M45 10 L55 14 M45 18 L55 22 M45 26 L55 30" {...L} strokeWidth={1.8} />
        <rect x="37" y="30" width="26" height="66" rx="8" fill="#F2D9A6" {...S} />
        <path d="M50 38 V88" {...L} strokeWidth={2} />
      </g>
      <circle cx="22" cy="80" r="9" fill="#E84855" {...S} />
      <path d="M16 75 Q22 80 18 87 M26 73 Q22 80 28 86" {...L} strokeWidth={1.6} />
    </g>
  ),
  cup: () => (
    <g>
      <path d="M36 28 C32 22 40 18 36 10" {...L} />
      <path d="M50 28 C46 22 54 18 50 10" {...L} />
      <ellipse cx="50" cy="84" rx="42" ry="9" fill="#FFD966" {...S} />
      <path d="M76 44 C95 42 95 70 70 72 L72 64 C86 63 86 51 76 52 Z" fill="#FF8A80" {...S} />
      <path d="M16 36 H80 C80 62 70 82 48 82 C26 82 16 62 16 36 Z" fill="#FF8A80" {...S} />
      <ellipse cx="48" cy="36" rx="32" ry="5" fill="#B9733F" {...S} />
      <path d={heart(48, 58, 8)} fill="#FFFFFF" {...S} />
    </g>
  ),
  mug: () => (
    <g>
      <path d="M68 34 H76 Q90 34 90 49 V59 Q90 75 76 75 H68 V65 H75 Q80 65 80 59 V49 Q80 44 75 44 H68 Z" fill="#3FA3DD" {...S} />
      <rect x="14" y="22" width="56" height="70" rx="8" fill="#7EC8F2" {...S} />
      <path d="M18 30 H66" {...L} />
      <path d={heart(42, 58, 12)} fill="#FF6B6B" {...S} />
      <path d="M32 16 C28 12 34 8 30 4" {...L} />
      <path d="M50 16 C46 12 52 8 48 4" {...L} />
    </g>
  ),
  jug: () => (
    <g>
      <path d="M27 34 Q7 36 9 54 Q11 72 28 74 L29 65 Q19 63 18 54 Q18 44 28 43 Z" fill="#3FA3DD" {...S} />
      <path d="M30 14 H70 L80 9 Q86 8 84 14 Q80 22 72 28 C83 44 84 72 72 87 Q68 93 60 93 H40 Q32 93 28 87 C16 72 17 44 28 28 Q30 22 30 14 Z" fill="#7EC8F2" {...S} />
      <path d="M22 50 Q32 44 42 50 Q52 56 62 50 Q70 46 79 50" {...L} />
      <path d="M21 62 Q32 56 42 62 Q52 68 62 62 Q70 58 79 62" {...L} />
      <ellipse cx="34" cy="76" rx="3" ry="6" {...HI} />
    </g>
  ),
  drum: () => (
    <g>
      <path d="M14 42 V76 A36 11 0 0 0 86 76 V42 Z" fill="#FF6B6B" {...S} />
      <polyline points="14,46 26,74 38,52 50,78 62,52 74,74 86,46" {...L} />
      <path d="M14 72 V77 A36 11 0 0 0 86 77 V72 A36 11 0 0 1 14 72 Z" fill="#FFD966" {...S} />
      <ellipse cx="50" cy="42" rx="36" ry="11" fill="#FFF8EC" {...S} />
      <polygon points="18.6,7.6 57.6,37.6 55.4,40.4 16.4,10.4" fill={WOOD} {...S} />
      <polygon points="83.6,10.4 44.6,40.4 42.4,37.6 81.4,7.6" fill={WOOD} {...S} />
      <circle cx="57" cy="39" r="4.5" fill="#FFF8EC" {...S} />
      <circle cx="43" cy="39" r="4.5" fill="#FFF8EC" {...S} />
    </g>
  ),
  fan: () => (
    <g>
      <path d="M24 93 Q24 82 36 82 H64 Q76 82 76 93 Z" fill="#3FA3DD" {...S} />
      <rect x="45" y="64" width="10" height="20" rx="2" fill={SILVER} {...S} />
      <circle cx="50" cy="40" r="33" fill="#EAF6FD" {...S} />
      <ellipse cx="50" cy="24" rx="10" ry="14" fill="#7EC8F2" {...S} />
      <ellipse cx="50" cy="24" rx="10" ry="14" transform="rotate(120 50 40)" fill="#7EC8F2" {...S} />
      <ellipse cx="50" cy="24" rx="10" ry="14" transform="rotate(240 50 40)" fill="#7EC8F2" {...S} />
      <circle cx="50" cy="40" r="6" fill="#3FA3DD" {...S} />
      <path d="M50 7 V31 M50 49 V73 M17 40 H41 M59 40 H83 M27 17 L44 34 M56 46 L73 63 M73 17 L56 34 M44 46 L27 63" {...L} strokeWidth={1.4} />
      <circle cx="50" cy="40" r="33" {...L} />
    </g>
  ),
  gift: () => (
    <g transform="translate(0 -4)">
      <rect x="16" y="46" width="68" height="48" rx="4" fill="#FF8A80" {...S} />
      <rect x="44" y="46" width="12" height="48" fill="#FFD966" {...S} />
      <rect x="11" y="33" width="78" height="15" rx="4" fill="#FF6B6B" {...S} />
      <rect x="44" y="33" width="12" height="15" fill="#FFD966" {...S} />
      <path d="M50 33 C38 17 22 21 28 31 C32 36 42 36 50 33 Z" fill="#FFD966" {...S} />
      <path d="M50 33 C62 17 78 21 72 31 C68 36 58 36 50 33 Z" fill="#FFD966" {...S} />
      <circle cx="50" cy="32" r="5" fill="#FFC83D" {...S} />
    </g>
  ),
  hat: () => (
    <g transform="translate(0 -4)">
      <ellipse cx="50" cy="72" rx="45" ry="13" fill="#FFD966" {...S} />
      <path d="M25 72 C23 42 34 26 50 26 C66 26 77 42 75 72 Z" fill="#FFD966" {...S} />
      <path d="M24.6 58 C40 63 60 63 75.4 58 L75.2 68 C60 73 40 73 24.8 68 Z" fill="#FF6B6B" {...S} />
      <circle cx="64" cy="64" r="5.5" fill="#FFFFFF" {...S} />
      <circle cx="64" cy="64" r="2" fill={OUT} />
    </g>
  ),
  key: () => (
    <g transform="rotate(-35 50 50)">
      <rect x="80" y="54" width="7" height="13" rx="1.5" fill={GOLD} {...S} />
      <rect x="68" y="54" width="7" height="9" rx="1.5" fill={GOLD} {...S} />
      <rect x="40" y="45" width="52" height="11" rx="3" fill={GOLD} {...S} />
      <path d={`${ell(26, 50, 20, 20)} ${ell(26, 50, 8, 8)}`} fillRule="evenodd" fill={GOLD} {...S} />
      <ellipse cx="18" cy="38" rx="2.5" ry="4.5" transform="rotate(45 18 38)" {...HI} />
    </g>
  ),
  kite: () => (
    <g>
      <path d="M50 78 C40 84 60 88 52 94 C46 98 60 99 64 96" {...L} />
      <polygon points="46,82 52,86 46,90" fill="#FF8A80" {...S} />
      <polygon points="58,82 52,86 58,90" fill="#FF8A80" {...S} />
      <polygon points="50,6 50,38 20,38" fill="#7EC8F2" {...S} />
      <polygon points="50,6 80,38 50,38" fill="#FFD966" {...S} />
      <polygon points="20,38 50,38 50,78" fill="#FF6B6B" {...S} />
      <polygon points="80,38 50,78 50,38" fill="#8FDCC2" {...S} />
    </g>
  ),
  net: () => (
    <g>
      <polygon points="63.2,30.0 86.2,90.0 92.8,87.6 69.8,27.6" fill={WOOD} {...S} />
      <ellipse cx="38" cy="26" rx="28" ry="10" fill="#EAF6FD" {...S} />
      <path d="M10 26 A28 10 0 0 0 66 26 C64 52 50 76 38 80 C26 76 12 52 10 26 Z" fill="#FFFFFF" {...S} />
      <path d="M24 35 C26 52 32 68 38 79 M38 36 V79 M52 35 C50 52 44 68 38 79 M14 46 Q38 56 62 46 M19 60 Q38 68 57 60" {...L} strokeWidth={1.6} />
      <path d={`${ell(38, 26, 29.5, 11.5)} ${ell(38, 26, 25.5, 7.5)}`} fillRule="evenodd" fill="#FF6B6B" {...S} />
    </g>
  ),
  pen: () => (
    <g transform="rotate(40 50 50)">
      <rect x="45" y="3" width="10" height="8" rx="2" fill={SILVER} {...S} />
      <rect x="41" y="9" width="18" height="60" rx="5" fill="#3FA3DD" {...S} />
      <rect x="57" y="14" width="5" height="26" rx="2.5" fill={SILVER} {...S} />
      <rect x="41" y="66" width="18" height="12" rx="2" fill={GREY} {...S} />
      <polygon points="42,78 58,78 50,95" fill={SILVER} {...S} />
      <polygon points="48,90 52,90 50,95" fill={OUT} {...S} />
    </g>
  ),
  pencil: () => (
    <g transform="rotate(40 50 50)">
      <rect x="39" y="2" width="22" height="14" rx="5" fill="#FF9FB2" {...S} />
      <rect x="39" y="13" width="22" height="9" fill={SILVER} {...S} />
      <rect x="39" y="22" width="22" height="52" fill="#FFD966" {...S} />
      <path d="M46.3 24 V72 M53.7 24 V72" {...L} strokeWidth={1.6} />
      <polygon points="39,74 61,74 50,95" fill="#F2D9A6" {...S} />
      <polygon points="46,87 54,87 50,95" fill={OUT} {...S} />
    </g>
  ),
  book: () => (
    <g>
      <path d="M5 28 H95 V86 H57 Q50 86 50 91 Q50 86 43 86 H5 Z" fill="#FF6B6B" {...S} />
      <path d="M50 30 C40 21 24 19 10 23 V80 C24 76 40 78 50 86 Z" fill="#FFFFFF" {...S} />
      <path d="M50 30 C60 21 76 19 90 23 V80 C76 76 60 78 50 86 Z" fill="#FFFFFF" {...S} />
      <path d="M17 34 C25 31 34 31 43 36 M17 45 C25 42 34 42 43 47 M17 56 C25 53 34 53 43 58 M17 67 C25 64 34 64 43 69" {...L} strokeWidth={1.8} />
      <path d="M83 34 C75 31 66 31 57 36 M83 45 C75 42 66 42 57 47 M83 56 C75 53 66 53 57 58 M83 67 C75 64 66 64 57 69" {...L} strokeWidth={1.8} />
    </g>
  ),
  bag: () => (
    <g>
      <path d="M37 26 C37 8 63 8 63 26 H56 C56 16 44 16 44 26 Z" fill="#FF6B6B" {...S} />
      <rect x="16" y="22" width="68" height="72" rx="16" fill="#FF8A80" {...S} />
      <path d="M16 42 Q16 22 34 22 H66 Q84 22 84 42 V46 Q66 54 50 54 Q34 54 16 46 Z" fill="#FF6B6B" {...S} />
      <rect x="44" y="48" width="12" height="10" rx="2" fill="#FFD966" {...S} />
      <rect x="28" y="64" width="44" height="24" rx="8" fill="#FFD966" {...S} />
      <path d="M32 72 H68" {...L} />
    </g>
  ),
  clock: () => (
    <g>
      <path d="M14 28 A12 12 0 0 1 38 28 Z" transform="rotate(-35 26 26)" fill="#FFD966" {...S} />
      <path d="M62 28 A12 12 0 0 1 86 28 Z" transform="rotate(35 74 26)" fill="#FFD966" {...S} />
      <polygon points="31.8,79.9 25.6,93.2 30.1,95.3 36.3,82.0" fill={GREY} {...S} />
      <polygon points="68.2,79.9 74.4,93.2 69.9,95.3 63.7,82.0" fill={GREY} {...S} />
      <circle cx="50" cy="55" r="34" fill="#FF6B6B" {...S} />
      <circle cx="50" cy="55" r="26" fill="#FFFFFF" {...S} />
      <path d="M50 33 V37 M50 73 V77 M28 55 H32 M68 55 H72" {...L} />
      <path d="M50 55 V40 M50 55 H63" {...L} strokeWidth={3} />
      <circle cx="50" cy="55" r="2.5" fill={OUT} />
    </g>
  ),
  watch: () => (
    <g>
      <rect x="36" y="3" width="28" height="94" rx="9" fill="#C7B3F5" {...S} />
      <circle cx="50" cy="83" r="1.8" fill={OUT} />
      <circle cx="50" cy="90" r="1.8" fill={OUT} />
      <rect x="72" y="45" width="8" height="10" rx="2" fill={GOLD_D} {...S} />
      <circle cx="50" cy="50" r="25" fill={GOLD} {...S} />
      <circle cx="50" cy="50" r="19" fill="#FFFFFF" {...S} />
      <path d="M50 34 V37 M50 63 V66 M34 50 H37 M63 50 H66" {...L} strokeWidth={2} />
      <path d="M50 50 V39 M50 50 H59" {...L} />
      <circle cx="50" cy="50" r="2" fill={OUT} />
    </g>
  ),
  bed: () => (
    <g>
      <rect x="7" y="24" width="17" height="68" rx="6" fill={WOOD} {...S} />
      <rect x="80" y="46" width="13" height="46" rx="5" fill={WOOD} {...S} />
      <rect x="16" y="54" width="70" height="16" rx="4" fill="#FFFFFF" {...S} />
      <rect x="20" y="42" width="24" height="14" rx="7" fill="#FFFFFF" {...S} />
      <path d="M42 50 H80 Q86 50 86 56 V72 H42 Q37 72 37 66 V56 Q37 50 42 50 Z" fill="#7EC8F2" {...S} />
      <circle cx="52" cy="60" r="2.2" fill="#FFFFFF" stroke="none" />
      <circle cx="64" cy="64" r="2.2" fill="#FFFFFF" stroke="none" />
      <circle cx="76" cy="58" r="2.2" fill="#FFFFFF" stroke="none" />
      <rect x="14" y="70" width="72" height="9" rx="2" fill={WOOD} {...S} />
    </g>
  ),
  chair: () => (
    <g>
      <rect x="22" y="6" width="9" height="52" rx="3" fill={WOOD} {...S} />
      <rect x="69" y="6" width="9" height="52" rx="3" fill={WOOD} {...S} />
      <rect x="24" y="12" width="52" height="30" rx="7" fill="#FF8A80" {...S} />
      <path d="M38 16 V38 M50 16 V38 M62 16 V38" {...L} strokeWidth={2} />
      <rect x="21" y="60" width="9" height="34" rx="3" fill={WOOD} {...S} />
      <rect x="70" y="60" width="9" height="34" rx="3" fill={WOOD} {...S} />
      <rect x="15" y="50" width="70" height="13" rx="5" fill="#E0A96A" {...S} />
    </g>
  ),
  door: () => (
    <g>
      <rect x="14" y="88" width="72" height="8" rx="3" fill={SILVER} {...S} />
      <path d="M22 89 V32 Q22 6 50 6 Q78 6 78 32 V89 Z" fill={WOOD} {...S} />
      <path d="M31 44 V32 Q31 15 50 15 Q69 15 69 32 V44 Z" fill="#E0A96A" {...S} />
      <rect x="31" y="52" width="15" height="30" rx="3" fill="#E0A96A" {...S} />
      <rect x="54" y="52" width="15" height="30" rx="3" fill="#E0A96A" {...S} />
      <circle cx="66" cy="49" r="3.5" fill={GOLD} {...S} />
    </g>
  ),
  box: () => (
    <g transform="translate(0 -3)">
      <polygon points="12,40 62,40 62,92 12,92" fill="#D9A066" {...S} />
      <polygon points="62,40 88,22 88,74 62,92" fill="#C08850" {...S} />
      <polygon points="12,40 38,22 88,22 62,40" fill="#E8B77E" {...S} />
      <polygon points="33,40 59,22 67,22 41,40" fill="#F2D9A6" {...S} />
      <rect x="33" y="40" width="8" height="16" fill="#F2D9A6" {...S} />
    </g>
  ),
  umbrella: () => (
    <g>
      <rect x="48" y="4" width="4" height="9" rx="2" fill={GREY} {...S} />
      <path d="M48 50 V82 A8 8 0 0 0 64 82 V79 H60 V82 A4 4 0 0 1 52 82 V50 Z" fill={GREY} {...S} />
      <path d="M8 54 C8 28 28 11 50 11 C72 11 92 28 92 54 Q81.5 47 71 54 Q60.5 47 50 54 Q39.5 47 29 54 Q18.5 47 8 54 Z" fill="#FF6B6B" {...S} />
      <path d="M50 11 C36 21 29 37 29 54 Q39.5 47 50 54 Q60.5 47 71 54 C71 37 64 21 50 11 Z" fill="#FFD966" {...S} />
    </g>
  ),
  vase: () => (
    <g>
      <path d="M50 44 V20 M43 44 Q40 30 30 22 M57 44 Q60 30 70 22" {...L} />
      <path d="M50 34 Q42 30 40 24 Q48 24 50 34 Z" fill="#6CC24A" {...S} />
      <circle cx="30" cy="20" r="8" fill="#C7B3F5" {...S} />
      <circle cx="70" cy="20" r="8" fill="#7EC8F2" {...S} />
      <circle cx="50" cy="14" r="9" fill="#FF8A80" {...S} />
      <circle cx="30" cy="20" r="3" fill="#FFD966" {...S} />
      <circle cx="70" cy="20" r="3" fill="#FFD966" {...S} />
      <circle cx="50" cy="14" r="3.5" fill="#FFD966" {...S} />
      <path d="M38 44 H62 V48 C62 52 57 54 57 57 C74 62 81 74 77 84 C74 92 64 95 50 95 C36 95 26 92 23 84 C19 74 26 62 43 57 C43 54 38 52 38 48 Z" fill="#3FA3DD" {...S} />
      <rect x="34" y="40" width="32" height="7" rx="3" fill="#7EC8F2" {...S} />
      <path d="M26 74 Q32 69 38 74 Q44 79 50 74 Q56 69 62 74 Q68 79 74 74" {...L} stroke="#FFFFFF" strokeWidth={3} />
    </g>
  ),
  ring: () => (
    <g>
      <path d={`${ell(50, 64, 31, 29)} ${ell(50, 64, 23, 21)}`} fillRule="evenodd" fill={GOLD} {...S} />
      <rect x="41" y="32" width="18" height="8" rx="2" fill={GOLD_D} {...S} />
      <path d="M38 12 H62 L73 25 L50 43 L27 25 Z" fill="#BFE8FF" {...S} />
      <path d="M27 25 H73 M43 12 L39 25 L50 43 L61 25 L57 12" {...L} strokeWidth={1.6} />
      <path d="M42 16 L40 21" {...L} stroke="#FFFFFF" strokeWidth={2.5} />
    </g>
  ),
  sock: () => (
    <g>
      <path d="M28 14 H62 V52 C62 56 64 58 68 60 L82 67 C95 73 91 95 75 93 L52 89 C38 87 28 77 28 63 Z" fill="#7EC8F2" {...S} />
      <rect x="28" y="32" width="34" height="7" fill="#FFD966" {...S} />
      <rect x="28" y="44" width="34" height="7" fill="#FFD966" {...S} />
      <path d="M28 64 C28 76 36 85 47 88 Q49 72 28 66 Z" fill="#FF6B6B" {...S} />
      <path d="M75 64 L82 67 C95 73 91 95 75 93 L70 92 Q80 78 75 64 Z" fill="#FF6B6B" {...S} />
      <rect x="25" y="6" width="40" height="13" rx="4" fill="#FFFFFF" {...S} />
      <path d="M33 9 V16 M41 9 V16 M49 9 V16 M57 9 V16" {...L} strokeWidth={1.6} />
    </g>
  ),
  tent: () => (
    <g>
      <path d="M50 12 V3" {...L} />
      <polygon points="50,3 61,6.5 50,10" fill="#FFD966" {...S} />
      <path d="M4 90 H96" {...L} />
      <path d="M12 86 L4 90 M88 86 L96 90" {...L} />
      <path d="M50 12 L91 84 Q92 88 88 88 H12 Q8 88 9 84 Z" fill="#FF8A80" {...S} />
      <polygon points="50,36 64,88 36,88" fill={GREY} {...S} />
      <path d="M50 36 L36 88 H26 Q42 66 50 36 Z" fill="#FFD966" {...S} />
      <path d="M50 36 L64 88 H74 Q58 66 50 36 Z" fill="#FFD966" {...S} />
    </g>
  ),
  quilt: () => (
    <g>
      <rect x="7" y="7" width="86" height="86" rx="8" fill="#FFF8EC" {...S} />
      <rect x="13" y="13" width="24.67" height="24.67" fill="#FF8A80" {...S} />
      <rect x="37.67" y="13" width="24.67" height="24.67" fill="#FFD966" {...S} />
      <rect x="62.33" y="13" width="24.67" height="24.67" fill="#7EC8F2" {...S} />
      <rect x="13" y="37.67" width="24.67" height="24.67" fill="#8FDCC2" {...S} />
      <rect x="37.67" y="37.67" width="24.67" height="24.67" fill="#C7B3F5" {...S} />
      <rect x="62.33" y="37.67" width="24.67" height="24.67" fill="#FF8A80" {...S} />
      <rect x="13" y="62.33" width="24.67" height="24.67" fill="#7EC8F2" {...S} />
      <rect x="37.67" y="62.33" width="24.67" height="24.67" fill="#FFD966" {...S} />
      <rect x="62.33" y="62.33" width="24.67" height="24.67" fill="#8FDCC2" {...S} />
      <path d={heart(50, 50, 8)} fill="#FF6B6B" {...S} />
      <rect x="17" y="17" width="66" height="66" {...L} strokeWidth={1.4} strokeDasharray="3 3" />
    </g>
  ),
  zip: () => (
    <g>
      <path d="M22 96 V46 L8 4 H32 L46 46 V96 Z" fill="#C7B3F5" {...S} />
      <path d="M78 96 V46 L92 4 H68 L54 46 V96 Z" fill="#C7B3F5" {...S} />
      <rect x="44" y="44" width="12" height="50" fill={GOLD} {...S} />
      <path d={ticks(44, 56, [52, 58, 64, 70, 76, 82, 88])} {...L} strokeWidth={1.8} />
      <polygon points="31.2,4.4 45.2,46.4 50.8,44.6 36.8,2.6" fill={GOLD} {...S} />
      <polygon points="68.8,4.4 54.8,46.4 49.2,44.6 63.2,2.6" fill={GOLD} {...S} />
      <path d="M40 34 H60 L57 54 Q50 58 43 54 Z" fill={SILVER} {...S} />
      <rect x="44.5" y="52" width="11" height="28" rx="5.5" fill={SILVER} {...S} />
      <ellipse cx="50" cy="72" rx="2" ry="4" fill={OUT} />
    </g>
  ),
  yoyo: () => (
    <g>
      <path d="M50 58 V12" {...L} />
      <circle cx="50" cy="8" r="4.5" {...L} />
      <circle cx="50" cy="60" r="35" fill="#FF6B6B" {...S} />
      <circle cx="50" cy="60" r="23" fill="#FFD966" {...S} />
      <circle cx="50" cy="60" r="7" fill="#FFFFFF" {...S} />
      <path d="M26 44 A28 28 0 0 1 40 32" {...L} stroke="#FFFFFF" strokeWidth={3.5} />
    </g>
  ),
  igloo: () => (
    <g transform="translate(0 -8)">
      <ellipse cx="50" cy="90" rx="47" ry="7" fill="#FFFFFF" {...S} />
      <path d="M6 88 A44 50 0 0 1 94 88 Z" fill="#EAF6FF" {...S} />
      <path d="M8 74 H92 M14 60 H86 M25 47 H75 M20 74 V88 M80 74 V88 M30 60 V74 M50 60 V74 M70 60 V74 M38 47 V60 M62 47 V60 M50 38 V47" {...L} strokeWidth={2} />
      <path d="M31 90 V75 C31 61 69 61 69 75 V90 Z" fill="#EAF6FF" {...S} />
      <path d="M39 90 V77 C39 68 61 68 61 77 V90 Z" fill="#3B4A6B" {...S} />
    </g>
  ),
  ink: () => (
    <g>
      <rect x="35" y="5" width="30" height="15" rx="3" fill={GREY} {...S} />
      <rect x="40" y="19" width="20" height="11" fill={SILVER} {...S} />
      <rect x="18" y="28" width="64" height="66" rx="13" fill={GLASS} {...S} />
      <path d="M21 52 H79 V80 Q79 90 69 90 H31 Q21 90 21 80 Z" fill="#3F51B5" {...S} />
      <rect x="30" y="58" width="40" height="24" rx="4" fill="#FFF8EC" {...S} />
      <path d="M50 61 C46 67 44 70 44 73 A6 6 0 0 0 56 73 C56 70 54 67 50 61 Z" fill="#3F51B5" {...S} />
      <ellipse cx="27" cy="40" rx="2.5" ry="6" {...HI} />
    </g>
  ),
  glasses: () => (
    <g>
      <polygon points="9.6,47.3 4.0,38.0 7.4,36.0 13.0,45.3" fill="#3FA3DD" {...S} />
      <polygon points="90.4,47.3 96.0,38.0 92.6,36.0 87.0,45.3" fill="#3FA3DD" {...S} />
      <circle cx="28" cy="54" r="16" fill="#E6F6FF" {...S} />
      <circle cx="72" cy="54" r="16" fill="#E6F6FF" {...S} />
      <path d={`${ell(28, 54, 21, 21)} ${ell(28, 54, 15.5, 15.5)}`} fillRule="evenodd" fill="#3FA3DD" {...S} />
      <path d={`${ell(72, 54, 21, 21)} ${ell(72, 54, 15.5, 15.5)}`} fillRule="evenodd" fill="#3FA3DD" {...S} />
      <path d="M48 49 Q50 43 52 49 V55 Q50 50 48 55 Z" fill="#3FA3DD" {...S} />
      <path d="M20 50 L26 44 M23 57 L33 47" {...L} stroke="#FFFFFF" strokeWidth={3} />
      <path d="M64 50 L70 44 M67 57 L77 47" {...L} stroke="#FFFFFF" strokeWidth={3} />
    </g>
  ),
  balloon: () => (
    <g>
      <path d="M50 84 C42 88 58 92 48 97" {...L} />
      <polygon points="45,85 55,85 50,78" fill="#E84855" {...S} />
      <path d="M50 6 C73 6 85 25 85 43 C85 64 66 79 50 80 C34 79 15 64 15 43 C15 25 27 6 50 6 Z" fill="#FF6B6B" {...S} />
      <ellipse cx="34" cy="30" rx="5" ry="10" transform="rotate(25 34 30)" {...HI} />
    </g>
  ),
  envelope: () => (
    <g>
      <rect x="7" y="22" width="86" height="58" rx="5" fill="#FFF8EC" {...S} />
      <path d="M9 78 L40 52 M91 78 L60 52" {...L} />
      <path d="M9 25 L50 57 L91 25 Z" fill="#FFC9A8" {...S} />
      <path d={heart(50, 56, 8)} fill="#FF6B6B" {...S} />
    </g>
  ),
  spoon: () => (
    <g transform="rotate(35 50 50)">
      <path d="M46 42 H54 L56 88 Q56 95 50 95 Q44 95 44 88 Z" fill={SILVER} {...S} />
      <ellipse cx="50" cy="26" rx="16" ry="22" fill={SILVER} {...S} />
      <ellipse cx="44" cy="22" rx="3.5" ry="8" {...HI} />
    </g>
  ),
  top: () => (
    <g>
      <path d="M20 84 Q12 78 10 68 M80 84 Q88 78 90 68" {...L} />
      <polygon points="45,82 55,82 50,97" fill={SILVER} {...S} />
      <rect x="44" y="12" width="12" height="20" rx="4" fill={WOOD} {...S} />
      <path d="M50 87 C40 77 14 63 14 46 C14 34 30 28 50 28 C70 28 86 34 86 46 C86 63 60 77 50 87 Z" fill="#FF6B6B" {...S} />
      <path d="M14.5 41 C30 49 70 49 85.5 41 L84 52 C70 60 30 60 16 52 Z" fill="#FFD966" {...S} />
      <path d="M26 66 C38 72 62 72 74 66" {...L} />
      <circle cx="50" cy="10" r="5" fill="#FFD966" {...S} />
    </g>
  ),
  soap: () => (
    <g>
      <g transform="rotate(-8 50 64)">
        <rect x="12" y="46" width="76" height="40" rx="18" fill="#FF9FB2" {...S} />
        <rect x="22" y="52" width="56" height="26" rx="12" fill="#FFC2D0" {...S} />
      </g>
      <circle cx="28" cy="28" r="9" fill="#E6F6FF" {...S} />
      <circle cx="48" cy="16" r="6" fill="#E6F6FF" {...S} />
      <circle cx="68" cy="26" r="12" fill="#E6F6FF" {...S} />
      <circle cx="25" cy="25" r="2.5" {...HI} />
      <circle cx="46" cy="14" r="1.8" {...HI} />
      <circle cx="64" cy="22" r="3" {...HI} />
    </g>
  ),
  toothbrush: () => (
    <g transform="rotate(-30 50 50)">
      <path d="M12 50 H62 Q68 50 72 53 H90 Q95 53 95 57 V59 Q95 63 90 63 H72 Q68 62 62 62 H12 Q6 62 6 56 Q6 50 12 50 Z" fill="#7EC8F2" {...S} />
      <rect x="14" y="53" width="30" height="6" rx="3" fill="#FFFFFF" {...S} />
      <rect x="72" y="40" width="22" height="14" rx="2" fill="#FFFFFF" {...S} />
      <path d="M77 43 V51 M83 43 V51 M89 43 V51" {...L} strokeWidth={1.6} />
      <path d="M70 40 Q71 32 77 34 Q81 28 87 32 Q94 31 96 38 Q95 41 92 41 H72 Q70 41 70 40 Z" fill="#8FDCC2" {...S} />
    </g>
  ),
  bin: () => (
    <g>
      <path d="M40 22 V16 Q40 11 45 11 H55 Q60 11 60 16 V22 H55 V17 H45 V22 Z" fill="#4CAF50" {...S} />
      <path d="M20 30 H80 L73 93 H27 Z" fill="#8FDCC2" {...S} />
      <path d="M37 40 L39 84 M50 40 V84 M63 40 L61 84" {...L} />
      <rect x="13" y="21" width="74" height="11" rx="4" fill="#4CAF50" {...S} />
    </g>
  ),
  traffic_light: () => (
    <g>
      <rect x="45" y="74" width="10" height="18" fill="#8E96A8" {...S} />
      <rect x="33" y="90" width="34" height="7" rx="3" fill="#8E96A8" {...S} />
      <rect x="28" y="3" width="44" height="73" rx="12" fill={GREY} {...S} />
      <circle cx="50" cy="20" r="9.5" fill="#FF5A5F" {...S} />
      <circle cx="50" cy="40" r="9.5" fill="#FFD966" {...S} />
      <circle cx="50" cy="60" r="9.5" fill="#5BD16B" {...S} />
      <circle cx="46.5" cy="16.5" r="2.5" {...HI} />
      <circle cx="46.5" cy="36.5" r="2.5" {...HI} />
      <circle cx="46.5" cy="56.5" r="2.5" {...HI} />
    </g>
  ),
  house: () => (
    <g>
      <rect x="64" y="16" width="11" height="24" fill={WOOD} {...S} />
      <rect x="18" y="46" width="64" height="47" fill="#FFC9A8" {...S} />
      <path d="M8 52 L50 13 L92 52 Q94 56 90 56 H10 Q6 56 8 52 Z" fill="#FF6B6B" {...S} />
      <path d="M42 93 V73 Q42 65 50 65 Q58 65 58 73 V93 Z" fill={WOOD} {...S} />
      <circle cx="54" cy="80" r="1.8" fill={OUT} />
      <rect x="24" y="64" width="12" height="12" rx="2" fill={GLASS} {...S} />
      <rect x="64" y="64" width="12" height="12" rx="2" fill={GLASS} {...S} />
      <path d="M30 64 V76 M24 70 H36 M70 64 V76 M64 70 H76" {...L} strokeWidth={2} />
    </g>
  ),
  queen: () => (
    <g>
      <path d="M24 58 C20 32 34 24 50 24 C66 24 80 32 76 58 C78 72 74 82 68 84 H32 C26 82 22 72 24 58 Z" fill="#6B3F2A" {...S} />
      <path d="M14 97 C14 82 30 74 50 74 C70 74 86 82 86 97 Z" fill="#C7B3F5" {...S} />
      <rect x="44" y="64" width="12" height="13" fill="#F5C9A0" {...S} />
      <circle cx="50" cy="51" r="19" fill="#F5C9A0" {...S} />
      <path d="M31 48 C32 36 42 32 50 32 C58 32 68 36 69 48 C62 44 56 40 50 38 C44 40 38 44 31 48 Z" fill="#6B3F2A" {...S} />
      <path d="M34 33 L31 12 L41 21 L50 8 L59 21 L69 12 L66 33 Z" fill={GOLD} {...S} />
      <circle cx="50" cy="25" r="3" fill="#FF6B6B" {...S} />
      <circle cx="43" cy="53" r="2.5" fill={OUT} />
      <circle cx="57" cy="53" r="2.5" fill={OUT} />
      <circle cx="43.9" cy="52.1" r="0.9" {...HI} />
      <circle cx="57.9" cy="52.1" r="0.9" {...HI} />
      <path d="M45 60 Q50 64 55 60" {...L} />
      <path d="M38 80 Q50 88 62 80" {...L} />
      <circle cx="50" cy="86" r="3" fill={GOLD} {...S} />
    </g>
  ),
  crown: () => (
    <g>
      <path d="M14 80 L10 30 L32 50 L50 20 L68 50 L90 30 L86 80 Z" fill={GOLD} {...S} />
      <rect x="12" y="70" width="76" height="16" rx="4" fill={GOLD_D} {...S} />
      <circle cx="10" cy="28" r="5" fill="#FF6B6B" {...S} />
      <circle cx="50" cy="18" r="5.5" fill="#FF6B6B" {...S} />
      <circle cx="90" cy="28" r="5" fill="#FF6B6B" {...S} />
      <polygon points="50,46 57,55 50,64 43,55" fill="#7EC8F2" {...S} />
      <circle cx="30" cy="78" r="4" fill="#FF6B6B" {...S} />
      <circle cx="50" cy="78" r="4.5" fill="#7EC8F2" {...S} />
      <circle cx="70" cy="78" r="4" fill="#8FDCC2" {...S} />
    </g>
  ),
  shoe: () => (
    <g transform="translate(0 -6)">
      <path d="M12 70 C12 54 16 42 22 36 Q24 33 28 34 L37 36 C43 46 53 50 65 52 C83 54 92 60 92 70 Z" fill="#FF6B6B" {...S} />
      <path d="M72 53 C85 56 92 61 92 70 H78 Q72 62 72 53 Z" fill="#FFFFFF" {...S} />
      <path d="M40 42 L48 46 M44 48 L52 50 M48 53 L56 54" {...L} />
      <path d="M8 70 H94 Q96 70 96 74 Q96 83 88 83 H14 Q8 83 8 77 Z" fill="#FFFFFF" {...S} />
      <path d="M20 76 H86" {...L} strokeWidth={1.8} />
    </g>
  ),
  shirt: () => (
    <g>
      <path d="M36 12 L14 22 L4 44 L20 52 L26 42 V91 H74 V42 L80 52 L96 44 L86 22 L64 12 Q50 24 36 12 Z" fill="#7EC8F2" {...S} />
      <path d="M36 12 Q50 26 64 12 L60 10 Q50 19 40 10 Z" fill="#FFD966" {...S} />
      <rect x="56" y="40" width="12" height="13" rx="2" fill="#FFD966" {...S} />
      <path d="M8 36 L22 44 M92 36 L78 44" {...L} strokeWidth={2} />
    </g>
  ),
  comb: () => (
    <g transform="rotate(-12 50 50)">
      <path d={combPath()} fill="#C7B3F5" {...S} />
      <path d="M20 33 H78" {...L} stroke="#FFFFFF" strokeWidth={3} />
    </g>
  ),
  towel: () => (
    <g>
      <rect x="7" y="13" width="86" height="7" rx="3.5" fill={SILVER} {...S} />
      <rect x="22" y="17" width="56" height="74" rx="3" fill="#7EC8F2" {...S} />
      <rect x="22" y="76" width="56" height="6" fill="#FFFFFF" {...S} />
      <path d="M27 91 V96 M35 91 V96 M43 91 V96 M51 91 V96 M59 91 V96 M67 91 V96 M73 91 V96" {...L} strokeWidth={2} />
      <rect x="22" y="17" width="56" height="40" rx="3" fill="#A8DAF7" {...S} />
      <rect x="22" y="44" width="56" height="6" fill="#FF8A80" {...S} />
    </g>
  ),
  lamp: () => (
    <g>
      <rect x="46" y="54" width="8" height="30" fill={WOOD} {...S} />
      <path d="M26 93 Q26 82 38 82 H62 Q74 82 74 93 Z" fill={WOOD} {...S} />
      <path d="M70 55 V68" {...L} />
      <circle cx="70" cy="70" r="2.6" fill={GOLD} {...S} />
      <path d="M32 10 H68 L85 52 Q86 56 82 56 H18 Q14 56 15 52 Z" fill="#FFD966" {...S} />
      <path d="M24 44 H76" {...L} strokeWidth={2} />
    </g>
  ),
  bell: () => (
    <g>
      <path d={`${ell(50, 11, 7, 7)} ${ell(50, 11, 3.5, 3.5)}`} fillRule="evenodd" fill={GOLD_D} {...S} />
      <circle cx="50" cy="86" r="7.5" fill={GOLD_D} {...S} />
      <path d="M50 16 C30 16 24 34 24 50 C24 62 18 70 12 76 H88 C82 70 76 62 76 50 C76 34 70 16 50 16 Z" fill={GOLD} {...S} />
      <rect x="8" y="74" width="84" height="10" rx="5" fill={GOLD_D} {...S} />
      <ellipse cx="36" cy="44" rx="3.5" ry="11" transform="rotate(12 36 44)" {...HI} />
    </g>
  ),
  fork: () => (
    <g transform="rotate(-30 50 50)">
      <path d="M36 12 Q38 7 40 12 V32 H44 V12 Q46 7 48 12 V32 H52 V12 Q54 7 56 12 V32 H60 V12 Q62 7 64 12 V42 C64 50 56 51 54 54 L56 89 Q56 96 50 96 Q44 96 44 89 L46 54 C44 51 36 50 36 42 Z" fill={SILVER} {...S} />
      <ellipse cx="50" cy="80" rx="1.6" ry="6" {...HI} />
    </g>
  ),
  mosque: () => (
    <g>
      <rect x="4" y="90" width="92" height="7" rx="3" fill="#7ED67A" {...S} />
      <path d="M50 26 V17" {...L} />
      <path d="M50 4 A6 6 0 0 0 50 16 A7.5 7.5 0 0 1 50 4 Z" fill={GOLD} {...S} />
      <path d="M30 58 C20 46 36 36 50 24 C64 36 80 46 70 58 Z" fill="#8FDCC2" {...S} />
      <rect x="24" y="56" width="52" height="35" fill="#FFF8EC" {...S} />
      <rect x="27" y="53" width="46" height="6" rx="2" fill={GOLD} {...S} />
      <path d="M42 91 V77 Q42 68 50 68 Q58 68 58 77 V91 Z" fill="#3FA3DD" {...S} />
      <path d="M29 76 V69 Q29 64 33 64 Q37 64 37 69 V76 Z" fill={GLASS} {...S} />
      <path d="M63 76 V69 Q63 64 67 64 Q71 64 71 69 V76 Z" fill={GLASS} {...S} />
      <rect x="8" y="36" width="12" height="55" fill="#FFF8EC" {...S} />
      <rect x="80" y="36" width="12" height="55" fill="#FFF8EC" {...S} />
      <rect x="6" y="48" width="16" height="5" rx="2" fill={GOLD} {...S} />
      <rect x="78" y="48" width="16" height="5" rx="2" fill={GOLD} {...S} />
      <path d="M7 37 Q8 28 14 20 Q20 28 21 37 Z" fill="#8FDCC2" {...S} />
      <path d="M79 37 Q80 28 86 20 Q92 28 93 37 Z" fill="#8FDCC2" {...S} />
    </g>
  ),
}
