import type { ArtFn } from './types'

/* Body parts for "My Body". Outside parts use one child figure: each picture zooms in on its
   part and makes it glow. Hand parts use a big hand. Inside parts have their own friendly pictures. */

const L = '#2B3550'
const o = { stroke: L, strokeWidth: 2.5, strokeLinejoin: 'round', strokeLinecap: 'round' } as const
const ln = { fill: 'none', ...o } as const
const SKIN = '#FFC9A8'
const SKIN_D = '#F4A987'
const SHIRT = '#7EC8F2'
const SHORTS = '#5B7FD6'
const HAIR = '#5B3A26'
const GLOW = '#FFB800'

const face = (x: number, y: number, s = 1) => (
  <g>
    <circle cx={x - 7 * s} cy={y} r={2.8 * s} fill={L} />
    <circle cx={x + 7 * s} cy={y} r={2.8 * s} fill={L} />
    <circle cx={x - 6 * s} cy={y - 1 * s} r={1 * s} fill="#fff" />
    <circle cx={x + 8 * s} cy={y - 1 * s} r={1 * s} fill="#fff" />
    <path d={`M${x - 4 * s} ${y + 5 * s} Q${x} ${y + 9 * s} ${x + 4 * s} ${y + 5 * s}`} {...ln} strokeWidth={2} />
  </g>
)

/* ---------- the child figure, drawn in a 200 x 300 box ---------- */
function arm(side: 1 | -1) {
  const m = (x: number) => (side === 1 ? x : 200 - x)
  return (
    <g>
      <path d={`M${m(74)} 112 Q${m(62)} 116 ${m(60)} 130 L${m(58)} 143 L${m(71)} 145 L${m(73)} 128 Z`} fill={SHIRT} {...o} />
      <path d={`M${m(58)} 141 L${m(49)} 178 L${m(60)} 181 L${m(71)} 143 Z`} fill={SKIN} {...o} />
      <circle cx={m(54)} cy={186} r={8.5} fill={SKIN} {...o} />
      <path d={`M${m(49)} 190 L${m(47)} 195 M${m(53)} 193 L${m(52)} 198 M${m(57)} 193 L${m(57)} 198`} {...ln} strokeWidth={2} />
    </g>
  )
}

function figure(back = false) {
  return (
    <g>
      {/* legs and feet */}
      <rect x="82" y="200" width="16" height="76" rx="7" fill={SKIN} {...o} />
      <rect x="102" y="200" width="16" height="76" rx="7" fill={SKIN} {...o} />
      <path d="M85 238 Q90 242 95 238 M105 238 Q110 242 115 238" {...ln} strokeWidth={2} />
      <ellipse cx="88" cy="281" rx="13" ry="7.5" fill={SKIN} {...o} />
      <ellipse cx="112" cy="281" rx="13" ry="7.5" fill={SKIN} {...o} />
      {!back && [79, 83.5, 88, 92.5, 97].map((x, i) => <circle key={`l${i}`} cx={x} cy={286} r={i === 4 ? 2.8 : 2.2} fill={SKIN} {...o} strokeWidth={1.6} />)}
      {!back && [103, 107.5, 112, 116.5, 121].map((x, i) => <circle key={`r${i}`} cx={x} cy={286} r={i === 0 ? 2.8 : 2.2} fill={SKIN} {...o} strokeWidth={1.6} />)}
      {/* shorts */}
      <path d="M77 186 L123 186 L125 214 L102 214 L100 203 L98 214 L75 214 Z" fill={SHORTS} {...o} />
      {/* arms */}
      {arm(1)}
      {arm(-1)}
      {/* shirt */}
      <path d="M72 112 Q100 104 128 112 L130 190 Q100 196 70 190 Z" fill={SHIRT} {...o} />
      {!back && <path d="M92 110 L100 118 L108 110" {...ln} strokeWidth={2} />}
      {back && <path d="M100 116 L100 186" {...ln} strokeWidth={1.6} stroke="#5AA7D8" />}
      {/* neck */}
      <rect x="92" y="92" width="16" height="20" rx="4" fill={SKIN_D} {...o} />
      {/* head */}
      <circle cx="63" cy="64" r="8" fill={SKIN} {...o} />
      <circle cx="137" cy="64" r="8" fill={SKIN} {...o} />
      {back ? (
        <circle cx="100" cy="60" r="36" fill={HAIR} {...o} />
      ) : (
        <g>
          <circle cx="100" cy="60" r="36" fill={SKIN} {...o} />
          <path d="M64 56 Q62 21 100 21 Q138 21 136 56 Q128 38 112 36 Q100 42 86 36 Q72 40 64 56 Z" fill={HAIR} {...o} />
          <path d="M80 48 Q86 44 92 47 M108 47 Q114 44 120 48" {...ln} strokeWidth={2.6} />
          <ellipse cx="86" cy="58" rx="3.6" ry="4.6" fill={L} />
          <ellipse cx="114" cy="58" rx="3.6" ry="4.6" fill={L} />
          <circle cx="87.3" cy="56.4" r="1.3" fill="#fff" />
          <circle cx="115.3" cy="56.4" r="1.3" fill="#fff" />
          <path d="M97 66 Q100 70 103 66" {...ln} strokeWidth={2} stroke="#C9825F" />
          <ellipse cx="78" cy="72" rx="6" ry="4" fill="#FF9FAE" />
          <ellipse cx="122" cy="72" rx="6" ry="4" fill="#FF9FAE" />
          <path d="M88 78 Q100 91 112 78 Q100 82 88 78 Z" fill="#C2414B" stroke="#E8707A" strokeWidth={2.6} strokeLinejoin="round" />
          <path d="M91 79.4 Q100 82.4 109 79.4 L108 82 Q100 84.6 92 82 Z" fill="#fff" />
        </g>
      )}
    </g>
  )
}

type Ring = [number, number, number, number]
function zoomed(crop: [number, number, number, number], rings: Ring[], back = false): ArtFn {
  const [x, y, w, h] = crop
  const s = Math.max(w, h)
  const cx = x + w / 2, cy = y + h / 2
  const k = 100 / s
  return () => (
    <g>
      <rect x="0" y="0" width="100" height="100" fill="#FFF7E8" />
      <g transform={`scale(${k}) translate(${-(cx - s / 2)} ${-(cy - s / 2)})`}>
        {figure(back)}
        {rings.map(([rx, ry, a, b], i) => (
          <ellipse key={i} cx={rx} cy={ry} rx={a} ry={b} fill="rgba(255,214,64,.28)" stroke={GLOW} strokeWidth={2.4 / k * 0.9} strokeDasharray={`${5 / k} ${3 / k}`} />
        ))}
      </g>
    </g>
  )
}

/* ---------- a big hand ---------- */
function hand(glow: 'finger' | 'thumb' | 'nail') {
  const fingers = [[31, 17, 32], [41, 11, 38], [51, 14, 35], [61, 24, 25]] as const
  const g = { fill: 'rgba(255,214,64,.35)', stroke: GLOW, strokeWidth: 2.6, strokeDasharray: '4 3' } as const
  return (
    <g>
      <rect x="39" y="82" width="22" height="16" rx="5" fill={SKIN_D} {...o} />
      <g transform="rotate(-28 33 80)">
        <rect x="22" y="50" width="11.5" height="32" rx="5.7" fill={SKIN} {...o} />
        <rect x="24" y="52" width="7.5" height="8" rx="3.5" fill="#FFE3EC" {...o} strokeWidth={1.6} />
        {glow === 'thumb' && <rect x="18" y="46" width="19.5" height="40" rx="9" {...g} />}
        {glow === 'nail' && <ellipse cx="27.7" cy="56" rx="7" ry="7" {...g} />}
      </g>
      {fingers.map(([x, y, h]) => (
        <g key={x}>
          <rect x={x} y={y} width="9.5" height={h} rx="4.7" fill={SKIN} {...o} />
          <rect x={x + 1.6} y={y + 2} width="6.3" height="7.5" rx="3" fill="#FFE3EC" {...o} strokeWidth={1.6} />
        </g>
      ))}
      <rect x="29" y="40" width="43" height="46" rx="13" fill={SKIN} {...o} />
      <path d="M38 62 Q50 68 62 60" {...ln} strokeWidth={1.8} stroke="#D98E6E" />
      {glow === 'finger' && <rect x="27" y="12" width="17.5" height="40" rx="8.5" {...g} />}
      {glow === 'nail' && fingers.map(([x, y]) => <ellipse key={`n${x}`} cx={x + 4.75} cy={y + 5.5} rx="7" ry="7" {...g} />)}
    </g>
  )
}

export const BODY_PARTS: Record<string, ArtFn> = {
  body_head: zoomed([56, 18, 88, 84], [[100, 60, 41, 41]]),
  body_face: zoomed([56, 18, 88, 84], [[100, 64, 28, 30]]),
  body_forehead: zoomed([60, 18, 80, 62], [[100, 38, 20, 8]]),
  body_eyebrow: zoomed([70, 32, 60, 40], [[86, 47, 9, 4.5], [114, 47, 9, 4.5]]),
  body_cheek: zoomed([60, 40, 80, 60], [[78, 72, 9, 7], [122, 72, 9, 7]]),
  body_lips: zoomed([76, 60, 48, 44], [[100, 82, 15, 8]]),
  body_chin: zoomed([70, 62, 60, 48], [[100, 92, 11, 5]]),
  body_neck: zoomed([68, 78, 64, 56], [[100, 103, 11, 10]]),
  body_shoulder: zoomed([56, 88, 88, 62], [[76, 114, 10, 7], [124, 114, 10, 7]]),
  body_arm: zoomed([34, 104, 60, 96], [[60, 150, 13, 40]]),
  body_elbow: zoomed([38, 118, 52, 52], [[64, 143, 8, 8]]),
  body_chest: zoomed([58, 100, 84, 62], [[100, 128, 22, 14]]),
  body_tummy: zoomed([58, 138, 84, 64], [[100, 168, 22, 17]]),
  body_back: zoomed([52, 92, 96, 114], [[100, 150, 26, 36]], true),
  body_leg: zoomed([56, 194, 88, 96], [[90, 238, 11, 38], [110, 238, 11, 38]]),
  body_knee: zoomed([68, 214, 64, 50], [[90, 239, 9, 7], [110, 239, 9, 7]]),
  body_toe: zoomed([68, 264, 64, 34], [[88, 285, 12, 5], [112, 285, 12, 5]]),
  body_skin: zoomed([34, 128, 52, 64], [[58, 162, 10, 20]]),

  body_finger: () => hand('finger'),
  body_thumb: () => hand('thumb'),
  body_nail: () => hand('nail'),

  body_tongue: () => (
    <g>
      <path d="M14 38 Q50 26 86 38 Q82 84 50 88 Q18 84 14 38 Z" fill="#7A2E3A" stroke="#E8707A" strokeWidth={5} strokeLinejoin="round" />
      <path d="M22 40 Q50 32 78 40 L76 48 Q50 41 24 48 Z" fill="#fff" {...o} strokeWidth={1.8} />
      <path d="M28 66 Q50 48 72 66 Q68 86 50 86 Q32 86 28 66 Z" fill="#F27C8E" {...o} />
      <path d="M50 60 L50 76" {...ln} strokeWidth={2} stroke="#C94F64" />
    </g>
  ),
  body_brain: () => (
    <g>
      <path d="M30 60 Q16 58 18 43 Q18 27 33 25 Q39 12 54 16 Q67 10 75 23 Q90 25 88 42 Q94 57 79 63 Q75 76 60 72 Q50 80 40 72 Q27 74 30 60 Z" fill="#F7A8C4" {...o} />
      <path d="M38 28 Q46 36 38 44 M55 20 Q50 30 58 36 M72 32 Q63 40 71 48 M28 48 Q36 50 34 58 M80 52 Q72 54 74 62" {...ln} strokeWidth={2} stroke="#C9608A" />
      <path d="M53 18 Q50 44 53 70" {...ln} strokeWidth={2} stroke="#C9608A" />
      <rect x="47" y="72" width="10" height="16" rx="5" fill="#F7A8C4" {...o} />
      {face(53, 50, 0.9)}
    </g>
  ),
  body_heart: () => (
    <g>
      <rect x="38" y="6" width="9" height="20" rx="4.5" fill="#7EC8F2" {...o} />
      <rect x="53" y="4" width="9" height="22" rx="4.5" fill="#F25C54" {...o} />
      <path d="M50 88 C18 68 8 48 17 33 C26 18 44 21 50 33 C56 21 74 18 83 33 C92 48 82 68 50 88 Z" fill="#F25C54" {...o} />
      <ellipse cx="30" cy="38" rx="4" ry="7" fill="#fff" opacity={0.7} transform="rotate(25 30 38)" />
      {face(50, 52)}
    </g>
  ),
  body_lungs: () => (
    <g>
      <rect x="45.5" y="6" width="9" height="30" rx="4" fill="#FFD0DA" {...o} />
      <path d="M46 14 H54 M46 21 H54 M46 28 H54" {...ln} strokeWidth={1.6} />
      <path d="M50 34 L38 44 M50 34 L62 44" {...ln} strokeWidth={3.5} stroke="#E37A97" />
      <path d="M44 40 Q24 36 17 62 Q13 86 30 88 Q45 88 46 70 Z" fill="#F7A8C4" {...o} />
      <path d="M56 40 Q76 36 83 62 Q87 86 70 88 Q55 88 54 70 Z" fill="#F7A8C4" {...o} />
      <path d="M38 50 Q30 60 34 72 M62 50 Q70 60 66 72" {...ln} strokeWidth={1.8} stroke="#C9608A" />
      {face(50, 74, 0.7)}
    </g>
  ),
  body_stomach: () => (
    <g>
      <path d="M48 6 L48 20" {...ln} strokeWidth={9} stroke={L} />
      <path d="M48 6 L48 20" {...ln} strokeWidth={5} stroke="#F7A8C4" />
      <path d="M44 18 Q46 32 60 34 Q86 38 84 60 Q82 86 52 86 Q30 86 30 70 Q30 58 44 58 Q56 58 54 46 Q50 36 40 32 Q38 24 44 18 Z" fill="#F7A8C4" {...o} />
      <path d="M52 86 Q46 92 52 96" {...ln} strokeWidth={5} stroke="#F7A8C4" />
      {face(62, 64, 0.9)}
    </g>
  ),
  body_bones: () => (
    <g>
      {[-35, 35].map(r => (
        <g key={r} transform={`rotate(${r} 50 50)`}>
          <circle cx="20" cy="43" r="8" fill="#FFF8E7" {...o} />
          <circle cx="20" cy="57" r="8" fill="#FFF8E7" {...o} />
          <circle cx="80" cy="43" r="8" fill="#FFF8E7" {...o} />
          <circle cx="80" cy="57" r="8" fill="#FFF8E7" {...o} />
          <rect x="19" y="43.5" width="62" height="13" fill="#FFF8E7" />
          <path d="M22 43.5 H78 M22 56.5 H78" {...ln} />
        </g>
      ))}
    </g>
  ),
}
