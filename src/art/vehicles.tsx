import type { ArtFn } from './types'

const OUT = '#2B3550'
const S = { stroke: OUT, strokeWidth: 2.5, strokeLinejoin: 'round', strokeLinecap: 'round' } as const
const L = { fill: 'none', ...S } as const
const HI = { fill: '#FFFFFF', stroke: 'none' } as const

const TYRE = '#4A5068'
const HUB = '#DDE3EA'
const GLASS = '#CDEBFA'

type Pt = [number, number]

/** A straight bar of width w from (x1,y1) to (x2,y2) as a closed polygon. */
function tube(x1: number, y1: number, x2: number, y2: number, w: number): string {
  const dx = x2 - x1
  const dy = y2 - y1
  const len = Math.hypot(dx, dy)
  const nx = (-dy / len) * (w / 2)
  const ny = (dx / len) * (w / 2)
  const f = (n: number) => n.toFixed(2)
  return `${f(x1 + nx)},${f(y1 + ny)} ${f(x2 + nx)},${f(y2 + ny)} ${f(x2 - nx)},${f(y2 - ny)} ${f(x1 - nx)},${f(y1 - ny)}`
}

/** A hollow triangle frame (outer triangle with an inset hole), for an even-odd path. */
function hollowTri(a: Pt, b: Pt, c: Pt, w: number): string {
  const la = Math.hypot(b[0] - c[0], b[1] - c[1])
  const lb = Math.hypot(c[0] - a[0], c[1] - a[1])
  const lc = Math.hypot(a[0] - b[0], a[1] - b[1])
  const p = la + lb + lc
  const ix = (a[0] * la + b[0] * lb + c[0] * lc) / p
  const iy = (a[1] * la + b[1] * lb + c[1] * lc) / p
  const area = Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])) / 2
  const r = (2 * area) / p
  const k = (r - w) / r
  const f = (n: number) => n.toFixed(2)
  const inner = [a, b, c].map(([x, y]) => [ix + (x - ix) * k, iy + (y - iy) * k])
  return (
    `M${f(a[0])} ${f(a[1])} L${f(b[0])} ${f(b[1])} L${f(c[0])} ${f(c[1])} Z ` +
    `M${f(inner[0][0])} ${f(inner[0][1])} L${f(inner[1][0])} ${f(inner[1][1])} L${f(inner[2][0])} ${f(inner[2][1])} Z`
  )
}

function wheel(cx: number, cy: number, r: number, hub = HUB) {
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill={TYRE} {...S} />
      <circle cx={cx} cy={cy} r={r * 0.42} fill={hub} {...S} />
    </g>
  )
}


export const VEHICLES: Record<string, ArtFn> = {
  car: () => (
    <g>
      <path d="M8 66 V54 Q8 46 16 46 H26 L36 30 Q39 25 45 25 H64 Q70 25 74 30 L84 46 H86 Q93 46 93 54 V66 Q93 72 87 72 H14 Q8 72 8 66 Z" fill="#FF6B6B" {...S} />
      <path d="M38 44 L45 31 H53 V44 Z" fill={GLASS} {...S} />
      <path d="M58 44 V31 H63 Q67 31 69 34 L75 44 Z" fill={GLASS} {...S} />
      <path d="M56 48 V64" {...L} />
      <path d="M60 52 h4" {...L} />
      <ellipse cx="90" cy="54" rx="2.5" ry="3.5" fill="#FFD966" {...S} />
      <rect x="6.5" y="50" width="4" height="7" rx="1.5" fill="#FFD966" {...S} />
      {wheel(28, 72, 11)}
      {wheel(72, 72, 11)}
    </g>
  ),
  bus: () => (
    <g>
      <rect x="6" y="18" width="88" height="58" rx="9" fill="#FFD966" {...S} />
      <rect x="6" y="56" width="88" height="7" fill="#FF8A80" {...S} />
      <rect x="12" y="26" width="14" height="18" rx="3" fill={GLASS} {...S} />
      <rect x="30" y="26" width="14" height="18" rx="3" fill={GLASS} {...S} />
      <rect x="48" y="26" width="14" height="18" rx="3" fill={GLASS} {...S} />
      <rect x="66" y="26" width="12" height="44" rx="2" fill={GLASS} {...S} />
      <path d="M72 28 V68" {...L} />
      <path d="M82 26 H86 Q90 26 90 30 V48 H82 Z" fill={GLASS} {...S} />
      <circle cx="89" cy="66" r="3" fill="#FFFFFF" {...S} />
      <rect x="10" y="14" width="40" height="6" rx="3" fill="#FF8A80" {...S} />
      {wheel(24, 78, 10)}
      {wheel(82, 78, 10)}
    </g>
  ),
  train: () => (
    <g>
      <circle cx="30" cy="10" r="6" fill="#FFFFFF" {...S} />
      <circle cx="41" cy="6" r="4.5" fill="#FFFFFF" {...S} />
      <circle cx="44" cy="42" r="6" fill="#FFD966" {...S} />
      <path d="M18 44 V27 H14 V19 H34 V27 H30 V44 Z" fill="#FF8A80" {...S} />
      <rect x="12" y="42" width="48" height="30" rx="6" fill="#3FA3DD" {...S} />
      <path d="M24 42 V72 M40 42 V72" {...L} />
      <rect x="56" y="26" width="34" height="46" rx="3" fill="#FF6B6B" {...S} />
      <rect x="52" y="18" width="42" height="10" rx="4" fill={TYRE} {...S} />
      <rect x="63" y="34" width="20" height="16" rx="3" fill={GLASS} {...S} />
      <rect x="6" y="70" width="88" height="8" rx="3" fill={TYRE} {...S} />
      <polygon points="8,72 2,86 16,86 16,74" fill="#FFD966" {...S} />
      {wheel(28, 82, 9, '#FF8A80')}
      {wheel(48, 82, 9, '#FF8A80')}
      {wheel(76, 80, 12, '#FF8A80')}
    </g>
  ),
  plane: () => (
    <g>
      <path d="M50 42 L41 24 Q40 21 44 21 H49 L66 42 Z" fill="#E86A5F" {...S} />
      <path d="M15 46 L9 21 Q8 16 13 16 H18 Q21 16 23 19 L37 44 Z" fill="#FF8A80" {...S} />
      <path d="M12 50 Q12 40 25 40 H72 Q89 40 95 51 Q90 61 76 61 H25 Q12 61 12 50 Z" fill="#FFFFFF" {...S} />
      <path d="M79 44 Q87 45 91 50 H80 Q78 47 79 44 Z" fill="#7EC8F2" {...S} />
      <circle cx="36" cy="48" r="3" fill="#7EC8F2" {...S} />
      <circle cx="47" cy="48" r="3" fill="#7EC8F2" {...S} />
      <circle cx="58" cy="48" r="3" fill="#7EC8F2" {...S} />
      <circle cx="69" cy="48" r="3" fill="#7EC8F2" {...S} />
      <path d="M42 55 L30 79 Q28 84 34 84 H41 Q44 84 46 81 L64 55 Z" fill="#FF8A80" {...S} />
      <path d="M14 52 L4 58 Q3 61 7 61 H22 Z" fill="#FF8A80" {...S} />
    </g>
  ),
  boat: () => (
    <g>
      <rect x="48" y="6" width="4" height="58" rx="1.5" fill="#8B5A3C" {...S} />
      <path d="M52 6 L61 9 L52 12 Z" fill="#FF8A80" {...S} />
      <path d="M55 16 Q74 32 83 57 H55 Z" fill="#FFFFFF" {...S} />
      <path d="M45 22 Q33 38 22 57 H45 Z" fill="#FFD966" {...S} />
      <path d="M8 62 H92 L81 83 Q79 87 73 87 H27 Q21 87 19 83 Z" fill="#FF6B6B" {...S} />
      <circle cx="36" cy="71" r="3" fill={GLASS} {...S} />
      <circle cx="50" cy="71" r="3" fill={GLASS} {...S} />
      <circle cx="64" cy="71" r="3" fill={GLASS} {...S} />
      <path d="M4 84 Q13 78 22 84 Q31 90 40 84 Q49 78 58 84 Q67 90 76 84 Q85 78 96 84 V93 Q96 96 93 96 H7 Q4 96 4 93 Z" fill="#7EC8F2" {...S} />
    </g>
  ),
  ship: () => (
    <g>
      <rect x="37" y="10" width="11" height="20" fill="#FF6B6B" {...S} />
      <rect x="54" y="10" width="11" height="20" fill="#FF6B6B" {...S} />
      <rect x="37" y="10" width="11" height="5" fill={TYRE} {...S} />
      <rect x="54" y="10" width="11" height="5" fill={TYRE} {...S} />
      <rect x="28" y="27" width="46" height="14" rx="3" fill="#FFFFFF" {...S} />
      <rect x="18" y="39" width="66" height="18" rx="3" fill="#FFFFFF" {...S} />
      <circle cx="28" cy="48" r="3" fill={GLASS} {...S} />
      <circle cx="40" cy="48" r="3" fill={GLASS} {...S} />
      <circle cx="52" cy="48" r="3" fill={GLASS} {...S} />
      <circle cx="64" cy="48" r="3" fill={GLASS} {...S} />
      <circle cx="76" cy="48" r="3" fill={GLASS} {...S} />
      <path d="M4 56 H96 L86 80 Q84 84 78 84 H22 Q16 84 14 80 Z" fill="#3FA3DD" {...S} />
      <path d="M6.5 62 H93.5 L91.5 67 H8.5 Z" fill="#FFFFFF" {...S} />
      <path d="M4 82 Q13 76 22 82 Q31 88 40 82 Q49 76 58 82 Q67 88 76 82 Q85 76 96 82 V93 Q96 96 93 96 H7 Q4 96 4 93 Z" fill="#7EC8F2" {...S} />
    </g>
  ),
  bicycle: () => (
    <g>
      <circle cx="24" cy="62" r="19" fill={TYRE} {...S} />
      <circle cx="24" cy="62" r="14" fill="#EAF6FD" {...S} />
      <circle cx="76" cy="62" r="19" fill={TYRE} {...S} />
      <circle cx="76" cy="62" r="14" fill="#EAF6FD" {...S} />
      <path d="M24 48 V76 M10 62 H38 M76 48 V76 M62 62 H90" {...L} strokeWidth={1.5} />
      <polygon points={tube(39, 36, 37, 26, 5)} fill="#8B5A3C" {...S} />
      <polygon points={tube(68, 36, 76, 62, 5)} fill="#FF6B6B" {...S} />
      <polygon points={tube(68, 38, 64, 24, 5)} fill="#FF6B6B" {...S} />
      <path d={hollowTri([24, 62], [39, 36], [46, 62], 5)} fillRule="evenodd" fill="#FF6B6B" {...S} />
      <path d={hollowTri([39, 36], [68, 36], [46, 62], 5)} fillRule="evenodd" fill="#FF6B6B" {...S} />
      <path d="M28 26 Q36 21 45 25 Q44 29 36 29 Q30 29 28 26 Z" fill={TYRE} {...S} />
      <rect x="58" y="20" width="14" height="6" rx="3" fill={TYRE} {...S} />
      <circle cx="24" cy="62" r="3" fill={HUB} {...S} />
      <circle cx="76" cy="62" r="3" fill={HUB} {...S} />
      <circle cx="46" cy="62" r="5.5" fill="#FFD966" {...S} />
    </g>
  ),
  truck: () => (
    <g>
      <rect x="4" y="22" width="58" height="48" rx="4" fill="#7EC8F2" {...S} />
      <path d="M14 30 V62 M26 30 V62 M38 30 V62 M50 30 V62" {...L} strokeWidth={2} />
      <path d="M64 70 V38 Q64 33 69 33 H80 Q84 33 86 37 L95 54 V67 Q95 71 91 71 Z" fill="#FFD966" {...S} />
      <path d="M69 40 H80 L87 54 H69 Z" fill={GLASS} {...S} />
      <rect x="2" y="68" width="94" height="8" rx="3" fill={TYRE} {...S} />
      <rect x="92" y="58" width="5" height="5" rx="1.5" fill="#FFFFFF" {...S} />
      {wheel(20, 78, 10)}
      {wheel(42, 78, 10)}
      {wheel(80, 78, 10)}
    </g>
  ),
  rickshaw: () => (
    <g>
      {wheel(47, 75, 9)}
      {wheel(82, 76, 8.5)}
      <path d="M12 64 V36 H76 L84 48 Q92 52 92 62 V66 Q92 72 86 72 H20 Q12 72 12 64 Z" fill="#FFD966" {...S} />
      <path d="M12 62 H92 V66 Q92 72 86 72 H20 Q12 72 12 64 Z" fill="#4CAF50" {...S} />
      <path d="M18 42 H54 V61 H18 Z" fill={TYRE} {...S} />
      <rect x="21" y="51" width="30" height="10" rx="3" fill="#FF8A80" {...S} />
      <path d="M60 40 H76 L83 51 H60 Z" fill={GLASS} {...S} />
      <path d="M10 50 C6 30 14 15 34 15 H62 Q73 15 77 24 L82 35 Q83 39 78 39 H17 Q13 39 13 50 Z" fill={TYRE} {...S} />
      <rect x="22" y="22" width="46" height="5" rx="2.5" fill="#FFD966" {...S} />
      <rect x="9" y="56" width="4" height="7" rx="1.5" fill="#FF6B6B" {...S} />
      <circle cx="88.5" cy="55" r="3.5" fill="#FFFFFF" {...S} />
      {wheel(25, 75, 11)}
    </g>
  ),
  helicopter: () => (
    <g>
      <rect x="46" y="20" width="8" height="14" fill={TYRE} {...S} />
      <rect x="8" y="15" width="84" height="7" rx="3.5" fill={TYRE} {...S} />
      <path d="M34 46 L10 47 Q6 48 6 51 Q6 54 10 55 L34 62 Z" fill="#FF8A80" {...S} />
      <rect x="4" y="34" width="9" height="20" rx="4.5" fill="#FF8A80" {...S} />
      <ellipse cx="8.5" cy="38" rx="2.5" ry="9" fill={TYRE} {...S} />
      <path d="M42 76 L39 86 M66 76 L69 86" {...L} />
      <path d="M24 82 H84 Q88 82 89 78 L93 79 Q91 87 84 87 H24 Q22 87 22 84.5 Q22 82 24 82 Z" fill={TYRE} {...S} />
      <ellipse cx="55" cy="56" rx="29" ry="23" fill="#FF6B6B" {...S} />
      <path d="M60 39 Q79 38 83 55 H60 Z" fill={GLASS} {...S} />
      <circle cx="44" cy="54" r="4" fill={GLASS} {...S} />
    </g>
  ),
  rocket: () => (
    <g>
      <path d="M42 78 Q38 88 50 98 Q62 88 58 78 Z" fill="#FFD966" {...S} />
      <path d="M46 78 Q45 86 50 92 Q55 86 54 78 Z" fill="#FF9233" {...S} />
      <path d="M33 48 L18 64 Q15 69 17 77 L33 70 Z" fill="#FF6B6B" {...S} />
      <path d="M67 48 L82 64 Q85 69 83 77 L67 70 Z" fill="#FF6B6B" {...S} />
      <path d="M50 4 C66 16 70 40 68 70 H32 C30 40 34 16 50 4 Z" fill="#F5F7FA" {...S} />
      <path d="M50 4 C57 9 62 16 64.5 25 H35.5 C38 16 43 9 50 4 Z" fill="#FF6B6B" {...S} />
      <circle cx="50" cy="44" r="11" fill={HUB} {...S} />
      <circle cx="50" cy="44" r="7" fill="#7EC8F2" {...S} />
      <circle cx="47.5" cy="41.5" r="2" {...HI} />
      <path d="M38 70 H62 L58 79 H42 Z" fill={TYRE} {...S} />
      <path d="M50 58 V70" {...L} />
    </g>
  ),
  van: () => (
    <g>
      <path d="M6 70 V32 Q6 24 14 24 H64 Q72 24 76 30 L90 48 Q93 51 93 56 V70 Q93 75 88 75 H11 Q6 75 6 70 Z" fill="#8FDCC2" {...S} />
      <rect x="12" y="31" width="16" height="14" rx="3" fill={GLASS} {...S} />
      <rect x="32" y="31" width="16" height="14" rx="3" fill={GLASS} {...S} />
      <path d="M53 31 H70 Q73 31 75 34 L83 46 H53 Z" fill={GLASS} {...S} />
      <path d="M50 31 V70" {...L} />
      <rect x="6" y="54" width="87" height="6" fill="#FFFFFF" {...S} />
      <path d="M42 50 h4" {...L} />
      <ellipse cx="90" cy="62" rx="2.5" ry="3.5" fill="#FFD966" {...S} />
      {wheel(26, 75, 10.5)}
      {wheel(73, 75, 10.5)}
    </g>
  ),
}
