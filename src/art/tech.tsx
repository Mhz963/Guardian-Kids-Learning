import type { ReactNode } from 'react'
import type { ArtFn } from './types'

/* Computers and technology pictures for the "Computers" section. */

const L = '#2B3550'
const o = { stroke: L, strokeWidth: 2.5, strokeLinejoin: 'round', strokeLinecap: 'round' } as const
const ln = { fill: 'none', ...o } as const
const SCREEN = '#BFE6FF'
const BODY = '#E9EEF6'
const DARK = '#55607A'
const SKIN = '#FFC9A8'

const face = (x: number, y: number, s = 1) => (
  <g>
    <circle cx={x - 7 * s} cy={y} r={2.6 * s} fill={L} />
    <circle cx={x + 7 * s} cy={y} r={2.6 * s} fill={L} />
    <circle cx={x - 6 * s} cy={y - 1 * s} r={0.9 * s} fill="#fff" />
    <circle cx={x + 8 * s} cy={y - 1 * s} r={0.9 * s} fill="#fff" />
    <path d={`M${x - 4 * s} ${y + 5 * s} Q${x} ${y + 8.5 * s} ${x + 4 * s} ${y + 5 * s}`} {...ln} strokeWidth={2} />
  </g>
)

/** A pointing finger (hand) whose fingertip is at (x, y). */
const pointer = (x: number, y: number, s = 1) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-4 0 Q0 -3 4 0 L5 18 Q12 16 16 20 Q22 20 24 25 Q30 25 30 32 L28 46 Q26 54 16 54 L4 54 Q-6 52 -8 42 L-12 30 Q-14 24 -8 23 Q-5 24 -4 28 Z" fill={SKIN} {...o} />
    <path d="M5 22 L5 30 M16 22 L16 31 M24 27 L24 33" {...ln} strokeWidth={1.8} />
  </g>
)

const arrow = (d: string, c = '#F07D3A') => (
  <g>
    <path d={d} fill="none" stroke={c} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
  </g>
)

const monitor = (content?: ReactNode, fill = SCREEN) => (
  <g>
    <rect x="38" y="70" width="24" height="12" fill={BODY} {...o} />
    <rect x="26" y="80" width="48" height="8" rx="4" fill={BODY} {...o} />
    <rect x="8" y="14" width="84" height="58" rx="7" fill={DARK} {...o} />
    <rect x="14" y="20" width="72" height="46" rx="3" fill={fill} {...o} strokeWidth={2} />
    {content}
  </g>
)

const phoneShape = (x: number, y: number, w: number, h: number, content?: ReactNode) => (
  <g>
    <rect x={x} y={y} width={w} height={h} rx={w * 0.18} fill={DARK} {...o} />
    <rect x={x + 4} y={y + 8} width={w - 8} height={h - 16} rx="3" fill={SCREEN} {...o} strokeWidth={2} />
    <circle cx={x + w / 2} cy={y + h - 4} r="1.8" fill="#fff" />
    {content}
  </g>
)

const keys = (x: number, y: number, cols: number, rows: number, w: number, h: number, gap: number) =>
  Array.from({ length: rows * cols }, (_, i) => (
    <rect key={i} x={x + (i % cols) * (w + gap)} y={y + Math.floor(i / cols) * (h + gap)} width={w} height={h} rx="1.5" fill="#fff" stroke={L} strokeWidth={1.4} />
  ))

export const TECH: Record<string, ArtFn> = {
  it_computer: () => (
    <g>
      {monitor(face(50, 42, 1.2))}
      <rect x="66" y="84" width="26" height="8" rx="2" fill={BODY} {...o} />
    </g>
  ),
  it_screen: () => monitor(
    <g>
      <circle cx="32" cy="34" r="6" fill="#FFD966" {...o} strokeWidth={1.8} />
      <path d="M14 62 L34 42 L48 54 L60 44 L86 64 L86 66 L14 66 Z" fill="#7ED67A" {...o} strokeWidth={1.8} />
    </g>,
  ),
  it_laptop: () => (
    <g>
      <path d="M18 18 L82 18 Q86 18 86 22 L86 66 L14 66 L14 22 Q14 18 18 18 Z" fill={DARK} {...o} />
      <rect x="20" y="24" width="60" height="37" rx="2" fill={SCREEN} {...o} strokeWidth={2} />
      {face(50, 40)}
      <path d="M6 66 L94 66 L88 80 L12 80 Z" fill={BODY} {...o} />
      <rect x="42" y="70" width="16" height="5" rx="2" fill="#C9D3E3" />
    </g>
  ),
  it_tablet: () => (
    <g>
      {phoneShape(18, 10, 64, 82, face(50, 46, 1.3))}
    </g>
  ),
  it_phone: () => (
    <g>
      {phoneShape(30, 8, 40, 84,
        <g>
          {[0, 1, 2].map(r => [0, 1].map(c => <rect key={`${r}${c}`} x={39 + c * 13} y={22 + r * 14} width="9" height="9" rx="2.5" fill={['#FF8A80', '#7ED67A', '#FFD966', '#C7B3F5', '#7EC8F2', '#FFC9A8'][r * 2 + c]} stroke={L} strokeWidth={1.4} />))}
        </g>)}
      <path d="M74 20 Q82 26 76 34 M80 14 Q92 26 82 40" {...ln} strokeWidth={2.2} stroke="#3FA3DD" />
    </g>
  ),
  it_printer: () => (
    <g>
      <rect x="28" y="8" width="44" height="26" fill="#fff" {...o} />
      <rect x="12" y="30" width="76" height="36" rx="8" fill={BODY} {...o} />
      <circle cx="76" cy="42" r="3.5" fill="#7ED67A" {...o} strokeWidth={1.6} />
      <rect x="24" y="58" width="52" height="8" fill={DARK} {...o} />
      <path d="M28 62 L72 62 L74 92 L26 92 Z" fill="#fff" {...o} />
      <circle cx="42" cy="76" r="5" fill="#FF8A80" />
      <path d="M52 72 H66 M52 80 H62" {...ln} strokeWidth={2} />
    </g>
  ),
  it_tv: () => (
    <g>
      <path d="M38 6 L50 18 L62 6" {...ln} />
      <rect x="8" y="18" width="84" height="60" rx="9" fill={DARK} {...o} />
      <rect x="15" y="25" width="70" height="46" rx="4" fill="#FFE7A8" {...o} strokeWidth={2} />
      <path d="M44 38 L60 48 L44 58 Z" fill="#FF8A80" {...o} strokeWidth={2} />
      <path d="M24 78 L20 90 M76 78 L80 90" {...ln} strokeWidth={3} />
    </g>
  ),
  it_camera: () => (
    <g>
      <path d="M32 28 L38 18 L62 18 L68 28 Z" fill={DARK} {...o} />
      <rect x="8" y="26" width="84" height="56" rx="10" fill={BODY} {...o} />
      <circle cx="50" cy="54" r="21" fill={DARK} {...o} />
      <circle cx="50" cy="54" r="13" fill="#7EC8F2" {...o} />
      <circle cx="45" cy="49" r="4" fill="#fff" />
      <rect x="72" y="32" width="12" height="7" rx="2" fill="#FFD966" {...o} strokeWidth={1.6} />
    </g>
  ),
  it_smartwatch: () => (
    <g>
      <rect x="34" y="4" width="32" height="24" rx="6" fill="#7ED67A" {...o} />
      <rect x="34" y="72" width="32" height="24" rx="6" fill="#7ED67A" {...o} />
      <rect x="24" y="22" width="52" height="56" rx="14" fill={DARK} {...o} />
      <rect x="30" y="28" width="40" height="44" rx="9" fill={SCREEN} {...o} strokeWidth={2} />
      <path d="M50 36 L50 50 L59 55" {...ln} strokeWidth={3} />
      <path d="M36 62 H44 M48 62 H64" {...ln} strokeWidth={2} stroke="#3FA3DD" />
    </g>
  ),
  it_robot: () => (
    <g>
      <path d="M50 8 L50 18" {...ln} />
      <circle cx="50" cy="7" r="4" fill="#FF8A80" {...o} />
      <rect x="24" y="18" width="52" height="38" rx="10" fill="#C7D7EE" {...o} />
      <circle cx="39" cy="35" r="6" fill="#fff" {...o} /><circle cx="39" cy="35" r="2.8" fill={L} />
      <circle cx="61" cy="35" r="6" fill="#fff" {...o} /><circle cx="61" cy="35" r="2.8" fill={L} />
      <path d="M40 47 H60" {...ln} strokeWidth={3} />
      <rect x="18" y="30" width="6" height="14" rx="2" fill="#FFD966" {...o} strokeWidth={1.8} />
      <rect x="76" y="30" width="6" height="14" rx="2" fill="#FFD966" {...o} strokeWidth={1.8} />
      <rect x="30" y="58" width="40" height="30" rx="7" fill="#7EC8F2" {...o} />
      <circle cx="50" cy="72" r="5" fill="#FFD966" {...o} strokeWidth={1.8} />
      <path d="M30 64 L16 74 M70 64 L84 74" {...ln} strokeWidth={4} />
      <path d="M40 88 L40 96 M60 88 L60 96" {...ln} strokeWidth={4} />
    </g>
  ),
  it_controller: () => (
    <g>
      <path d="M26 30 L74 30 Q92 30 94 54 Q96 78 82 80 Q74 80 68 68 L32 68 Q26 80 18 80 Q4 78 6 54 Q8 30 26 30 Z" fill="#C7B3F5" {...o} />
      <path d="M26 42 V58 M18 50 H34" {...ln} strokeWidth={5} />
      <circle cx="70" cy="44" r="4.5" fill="#FF8A80" {...o} strokeWidth={1.8} />
      <circle cx="80" cy="52" r="4.5" fill="#7ED67A" {...o} strokeWidth={1.8} />
      <circle cx="60" cy="52" r="4.5" fill="#FFD966" {...o} strokeWidth={1.8} />
      <circle cx="70" cy="60" r="4.5" fill="#7EC8F2" {...o} strokeWidth={1.8} />
    </g>
  ),
  it_keyboard: () => (
    <g>
      <rect x="4" y="28" width="92" height="46" rx="7" fill={BODY} {...o} />
      {keys(10, 34, 9, 3, 7.4, 8, 2.4)}
      <rect x="26" y="64" width="48" height="6" rx="2" fill="#fff" stroke={L} strokeWidth={1.4} />
    </g>
  ),
  it_mouse: () => (
    <g>
      <path d="M50 30 Q52 14 66 12 Q80 10 84 4" {...ln} strokeWidth={2.2} />
      <path d="M50 30 Q74 30 74 56 L74 72 Q74 94 50 94 Q26 94 26 72 L26 56 Q26 30 50 30 Z" fill={BODY} {...o} />
      <path d="M26 56 H74 M50 30 V56" {...ln} strokeWidth={2} />
      <rect x="46.5" y="38" width="7" height="12" rx="3.5" fill="#7EC8F2" {...o} strokeWidth={1.6} />
      {face(50, 72, 0.9)}
    </g>
  ),
  it_cpu: () => (
    <g>
      <path d="M30 10 V20 M42 10 V20 M54 10 V20 M66 10 V20 M30 80 V90 M42 80 V90 M54 80 V90 M66 80 V90 M10 30 H20 M10 42 H20 M10 54 H20 M10 66 H20 M80 30 H90 M80 42 H90 M80 54 H90 M80 66 H90" {...ln} stroke="#C9A227" strokeWidth={3} />
      <rect x="20" y="20" width="60" height="60" rx="6" fill={DARK} {...o} />
      <rect x="30" y="30" width="40" height="40" rx="4" fill="#7ED67A" {...o} strokeWidth={2} />
      {face(50, 48)}
    </g>
  ),
  it_speakers: () => (
    <g>
      {[12, 54].map(x => (
        <g key={x}>
          <rect x={x} y="14" width="34" height="72" rx="7" fill={DARK} {...o} />
          <circle cx={x + 17} cy="34" r="8" fill={BODY} {...o} strokeWidth={2} />
          <circle cx={x + 17} cy="62" r="13" fill={BODY} {...o} strokeWidth={2} />
          <circle cx={x + 17} cy="62" r="5" fill={DARK} />
        </g>
      ))}
    </g>
  ),
  it_headphones: () => (
    <g>
      <path d="M18 60 Q14 14 50 14 Q86 14 82 60" fill="none" stroke={L} strokeWidth={9} strokeLinecap="round" />
      <path d="M18 60 Q14 14 50 14 Q86 14 82 60" fill="none" stroke="#FF8A80" strokeWidth={4.5} strokeLinecap="round" />
      <rect x="8" y="52" width="22" height="34" rx="9" fill="#FF8A80" {...o} />
      <rect x="70" y="52" width="22" height="34" rx="9" fill="#FF8A80" {...o} />
      <rect x="24" y="56" width="8" height="26" rx="3" fill={DARK} {...o} strokeWidth={1.8} />
      <rect x="68" y="56" width="8" height="26" rx="3" fill={DARK} {...o} strokeWidth={1.8} />
    </g>
  ),
  it_mic: () => (
    <g>
      <rect x="36" y="8" width="28" height="48" rx="14" fill="#C7D7EE" {...o} />
      <path d="M40 22 H60 M40 30 H60 M40 38 H60" {...ln} strokeWidth={1.8} />
      <path d="M26 44 Q26 70 50 70 Q74 70 74 44" {...ln} strokeWidth={3} />
      <path d="M50 70 V86 M34 90 H66" {...ln} strokeWidth={4} />
      <path d="M82 22 Q88 30 82 38 M88 16 Q98 30 88 44" {...ln} strokeWidth={2.2} stroke="#3FA3DD" />
    </g>
  ),
  it_webcam: () => (
    <g>
      <circle cx="50" cy="40" r="30" fill={BODY} {...o} />
      <circle cx="50" cy="40" r="16" fill={DARK} {...o} />
      <circle cx="50" cy="40" r="9" fill="#7EC8F2" {...o} />
      <circle cx="46" cy="36" r="3" fill="#fff" />
      <circle cx="72" cy="22" r="3" fill="#7ED67A" />
      <path d="M40 70 L34 86 H66 L60 70" fill={BODY} {...o} />
    </g>
  ),
  it_usb: () => (
    <g transform="rotate(-30 50 50)">
      <rect x="36" y="8" width="28" height="24" rx="2" fill="#D9DEE8" {...o} />
      <rect x="42" y="14" width="6" height="5" fill={L} /><rect x="52" y="14" width="6" height="5" fill={L} />
      <rect x="30" y="30" width="40" height="62" rx="9" fill="#3FA3DD" {...o} />
      <circle cx="50" cy="80" r="4" fill="#fff" {...o} strokeWidth={1.6} />
      {face(50, 56, 0.9)}
    </g>
  ),
  it_charger: () => (
    <g>
      <path d="M38 6 V22 M62 6 V22" {...ln} strokeWidth={5} />
      <rect x="26" y="20" width="48" height="36" rx="9" fill="#fff" {...o} />
      <path d="M52 28 L42 40 H52 L46 50" {...ln} strokeWidth={3} stroke="#F0B429" />
      <path d="M50 56 Q50 74 66 78 Q82 82 84 94" fill="none" stroke={L} strokeWidth={4} strokeLinecap="round" />
    </g>
  ),
  it_battery: () => (
    <g>
      <rect x="84" y="38" width="8" height="24" rx="3" fill={DARK} {...o} />
      <rect x="8" y="26" width="78" height="48" rx="9" fill="#fff" {...o} />
      <rect x="14" y="32" width="20" height="36" rx="4" fill="#7ED67A" />
      <rect x="37" y="32" width="20" height="36" rx="4" fill="#7ED67A" />
      <rect x="60" y="32" width="20" height="36" rx="4" fill="#7ED67A" />
      <path d="M52 36 L40 52 H52 L46 66" fill="none" stroke="#fff" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  ),
  it_power: () => (
    <g>
      <circle cx="50" cy="50" r="40" fill="#FF8A80" {...o} />
      <path d="M36 34 Q24 48 30 62 Q38 76 50 76 Q62 76 70 62 Q76 48 64 34" fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" />
      <path d="M50 24 V50" stroke="#fff" strokeWidth={6} strokeLinecap="round" />
    </g>
  ),
  it_click: () => (
    <g>
      {TECH.it_mouse()}
      <circle cx="40" cy="44" r="10" fill="none" stroke="#F07D3A" strokeWidth={3} strokeDasharray="4 3" />
      <path d="M18 20 L26 28 M30 12 L32 22 M8 34 L18 36" {...ln} stroke="#F07D3A" strokeWidth={3} />
    </g>
  ),
  it_dblclick: () => (
    <g>
      {TECH.it_mouse()}
      <circle cx="40" cy="44" r="9" fill="none" stroke="#F07D3A" strokeWidth={3} />
      <circle cx="40" cy="44" r="15" fill="none" stroke="#F07D3A" strokeWidth={3} />
      <text x="8" y="26" fontSize="18" fontWeight="800" fill="#F07D3A" fontFamily="Baloo 2, sans-serif">2</text>
    </g>
  ),
  it_tap: () => (
    <g>
      {phoneShape(16, 6, 52, 84)}
      <circle cx="42" cy="44" r="9" fill="none" stroke="#F07D3A" strokeWidth={3} />
      <circle cx="42" cy="44" r="15" fill="none" stroke="#F07D3A" strokeWidth={2} opacity={0.6} />
      {pointer(42, 44, 0.85)}
    </g>
  ),
  it_swipe: () => (
    <g>
      {phoneShape(16, 6, 52, 84)}
      {arrow('M58 30 L26 30 M34 22 L26 30 L34 38')}
      {pointer(50, 46, 0.85)}
    </g>
  ),
  it_drag: () => (
    <g>
      <rect x="6" y="10" width="88" height="80" rx="8" fill={SCREEN} {...o} />
      <rect x="62" y="56" width="26" height="26" rx="4" fill="none" stroke={L} strokeWidth={2} strokeDasharray="4 3" />
      <path d="M16 22 L22 22 L24 18 L32 18 L34 22 L40 22 L40 40 L16 40 Z" fill="#FFD966" {...o} strokeWidth={2} />
      {arrow('M30 48 Q46 70 66 70 M58 64 L66 70 L58 76')}
      {pointer(28, 32, 0.7)}
    </g>
  ),
  it_scroll: () => (
    <g>
      {phoneShape(22, 6, 50, 88,
        <g>{[22, 34, 46, 58, 70].map(y => <rect key={y} x="30" y={y} width="30" height="7" rx="2" fill="#fff" stroke={L} strokeWidth={1.4} />)}</g>)}
      {arrow('M86 26 V74 M80 32 L86 26 L92 32 M80 68 L86 74 L92 68')}
    </g>
  ),
  it_type: () => (
    <g>
      <rect x="4" y="50" width="92" height="42" rx="7" fill={BODY} {...o} />
      {keys(10, 56, 9, 3, 7.4, 7, 2.4)}
      <rect x="10" y="8" width="80" height="30" rx="6" fill="#fff" {...o} />
      <text x="18" y="30" fontSize="18" fontWeight="800" fill={L} fontFamily="Baloo 2, sans-serif">ABC</text>
      <path d="M60 14 V32" stroke="#F07D3A" strokeWidth={3} strokeLinecap="round" />
      {pointer(36, 64, 0.6)}
    </g>
  ),
  it_app: () => (
    <g>
      {[['#FF8A80', 10, 10], ['#7ED67A', 54, 10], ['#FFD966', 10, 54], ['#C7B3F5', 54, 54]].map(([c, x, y]) => (
        <rect key={String(c)} x={Number(x)} y={Number(y)} width="36" height="36" rx="10" fill={String(c)} {...o} />
      ))}
      <path d="M20 28 L28 20 L36 28" {...ln} strokeWidth={3} />
      <circle cx="72" cy="28" r="8" fill="#fff" {...o} strokeWidth={2} />
      <path d="M22 66 H34 M22 72 H34 M22 78 H30" {...ln} strokeWidth={2.4} />
      <path d="M72 62 L76 70 L84 71 L78 76 L80 84 L72 80 L64 84 L66 76 L60 71 L68 70 Z" fill="#fff" {...o} strokeWidth={1.8} />
    </g>
  ),
  it_internet: () => (
    <g>
      <circle cx="50" cy="50" r="40" fill="#7EC8F2" {...o} />
      <path d="M22 30 Q34 24 40 34 Q46 44 36 50 Q28 56 32 66 Q22 62 16 52 Q16 40 22 30 Z" fill="#7ED67A" {...o} strokeWidth={2} />
      <path d="M58 16 Q70 18 76 28 Q70 34 62 30 Q56 24 58 16 Z M60 50 Q72 46 80 56 Q78 70 68 78 Q62 66 60 50 Z" fill="#7ED67A" {...o} strokeWidth={2} />
      <path d="M10 50 H90 M50 10 Q30 50 50 90 M50 10 Q70 50 50 90" {...ln} strokeWidth={1.6} opacity={0.6} />
      {[[50, 10], [10, 50], [90, 50], [50, 90]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="5" fill="#FFD966" {...o} strokeWidth={1.8} />)}
    </g>
  ),
  it_wifi: () => (
    <g>
      <path d="M10 42 Q50 4 90 42" {...ln} strokeWidth={8} stroke="#3FA3DD" />
      <path d="M24 56 Q50 30 76 56" {...ln} strokeWidth={8} stroke="#3FA3DD" />
      <path d="M38 70 Q50 58 62 70" {...ln} strokeWidth={8} stroke="#3FA3DD" />
      <circle cx="50" cy="82" r="7" fill="#3FA3DD" {...o} />
    </g>
  ),
  it_email: () => (
    <g>
      <rect x="8" y="24" width="84" height="56" rx="7" fill="#fff" {...o} />
      <path d="M8 30 L50 58 L92 30" {...ln} />
      <circle cx="82" cy="24" r="11" fill="#FF8A80" {...o} />
      <text x="78" y="30" fontSize="15" fontWeight="800" fill="#fff" fontFamily="Baloo 2, sans-serif">1</text>
    </g>
  ),
  it_folder: () => (
    <g>
      <path d="M8 24 Q8 18 14 18 L38 18 L46 26 L86 26 Q92 26 92 32 L92 80 Q92 86 86 86 L14 86 Q8 86 8 80 Z" fill="#F0B429" {...o} />
      <rect x="20" y="30" width="48" height="30" fill="#fff" {...o} strokeWidth={2} />
      <path d="M8 40 L92 40 L92 80 Q92 86 86 86 L14 86 Q8 86 8 80 Z" fill="#FFD966" {...o} />
      {face(50, 60)}
    </g>
  ),
  it_bin: () => (
    <g>
      <rect x="18" y="16" width="64" height="10" rx="3" fill="#C7D7EE" {...o} />
      <path d="M40 16 V10 H60 V16" {...ln} />
      <path d="M24 28 L30 90 H70 L76 28 Z" fill="#E9EEF6" {...o} />
      <path d="M50 44 L58 56 H42 Z M40 62 L46 74 H34 Z M60 62 L66 74 H54 Z" fill="none" stroke="#2E9E5B" strokeWidth={3} strokeLinejoin="round" />
    </g>
  ),
  it_password: () => (
    <g>
      <path d="M32 44 V32 Q32 14 50 14 Q68 14 68 32 V44" {...ln} strokeWidth={7} />
      <rect x="20" y="42" width="60" height="48" rx="9" fill="#FFD966" {...o} />
      <circle cx="50" cy="60" r="7" fill={L} />
      <path d="M50 64 V78" stroke={L} strokeWidth={5} strokeLinecap="round" />
      <text x="2" y="16" fontSize="16" fontWeight="800" fill="#F07D3A" fontFamily="Baloo 2, sans-serif">***</text>
    </g>
  ),
  it_ask: () => (
    <g>
      <circle cx="30" cy="56" r="16" fill={SKIN} {...o} />
      <path d="M14 54 Q14 38 30 38 Q46 38 46 54 Q40 46 30 46 Q20 46 14 54 Z" fill="#5B3A26" {...o} strokeWidth={2} />
      {face(30, 58, 0.7)}
      <rect x="14" y="74" width="32" height="20" rx="8" fill="#7EC8F2" {...o} />
      <circle cx="72" cy="46" r="20" fill={SKIN} {...o} />
      <path d="M52 44 Q52 24 72 24 Q92 24 92 44 Q84 34 72 34 Q60 34 52 44 Z" fill="#2A2220" {...o} strokeWidth={2} />
      {face(72, 48, 0.85)}
      <rect x="54" y="68" width="36" height="26" rx="9" fill="#7ED67A" {...o} />
      <path d="M36 8 Q48 2 52 12 Q54 20 46 22 L46 26 M46 32 V33" {...ln} strokeWidth={3} stroke="#F07D3A" />
    </g>
  ),
  it_private: () => (
    <g>
      <path d="M50 8 L84 20 L84 46 Q84 76 50 92 Q16 76 16 46 L16 20 Z" fill="#7ED67A" {...o} />
      <path d="M36 50 L46 60 L66 38" {...ln} strokeWidth={6} stroke="#fff" />
    </g>
  ),
  it_kind: () => (
    <g>
      <path d="M12 18 H88 Q94 18 94 24 V62 Q94 68 88 68 H40 L24 84 L26 68 H12 Q6 68 6 62 V24 Q6 18 12 18 Z" fill="#FFB3C7" {...o} />
      <path d="M50 58 C30 46 28 34 36 29 C42 26 48 29 50 34 C52 29 58 26 64 29 C72 34 70 46 50 58 Z" fill="#F25C54" {...o} strokeWidth={2} />
    </g>
  ),
  it_tell: () => (
    <g>
      <rect x="6" y="20" width="56" height="44" rx="6" fill={SCREEN} {...o} />
      <path d="M26 34 L42 50 M42 34 L26 50" {...ln} strokeWidth={4} stroke="#F25C54" />
      <circle cx="76" cy="44" r="16" fill={SKIN} {...o} />
      <path d="M60 42 Q60 26 76 26 Q92 26 92 42 Q84 34 76 34 Q68 34 60 42 Z" fill="#5B3A26" {...o} strokeWidth={2} />
      {face(76, 46, 0.7)}
      <rect x="60" y="62" width="32" height="28" rx="9" fill="#C7B3F5" {...o} />
      <path d="M44 72 Q52 80 58 74 M46 80 Q54 90 60 82" {...ln} strokeWidth={2.4} stroke="#F07D3A" />
    </g>
  ),
  it_screentime: () => (
    <g>
      <circle cx="50" cy="52" r="38" fill="#fff" {...o} />
      <path d="M50 52 L50 52 A30 30 0 0 1 80 52 Z" fill="#FFD966" />
      <path d="M50 22 V52 L70 62" {...ln} strokeWidth={4} />
      <circle cx="50" cy="52" r="4" fill={L} />
      <path d="M26 8 L18 16 M74 8 L82 16" {...ln} strokeWidth={4} />
      <circle cx="50" cy="52" r="38" fill="none" stroke={L} strokeWidth={2.5} />
    </g>
  ),
  it_strangers: () => (
    <g>
      {phoneShape(26, 6, 48, 86,
        <g>
          <circle cx="50" cy="44" r="13" fill="#9FA8BC" {...o} strokeWidth={2} />
          <text x="44" y="51" fontSize="20" fontWeight="800" fill="#fff" fontFamily="Baloo 2, sans-serif">?</text>
          <rect x="34" y="62" width="32" height="8" rx="3" fill="#fff" stroke={L} strokeWidth={1.4} />
        </g>)}
      <circle cx="78" cy="22" r="14" fill="#F25C54" {...o} />
      <path d="M71 22 H85" stroke="#fff" strokeWidth={4} strokeLinecap="round" />
    </g>
  ),
  it_posture: () => (
    <g>
      <rect x="54" y="20" width="40" height="30" rx="4" fill={DARK} {...o} />
      <rect x="58" y="24" width="32" height="22" rx="2" fill={SCREEN} />
      <path d="M74 50 V60 M64 62 H84" {...ln} strokeWidth={3} />
      <circle cx="24" cy="24" r="11" fill={SKIN} {...o} />
      <path d="M24 35 V62" {...ln} strokeWidth={6} />
      <path d="M24 44 L44 52" {...ln} strokeWidth={5} />
      <path d="M24 62 H40 V86" {...ln} strokeWidth={5} />
      <path d="M10 62 H34 M14 62 V90" {...ln} strokeWidth={3} />
      {arrow('M30 76 H70 M36 70 L30 76 L36 82 M64 70 L70 76 L64 82', '#2E9E5B')}
    </g>
  ),
  it_cleanhands: () => (
    <g>
      <rect x="6" y="62" width="88" height="30" rx="6" fill={BODY} {...o} />
      {keys(12, 68, 8, 2, 8, 7, 2.6)}
      <path d="M40 10 Q44 2 48 10 Q48 16 44 16 Q40 16 40 10 Z" fill="#7EC8F2" {...o} strokeWidth={1.8} />
      <path d="M30 56 Q24 30 34 26 Q40 26 40 34 L42 22 Q44 16 49 18 Q52 20 51 26 L52 20 Q56 16 60 20 L60 28 Q64 24 67 28 L66 50 Q64 58 56 58 Z" fill={SKIN} {...o} />
      <path d="M70 18 L74 10 M78 24 L86 20 M76 34 L84 36" {...ln} stroke="#FFD966" strokeWidth={3} />
    </g>
  ),
  basket: () => (
    <g>
      <path d="M24 44 Q50 6 76 44" {...ln} strokeWidth={4} />
      <path d="M14 44 H86 L78 86 Q77 90 72 90 H28 Q23 90 22 86 Z" fill="#E8B878" {...o} />
      <path d="M18 58 H82 M20 72 H80 M36 44 L38 90 M50 44 V90 M64 44 L62 90" {...ln} strokeWidth={1.8} opacity={0.6} />
      <rect x="10" y="40" width="80" height="8" rx="4" fill="#D49A5A" {...o} />
    </g>
  ),
}
