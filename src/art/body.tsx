import type { ArtFn } from './types'

const L = '#2B3550'
const o = { stroke: L, strokeWidth: 2.5, strokeLinejoin: 'round', strokeLinecap: 'round' } as const
const ln = { fill: 'none', stroke: L, strokeWidth: 2.5, strokeLinejoin: 'round', strokeLinecap: 'round' } as const
const SKIN = '#FFC9A8'
const SKIN_D = '#F4A987'

const eye = (x: number, y: number, r = 3.3) => (
  <g>
    <circle cx={x} cy={y} r={r} fill={L} />
    <circle cx={x + r * 0.35} cy={y - r * 0.38} r={r * 0.36} fill="#FFFFFF" stroke="none" />
  </g>
)
const cheek = (x: number, y: number, r = 4) => <ellipse cx={x} cy={y} rx={r} ry={r * 0.65} fill="#FF9FAE" stroke="none" />

export const BODY: Record<string, ArtFn> = {
  eye: () => (
    <g>
      <path d="M22 22 Q50 6 78 22" {...ln} strokeWidth={4} />
      <path d="M8 56 Q50 18 92 56 Q50 94 8 56 Z" fill="#FFFFFF" {...o} />
      <circle cx="50" cy="56" r="18" fill="#7EC8F2" {...o} />
      <circle cx="50" cy="56" r="9" fill={L} />
      <circle cx="55" cy="50" r="4" fill="#FFFFFF" stroke="none" />
      <circle cx="45" cy="61" r="2" fill="#FFFFFF" stroke="none" />
      <path d="M18 46 L11 39 M30 40 L26 31 M50 37 L50 27 M70 40 L74 31 M82 46 L89 39" {...ln} strokeWidth={3} />
    </g>
  ),
  ear: () => (
    <g>
      <path d="M38 10 Q76 6 78 40 Q80 62 64 72 Q56 78 56 86 Q54 94 44 93 Q34 91 36 80 Q38 68 30 60 Q20 48 24 28 Q28 12 38 10 Z" fill={SKIN} {...o} />
      <path d="M40 26 Q56 20 62 34 Q66 48 54 56 Q48 50 46 44 Q42 36 40 26 Z" fill={SKIN_D} {...o} />
      <path d="M36 20 Q60 12 68 32 Q72 50 60 60 Q52 66 50 76" {...ln} />
      <path d="M44 66 Q50 70 48 78" {...ln} />
    </g>
  ),
  nose: () => (
    <g>
      <path d="M43 12 Q40 46 26 62 Q16 76 30 84 Q40 88 50 82 Q60 88 70 84 Q84 76 74 62 Q60 46 57 12 Q50 8 43 12 Z" fill={SKIN} {...o} />
      <path d="M57 26 Q60 46 68 56" {...ln} stroke="#FFFFFF" strokeWidth={3} />
      <ellipse cx="39" cy="74" rx="5" ry="3.6" fill={L} />
      <ellipse cx="61" cy="74" rx="5" ry="3.6" fill={L} />
      <path d="M26 64 Q20 72 26 80 M74 64 Q80 72 74 80" {...ln} strokeWidth={2} />
    </g>
  ),
  mouth: () => (
    <g>
      <path d="M8 40 Q26 30 38 34 Q50 28 62 34 Q74 30 92 40 Q80 84 50 84 Q20 84 8 40 Z" fill="#FF8A80" {...o} />
      <path d="M18 44 Q50 50 82 44 Q72 74 50 74 Q28 74 18 44 Z" fill="#8E3B46" {...o} />
      <path d="M22 45.5 Q50 51 78 45.5 L76 54 Q50 59 24 54 Z" fill="#FFFFFF" {...o} strokeWidth={2} />
      <path d="M36 66 Q50 58 64 66 Q58 74 50 74 Q42 74 36 66 Z" fill="#FF9FAE" {...o} strokeWidth={2} />
      <path d="M38 36 Q44 33 48 35" {...ln} stroke="#FFFFFF" strokeWidth={2.5} />
    </g>
  ),
  hand: () => (
    <g>
      <path
        d="M36 94 L32 72 Q24 64 11 56 A5.5 5.5 0 0 1 17 47 Q25 50 30 56 L30 26 A5.5 5.5 0 0 1 41 26 L41 48 L42 48 L42 18 A5.5 5.5 0 0 1 53 18 L53 48 L54 48 L54 24 A5.5 5.5 0 0 1 65 24 L65 50 L66 50 L66 36 A5 5 0 0 1 76 36 L76 66 Q76 82 66 88 L64 94 Z"
        fill={SKIN} {...o} />
      <path d="M41 48 L41 44 M53 48 L53 44 M65 50 L65 46" {...ln} strokeWidth={2} />
      <path d="M38 70 Q48 78 60 70" {...ln} strokeWidth={2} />
    </g>
  ),
  foot: () => (
    <g>
      <path d="M38 34 Q66 28 70 52 Q72 70 66 82 Q60 95 46 93 Q32 91 33 77 Q34 64 30 54 Q26 38 38 34 Z" fill={SKIN} {...o} />
      <ellipse cx="38" cy="22" rx="8" ry="9" fill={SKIN} {...o} />
      <ellipse cx="53" cy="17" rx="5.5" ry="6.5" fill={SKIN} {...o} />
      <ellipse cx="64" cy="21" rx="5" ry="6" fill={SKIN} {...o} />
      <ellipse cx="72" cy="29" rx="4.5" ry="5.2" fill={SKIN} {...o} />
      <ellipse cx="77" cy="38" rx="4" ry="4.6" fill={SKIN} {...o} />
      <path d="M42 60 Q48 66 56 62" {...ln} strokeWidth={2} />
    </g>
  ),
  tooth: () => (
    <g>
      <path d="M26 28 Q26 12 40 14 Q50 18 60 14 Q74 12 74 28 Q74 44 68 56 L64 84 Q62 91 58 84 L53 66 Q50 61 47 66 L42 84 Q38 91 36 84 L32 56 Q26 44 26 28 Z" fill="#FFFFFF" {...o} />
      <path d="M34 24 Q36 18 42 19" {...ln} stroke="#BFE4F7" strokeWidth={3} />
      {eye(41, 36, 3.6)}
      {eye(59, 36, 3.6)}
      <path d="M44 45 Q50 50 56 45" {...ln} />
      {cheek(35, 44, 3.6)}
      {cheek(65, 44, 3.6)}
      <path d="M82 18 L82 28 M77 23 L87 23 M16 60 L16 68 M12 64 L20 64" {...ln} stroke="#7EC8F2" strokeWidth={2.5} />
    </g>
  ),
  hair: () => (
    <g>
      <circle cx="20" cy="60" r="7" fill={SKIN} {...o} />
      <circle cx="80" cy="60" r="7" fill={SKIN} {...o} />
      <circle cx="50" cy="58" r="30" fill={SKIN} {...o} />
      <path d="M19 56 Q14 22 50 20 Q86 22 81 56 Q76 42 66 40 Q56 46 44 42 Q34 40 28 44 Q22 48 19 56 Z" fill="#8B5E3C" {...o} />
      <path d="M44 22 Q40 8 54 6 Q50 12 56 16 Q60 10 66 12 Q58 16 58 24" fill="#8B5E3C" {...o} />
      <path d="M38 30 Q46 26 52 30 M58 28 Q64 28 68 34" {...ln} strokeWidth={2} />
      {eye(40, 62, 3.4)}
      {eye(60, 62, 3.4)}
      <path d="M44 72 Q50 77 56 72" {...ln} />
      {cheek(33, 70, 3.6)}
      {cheek(67, 70, 3.6)}
    </g>
  ),
}
