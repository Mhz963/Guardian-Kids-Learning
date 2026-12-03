import type { ArtFn } from './types'

const OUT = '#2B3550'
const S = { stroke: OUT, strokeWidth: 2.5, strokeLinejoin: 'round', strokeLinecap: 'round' } as const
const L = { fill: 'none', ...S } as const
const HI = { fill: '#FFFFFF', stroke: 'none' } as const

/** Simple cute face: two dot eyes with highlights and a small smile. */
function face(cx: number, cy: number, s = 1) {
  const dx = 8 * s
  const r = 3 * s
  return (
    <g>
      <circle cx={cx - dx} cy={cy} r={r} fill={OUT} />
      <circle cx={cx + dx} cy={cy} r={r} fill={OUT} />
      <circle cx={cx - dx + r * 0.35} cy={cy - r * 0.35} r={r * 0.35} {...HI} />
      <circle cx={cx + dx + r * 0.35} cy={cy - r * 0.35} r={r * 0.35} {...HI} />
      <path d={`M${cx - 5 * s} ${cy + 5 * s} Q${cx} ${cy + 10 * s} ${cx + 5 * s} ${cy + 5 * s}`} {...L} />
    </g>
  )
}

export const FOOD: Record<string, ArtFn> = {
  apple: () => (
    <g>
      <path d="M48 30 Q46 18 51 8 L56.5 10 Q52 19 53 30 Z" fill="#8B5A3C" {...S} />
      <path d="M50 30 C38 20 13 23 13 52 C13 76 32 93 50 86 C68 93 87 76 87 52 C87 23 62 20 50 30 Z" fill="#F25C54" {...S} />
      <path d="M55 21 Q64 6 81 11 Q73 27 55 21 Z" fill="#7ED67A" {...S} />
      <path d="M58 19 Q66 15 74 14" {...L} />
      <ellipse cx="27" cy="46" rx="3.5" ry="7" transform="rotate(20 27 46)" {...HI} />
      {face(50, 58)}
    </g>
  ),
  banana: () => (
    <g>
      <path d="M23 24 L21 11 Q21 7 25 7 L29 7.5 Q32.5 8.5 32 12 L32.5 24 Z" fill="#8B6B3C" {...S} />
      <path d="M21 22 C6 60 36 96 86 79 Q93 75 88 70 C58 72 36 56 34 22 Z" fill="#FFE066" {...S} />
      <path d="M86 71 Q92 74 87 78.5 Z" fill={OUT} {...S} />
      <path d="M27 32 C25 50 31 64 44 73" {...L} strokeWidth={2} opacity={0.35} />
      {face(41, 59, 0.8)}
    </g>
  ),
  mango: () => (
    <g transform="rotate(28 50 52)">
      <path d="M47 14 Q45 6 49 2 L54 4 Q50 8 52 14 Z" fill="#8B5A3C" {...S} />
      <path d="M52 10 Q59 0 72 2 Q65 14 52 10 Z" fill="#7ED67A" {...S} />
      <path d="M50 12 C73 12 83 36 81 58 C79 80 65 94 48 94 C30 94 19 82 21 66 C23 54 32 48 32 36 C32 22 38 12 50 12 Z" fill="#FFB02E" {...S} />
      <path d="M50 12 C62 12 70 18 75 28 C66 24 56 24 46 28 C40 30 34 34 32 36 C32 22 38 12 50 12 Z" fill="#9BD86A" {...S} />
      <ellipse cx="70" cy="50" rx="3.5" ry="8" {...HI} />
      {face(54, 60)}
    </g>
  ),
  orange: () => (
    <g>
      <path d="M47 22 L47 12 Q50 10 53 12 L53 22 Z" fill="#8B5A3C" {...S} />
      <path d="M52 17 Q64 3 80 10 Q68 25 52 17 Z" fill="#7ED67A" {...S} />
      <circle cx="50" cy="56" r="36" fill="#FFA53D" {...S} />
      <ellipse cx="28" cy="46" rx="3.5" ry="7" transform="rotate(25 28 46)" {...HI} />
      <circle cx="70" cy="74" r="1.2" fill={OUT} />
      <circle cx="76" cy="66" r="1.2" fill={OUT} />
      <circle cx="26" cy="68" r="1.2" fill={OUT} />
      {face(50, 58)}
    </g>
  ),
  grapes: () => (
    <g>
      <path d="M49 26 Q49 16 54 8" {...L} strokeWidth={3.5} />
      <path d="M54 14 Q68 2 84 10 Q70 24 54 14 Z" fill="#7ED67A" {...S} />
      <circle cx="50" cy="78" r="12" fill="#9B6BD6" {...S} />
      <circle cx="37" cy="58" r="12" fill="#9B6BD6" {...S} />
      <circle cx="63" cy="58" r="12" fill="#9B6BD6" {...S} />
      <circle cx="25" cy="38" r="12" fill="#9B6BD6" {...S} />
      <circle cx="50" cy="38" r="12" fill="#9B6BD6" {...S} />
      <circle cx="75" cy="38" r="12" fill="#9B6BD6" {...S} />
      <circle cx="21" cy="34" r="2.5" {...HI} />
      <circle cx="46" cy="34" r="2.5" {...HI} />
      <circle cx="71" cy="34" r="2.5" {...HI} />
      <circle cx="33" cy="54" r="2.5" {...HI} />
      <circle cx="59" cy="54" r="2.5" {...HI} />
      {face(50, 78, 0.7)}
    </g>
  ),
  strawberry: () => (
    <g>
      <path d="M50 90 C30 82 13 58 16 40 C19 26 38 25 50 30 C62 25 81 26 84 40 C87 58 70 82 50 90 Z" fill="#FF5A5F" {...S} />
      <path d="M50 34 L33 31 L41 24 L32 16 L45 19 L50 9 L55 19 L68 16 L59 24 L67 31 Z" fill="#6CC24A" {...S} />
      <path d="M50 12 Q50 6 53 3" {...L} />
      <ellipse cx="28" cy="47" rx="1.3" ry="2" fill={OUT} />
      <ellipse cx="72" cy="47" rx="1.3" ry="2" fill={OUT} />
      <ellipse cx="26" cy="59" rx="1.3" ry="2" fill={OUT} />
      <ellipse cx="74" cy="59" rx="1.3" ry="2" fill={OUT} />
      <ellipse cx="36" cy="75" rx="1.3" ry="2" fill={OUT} />
      <ellipse cx="64" cy="75" rx="1.3" ry="2" fill={OUT} />
      <ellipse cx="50" cy="81" rx="1.3" ry="2" fill={OUT} />
      <ellipse cx="38" cy="41" rx="1.3" ry="2" fill={OUT} />
      <ellipse cx="62" cy="41" rx="1.3" ry="2" fill={OUT} />
      {face(50, 56)}
    </g>
  ),
  watermelon: () => (
    <g>
      <path d="M4 27 A46 46 0 0 0 96 27 Z" fill="#4CAF50" {...S} />
      <path d="M10 27 A40 40 0 0 0 90 27 Z" fill="#E4F7CF" {...S} />
      <path d="M15 27 A35 35 0 0 0 85 27 Z" fill="#FF6B6B" {...S} />
      <ellipse cx="25" cy="36" rx="1.8" ry="2.8" fill={OUT} />
      <ellipse cx="75" cy="36" rx="1.8" ry="2.8" fill={OUT} />
      <ellipse cx="30" cy="50" rx="1.8" ry="2.8" fill={OUT} />
      <ellipse cx="70" cy="50" rx="1.8" ry="2.8" fill={OUT} />
      <ellipse cx="40" cy="58" rx="1.8" ry="2.8" fill={OUT} />
      <ellipse cx="60" cy="58" rx="1.8" ry="2.8" fill={OUT} />
      {face(50, 39)}
    </g>
  ),
  pineapple: () => (
    <g>
      <path d="M40 38 Q28 24 20 12 Q36 16 48 32 Z" fill="#4CAF50" {...S} />
      <path d="M60 38 Q72 24 80 12 Q64 16 52 32 Z" fill="#4CAF50" {...S} />
      <path d="M43 36 Q44 16 50 4 Q56 16 57 36 Z" fill="#6CC24A" {...S} />
      <ellipse cx="50" cy="65" rx="28" ry="29" fill="#FFC93C" {...S} />
      <polyline points="33,48 38,53 43,48" {...L} />
      <polyline points="45,44 50,49 55,44" {...L} />
      <polyline points="57,48 62,53 67,48" {...L} />
      <polyline points="34,82 39,87 44,82" {...L} />
      <polyline points="56,82 61,87 66,82" {...L} />
      {face(50, 66)}
    </g>
  ),
  pear: () => (
    <g>
      <path d="M49 16 Q48 8 52 4 L56 6 Q52 10 53 16 Z" fill="#8B5A3C" {...S} />
      <path d="M54 11 Q64 0 78 6 Q68 18 54 11 Z" fill="#6CC24A" {...S} />
      <path d="M50 14 C58 14 61 24 62 34 C64 44 83 52 83 70 C83 87 67 93 50 93 C33 93 17 87 17 70 C17 52 36 44 38 34 C39 24 42 14 50 14 Z" fill="#C5E063" {...S} />
      <ellipse cx="29" cy="66" rx="3.5" ry="7" transform="rotate(15 29 66)" {...HI} />
      {face(50, 68)}
    </g>
  ),
  cherry: () => (
    <g>
      <path d="M31 56 C33 38 46 22 58 14" {...L} strokeWidth={3.5} />
      <path d="M68 50 C67 36 62 24 58 14" {...L} strokeWidth={3.5} />
      <path d="M58 14 Q70 1 86 9 Q73 23 58 14 Z" fill="#6CC24A" {...S} />
      <circle cx="31" cy="71" r="18" fill="#E84855" {...S} />
      <circle cx="69" cy="66" r="18" fill="#E84855" {...S} />
      <ellipse cx="21" cy="64" rx="2.5" ry="4.5" transform="rotate(25 21 64)" {...HI} />
      <ellipse cx="59" cy="59" rx="2.5" ry="4.5" transform="rotate(25 59 59)" {...HI} />
      {face(31, 73, 0.7)}
      {face(69, 68, 0.7)}
    </g>
  ),
  lemon: () => (
    <g>
      <path d="M50 28 Q58 11 76 12 Q69 27 50 28 Z" fill="#6CC24A" {...S} />
      <path d="M10 55 Q14 47 21 45 C29 24 71 24 79 45 Q86 47 90 55 Q86 63 79 65 C71 86 29 86 21 65 Q14 63 10 55 Z" fill="#FFE45C" {...S} />
      <ellipse cx="32" cy="42" rx="3" ry="6" transform="rotate(50 32 42)" {...HI} />
      {face(50, 55)}
    </g>
  ),
  pomegranate: () => (
    <g>
      <path d="M38 32 L35 13 L43 20 L50 9 L57 20 L65 13 L62 32 Z" fill="#C92E3E" {...S} />
      <circle cx="50" cy="59" r="33" fill="#E63E4E" {...S} />
      <ellipse cx="30" cy="48" rx="3.5" ry="7" transform="rotate(25 30 48)" {...HI} />
      {face(50, 60)}
    </g>
  ),
  coconut: () => (
    <g>
      <circle cx="62" cy="34" r="24" fill="#8B5A3C" {...S} />
      <path d="M50 18 Q54 22 52 28" {...L} />
      <path d="M70 16 Q74 22 72 26" {...L} />
      <path d="M76 36 Q80 40 78 46" {...L} />
      <path d="M12 58 C12 82 30 94 50 94 C70 94 88 82 88 58 Z" fill="#8B5A3C" {...S} />
      <ellipse cx="50" cy="58" rx="38" ry="9" fill="#FFFDF5" {...S} />
      <ellipse cx="50" cy="58.5" rx="29" ry="5.5" fill="#F3EBD6" {...S} />
      {face(50, 75)}
    </g>
  ),
  carrot: () => (
    <g>
      <path d="M50 32 C40 24 34 14 36 4 C46 10 51 20 50 32 Z" fill="#4CAF50" {...S} />
      <path d="M50 32 C50 20 55 10 64 5 C65 16 60 26 50 32 Z" fill="#6CC24A" {...S} />
      <path d="M50 32 C40 30 27 24 22 15 C35 15 46 22 50 32 Z" fill="#6CC24A" {...S} />
      <path d="M27 34 Q50 22 73 34 Q65 66 50 95 Q35 66 27 34 Z" fill="#FF9233" {...S} />
      <path d="M38 62 h6" {...L} />
      <path d="M57 70 h6" {...L} />
      <path d="M44 80 h5" {...L} />
      <path d="M33 47 h4" {...L} />
      {face(50, 46)}
    </g>
  ),
  potato: () => (
    <g>
      <path d="M14 54 C10 32 34 20 54 24 C76 26 92 40 87 62 C83 80 62 87 42 83 C24 80 16 68 14 54 Z" fill="#D9A66B" {...S} />
      <circle cx="26" cy="44" r="1.6" fill={OUT} />
      <circle cx="74" cy="72" r="1.6" fill={OUT} />
      <circle cx="68" cy="34" r="1.6" fill={OUT} />
      <circle cx="30" cy="70" r="1.6" fill={OUT} />
      <circle cx="80" cy="50" r="1.6" fill={OUT} />
      {face(52, 54)}
    </g>
  ),
  tomato: () => (
    <g>
      <path d="M50 28 C76 22 92 40 90 60 C88 82 69 92 50 92 C31 92 12 82 10 60 C8 40 24 22 50 28 Z" fill="#F2493B" {...S} />
      <path d="M50 33 L35 36 L41 28 L31 21 L45 23 L50 15 L55 23 L69 21 L59 28 L65 36 Z" fill="#4CAF50" {...S} />
      <path d="M48 22 L47 10 Q50 8 53 10 L52 22 Z" fill="#4CAF50" {...S} />
      <ellipse cx="25" cy="50" rx="3.5" ry="7" transform="rotate(25 25 50)" {...HI} />
      {face(50, 62)}
    </g>
  ),
  onion: () => (
    <g>
      <path d="M44 90 L40 96" {...L} />
      <path d="M50 91 L50 97" {...L} />
      <path d="M56 90 L60 96" {...L} />
      <path d="M50 8 C53 20 60 27 72 35 C87 45 89 70 75 82 C63 92 37 92 25 82 C11 70 13 45 28 35 C40 27 47 20 50 8 Z" fill="#C77DBA" {...S} />
      <path d="M50 8 C48 4 46 3 43 3" {...L} />
      <path d="M38 38 C29 52 29 72 37 85" {...L} />
      <path d="M62 38 C71 52 71 72 63 85" {...L} />
      {face(50, 62)}
    </g>
  ),
  peas: () => (
    <g transform="rotate(-12 50 55)">
      <path d="M88 40 Q96 34 94 26" {...L} strokeWidth={3} />
      <path d="M6 48 C22 32 76 26 90 40 C84 66 22 74 6 48 Z" fill="#4CAF50" {...S} />
      <circle cx="27" cy="50" r="10.5" fill="#9BE06A" {...S} />
      <circle cx="49" cy="47" r="10.5" fill="#9BE06A" {...S} />
      <circle cx="71" cy="44" r="10.5" fill="#9BE06A" {...S} />
      <path d="M6 48 C24 64 72 62 90 40 C86 76 20 80 6 48 Z" fill="#6CC24A" {...S} />
      {face(27, 49, 0.45)}
      {face(49, 46, 0.45)}
      {face(71, 43, 0.45)}
    </g>
  ),
  corn: () => (
    <g>
      <path d="M50 6 C66 6 73 30 73 50 C73 70 63 88 50 88 C37 88 27 70 27 50 C27 30 34 6 50 6 Z" fill="#FFD84D" {...S} />
      <path d="M41 16 Q50 18 59 16 M37 24 Q50 27 63 24 M29 54 Q50 58 71 54 M30 64 Q50 68 70 64" {...L} strokeWidth={2} />
      <path d="M50 94 C28 92 14 74 15 44 C26 58 40 70 50 94 Z" fill="#6CC24A" {...S} />
      <path d="M50 94 C72 92 86 74 85 44 C74 58 60 70 50 94 Z" fill="#4CAF50" {...S} />
      {face(50, 37)}
    </g>
  ),
  cucumber: () => (
    <g>
      <rect x="6" y="28" width="74" height="30" rx="15" transform="rotate(-35 43 43)" fill="#5DBB63" {...S} />
      <path d="M22 50 l2 -1" {...L} />
      <path d="M58 26 l2 -1" {...L} />
      <path d="M36 58 l2 -1" {...L} />
      <path d="M68 36 l2 -1" {...L} />
      <circle cx="74" cy="74" r="17" fill="#4CAF50" {...S} />
      <circle cx="74" cy="74" r="13" fill="#D8F5C0" {...S} />
      <circle cx="74" cy="68" r="1.4" fill={OUT} />
      <circle cx="79.5" cy="77" r="1.4" fill={OUT} />
      <circle cx="68.5" cy="77" r="1.4" fill={OUT} />
      <g transform="rotate(-35 43 43)">{face(43, 42)}</g>
    </g>
  ),
  pumpkin: () => (
    <g>
      <path d="M47 28 Q45 15 51 8 L57 11 Q53 18 54 28 Z" fill="#7A9A3A" {...S} />
      <ellipse cx="31" cy="61" rx="22" ry="28" fill="#FF9A3C" {...S} />
      <ellipse cx="69" cy="61" rx="22" ry="28" fill="#FF9A3C" {...S} />
      <ellipse cx="50" cy="61" rx="22" ry="31" fill="#FFAA4D" {...S} />
      <path d="M57 14 Q70 6 74 18" {...L} />
      {face(50, 60)}
    </g>
  ),
  egg: () => (
    <g>
      <path d="M50 8 C72 8 85 44 85 62 C85 81 70 93 50 93 C30 93 15 81 15 62 C15 44 28 8 50 8 Z" fill="#FFF3DC" {...S} />
      <ellipse cx="32" cy="42" rx="4" ry="8" transform="rotate(20 32 42)" {...HI} />
      {face(50, 60)}
    </g>
  ),
  milk: () => (
    <g>
      <path d="M38 18 H62 V24 C62 30 74 34 74 46 V86 Q74 93 67 93 H33 Q26 93 26 86 V46 C26 34 38 30 38 24 Z" fill="#FFFFFF" {...S} />
      <rect x="35" y="6" width="30" height="13" rx="4" fill="#3FA3DD" {...S} />
      <rect x="26" y="50" width="48" height="30" fill="#7EC8F2" {...S} />
      <path d="M32 40 V84" {...L} stroke="#C9D6E3" strokeWidth={3} />
      {face(50, 63, 0.9)}
    </g>
  ),
  bread: () => (
    <g>
      <path d="M20 46 C6 40 10 14 34 14 H66 C90 14 94 40 80 46 V84 Q80 91 73 91 H27 Q20 91 20 84 Z" fill="#D9954A" {...S} />
      <path d="M27 47 C17 43 19 22 36 22 H64 C81 22 83 43 73 47 V80 Q73 84 69 84 H31 Q27 84 27 80 Z" fill="#FFE3A8" {...S} />
      {face(50, 54)}
    </g>
  ),
  jam: () => (
    <g>
      <rect x="22" y="28" width="56" height="64" rx="13" fill="#E8445A" {...S} />
      <path d="M24 12 H76 L80 26 Q80 30 76 30 H24 Q20 30 20 26 Z" fill="#FF8A80" {...S} />
      <path d="M28 12 L26 30 M40 12 L39 30 M52 12 V30 M64 12 L65 30" {...L} strokeWidth={1.8} />
      <rect x="30" y="48" width="40" height="28" rx="6" fill="#FFF8EC" {...S} />
      <path d="M28 40 V60" {...L} stroke="#FFFFFF" strokeWidth={3.5} />
      {face(50, 60, 0.85)}
    </g>
  ),
  cake: () => (
    <g>
      <ellipse cx="50" cy="88" rx="44" ry="7" fill="#7EC8F2" {...S} />
      <rect x="14" y="48" width="72" height="38" rx="7" fill="#FFC9A8" {...S} />
      <path d="M14 58 V55 Q14 48 21 48 H79 Q86 48 86 55 V60 Q80 70 74 61 Q68 70 62 61 Q56 70 50 61 Q44 70 38 61 Q32 70 26 61 Q20 70 14 58 Z" fill="#FF9FB2" {...S} />
      <rect x="28" y="28" width="8" height="20" rx="2" fill="#7EC8F2" {...S} />
      <rect x="46" y="28" width="8" height="20" rx="2" fill="#C7B3F5" {...S} />
      <rect x="64" y="28" width="8" height="20" rx="2" fill="#8FDCC2" {...S} />
      <path d="M32 26 C27 21 30 15 32 11 C34 15 37 21 32 26 Z" fill="#FFD966" {...S} />
      <path d="M50 26 C45 21 48 15 50 11 C52 15 55 21 50 26 Z" fill="#FFD966" {...S} />
      <path d="M68 26 C63 21 66 15 68 11 C70 15 73 21 68 26 Z" fill="#FFD966" {...S} />
      {face(50, 74)}
    </g>
  ),
  honey: () => (
    <g>
      <polygon points="63.55,29.27 81.55,7.27 78.45,4.73 60.45,26.73" fill="#8B5A3C" {...S} />
      <path d="M22 38 C8 58 16 92 50 92 C84 92 92 58 78 38 Z" fill="#E8A33D" {...S} />
      <rect x="20" y="26" width="60" height="14" rx="6" fill="#C98A3A" {...S} />
      <path d="M22 34 H78 V40 Q75 50 72 41 Q69 46 66 41 Q60 56 54 41 Q50 46 46 41 Q40 52 34 41 Q30 46 26 41 Q24 38 22 40 Z" fill="#FFC83D" {...S} />
      <ellipse cx="28" cy="62" rx="3.5" ry="8" transform="rotate(15 28 62)" {...HI} />
      {face(52, 68)}
    </g>
  ),
  rice: () => (
    <g>
      <path d="M14 54 C14 32 34 22 50 24 C66 22 86 32 86 54 Z" fill="#FFFDF5" {...S} />
      <path d="M36 36 l3 -1 M52 32 l3 1 M64 40 l3 -1 M44 46 l3 0 M28 46 l2 -2 M72 48 l2 2 M58 48 l3 -1 M46 38 l2 -2" {...L} strokeWidth={2} />
      <path d="M8 52 H92 C90 76 72 88 50 88 C28 88 10 76 8 52 Z" fill="#7EC8F2" {...S} />
      <path d="M38 88 H62 L60 94 H40 Z" fill="#3FA3DD" {...S} />
      {face(50, 66)}
    </g>
  ),
  plate: () => (
    <g>
      <circle cx="50" cy="50" r="42" fill="#DFF1FB" {...S} />
      <circle cx="50" cy="50" r="30" fill="#FFFFFF" {...S} />
      <circle cx="50" cy="14" r="2.5" fill="#3FA3DD" stroke="none" />
      <circle cx="50" cy="86" r="2.5" fill="#3FA3DD" stroke="none" />
      <circle cx="14" cy="50" r="2.5" fill="#3FA3DD" stroke="none" />
      <circle cx="86" cy="50" r="2.5" fill="#3FA3DD" stroke="none" />
      <circle cx="24.5" cy="24.5" r="2.5" fill="#3FA3DD" stroke="none" />
      <circle cx="75.5" cy="24.5" r="2.5" fill="#3FA3DD" stroke="none" />
      <circle cx="24.5" cy="75.5" r="2.5" fill="#3FA3DD" stroke="none" />
      <circle cx="75.5" cy="75.5" r="2.5" fill="#3FA3DD" stroke="none" />
      <path d="M32 40 A20 20 0 0 1 44 30" {...L} stroke="#C9D6E3" strokeWidth={3} />
    </g>
  ),
  icecream: () => (
    <g>
      <path d="M28 50 L50 95 L72 50 Z" fill="#E8A65A" {...S} />
      <path d="M36 58 L58 80 M48 54 L64 68 M40 76 L60 58 M34 64 L50 52" {...L} strokeWidth={2} />
      <circle cx="50" cy="28" r="16" fill="#8FDCC2" {...S} />
      <path d="M26 52 C18 46 20 30 34 32 C40 26 60 26 66 32 C80 30 82 46 74 52 Q72 58 68 54 Q64 60 60 54 Q54 62 48 54 Q42 60 38 54 Q32 58 30 54 Q28 56 26 52 Z" fill="#FF9FB2" {...S} />
      <circle cx="58" cy="11" r="5" fill="#E84855" {...S} />
      <path d="M58 6 Q60 2 64 1" {...L} />
      {face(50, 43, 0.85)}
    </g>
  ),
}
