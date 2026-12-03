import type { ArtFn } from './types'

/* Tile pictures for the learning sections: money, sums, opposites, Urdu reading and the Quran stand. */

const L = '#2B3550'
const o = { stroke: L, strokeWidth: 2.5, strokeLinejoin: 'round', strokeLinecap: 'round' } as const
const ln = { fill: 'none', ...o } as const
const face = (x: number, y: number, s = 1) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle cx="-5" cy="0" r="1.8" fill={L} />
    <circle cx="5" cy="0" r="1.8" fill={L} />
    <path d="M-3.5 4.5 Q0 7.5 3.5 4.5" {...ln} strokeWidth={1.8} />
  </g>
)

export const LEARN: Record<string, ArtFn> = {
  coins: () => (
    <g>
      {[0, 1, 2, 3].map(i => <ellipse key={i} cx="36" cy={80 - i * 9} rx="22" ry="8" fill="#F4C95D" {...o} />)}
      <ellipse cx="36" cy="53" rx="22" ry="8" fill="#FFE08A" {...o} />
      <circle cx="66" cy="54" r="24" fill="#FFE08A" {...o} />
      <circle cx="66" cy="54" r="18" {...ln} strokeWidth={1.4} strokeDasharray="3 3" />
      {face(66, 52, 1.1)}
      <path d="M84 22 L88 14 M90 30 L98 28 M78 16 L78 8" {...ln} stroke="#FFD966" strokeWidth={3} />
    </g>
  ),
  sums: () => (
    <g>
      <rect x="8" y="14" width="38" height="38" rx="8" fill="#FF8A80" {...o} />
      <path d="M27 22 V44 M16 33 H38" {...ln} stroke="#fff" strokeWidth={5} />
      <rect x="54" y="14" width="38" height="38" rx="8" fill="#7EC8F2" {...o} />
      <path d="M62 33 H84" {...ln} stroke="#fff" strokeWidth={5} />
      <rect x="31" y="56" width="38" height="38" rx="8" fill="#FFD966" {...o} />
      <path d="M40 70 H60 M40 80 H60" {...ln} strokeWidth={4.5} />
    </g>
  ),
  seesaw: () => (
    <g>
      <path d="M38 88 L50 62 L62 88 Z" fill="#C7B3F5" {...o} />
      <rect x="6" y="55" width="88" height="8" rx="4" fill="#FFC48C" {...o} transform="rotate(-14 50 59)" />
      <circle cx="20" cy="50" r="13" fill="#FF8A80" {...o} />
      {face(20, 50, 0.9)}
      <circle cx="78" cy="28" r="8" fill="#8FDCC2" {...o} />
      {face(78, 28, 0.6)}
      <path d="M4 92 H96" {...ln} />
    </g>
  ),
  urdu_book: () => (
    <g>
      <path d="M50 22 Q30 12 8 18 V84 Q30 78 50 88 Z" fill="#FFF8EC" {...o} />
      <path d="M50 22 Q70 12 92 18 V84 Q70 78 50 88 Z" fill="#FFF8EC" {...o} />
      <path d="M50 22 V88" {...ln} />
      <path d="M8 18 Q30 12 50 22 Q70 12 92 18" {...ln} stroke="#E2574C" strokeWidth={3} />
      {/* alif and be, the first letters of the Urdu alphabet */}
      <path d="M72 34 V64" {...ln} stroke="#1E6B52" strokeWidth={4.5} />
      <path d="M18 52 Q20 62 30 62 Q40 62 42 52" {...ln} stroke="#1E6B52" strokeWidth={4} />
      <circle cx="30" cy="70" r="2.6" fill="#1E6B52" />
    </g>
  ),
  rehal: () => (
    <g>
      {/* a closed book resting on a wooden Quran stand, shown with respect: no text drawn on it */}
      <path d="M14 88 L50 50 L86 88" {...ln} stroke="#8B5A2B" strokeWidth={6} />
      <path d="M14 88 L50 50 L86 88" {...ln} strokeWidth={1.5} />
      <path d="M20 46 L50 62 L80 46 L80 30 L50 46 L20 30 Z" fill="#2E8B57" {...o} />
      <path d="M50 46 V62" {...ln} />
      <path d="M30 37 L44 45 M56 45 L70 37" {...ln} stroke="#FFD966" strokeWidth={2.5} />
      <path d="M50 12 L52.5 18 L59 18 L54 22 L56 28 L50 24.5 L44 28 L46 22 L41 18 L47.5 18 Z" fill="#FFD966" {...o} strokeWidth={1.6} />
    </g>
  ),
}
