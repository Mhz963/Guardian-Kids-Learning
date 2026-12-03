import type { ArtFn } from './types'

/* More animals for My World, drawn in the same style as animals.tsx. */
const L = '#2B3550'
const o = { stroke: L, strokeWidth: 2.5, strokeLinejoin: 'round', strokeLinecap: 'round' } as const
const ln = { fill: 'none', stroke: L, strokeWidth: 2.5, strokeLinejoin: 'round', strokeLinecap: 'round' } as const
const eye = (x: number, y: number, r = 3.3) => (
  <g>
    <circle cx={x} cy={y} r={r} fill={L} />
    <circle cx={x + r * 0.35} cy={y - r * 0.38} r={r * 0.36} fill="#FFFFFF" stroke="none" />
  </g>
)
const cheek = (x: number, y: number, r = 4) => <ellipse cx={x} cy={y} rx={r} ry={r * 0.65} fill="#FF9FAE" stroke="none" />
const smile = (x: number, y: number, w = 6) => <path d={`M${x - w / 2} ${y} Q${x} ${y + w * 0.6} ${x + w / 2} ${y}`} {...ln} strokeWidth={2} />

export const ANIMALS2: Record<string, ArtFn> = {
  donkey: () => (
    <g>
      <rect x="32" y="66" width="9" height="26" rx="4" fill="#A9A9B8" {...o} />
      <rect x="66" y="66" width="9" height="26" rx="4" fill="#A9A9B8" {...o} />
      <path d="M84 56 Q94 62 90 78" {...ln} />
      <ellipse cx="58" cy="60" rx="28" ry="15" fill="#B9B9C8" {...o} />
      <path d="M40 56 L28 34 L42 30 L50 52 Z" fill="#B9B9C8" {...o} />
      <path d="M20 22 L14 2 L27 17 Z" fill="#B9B9C8" {...o} />
      <path d="M30 19 L36 1 L38 19 Z" fill="#B9B9C8" {...o} />
      <ellipse cx="28" cy="30" rx="13" ry="12" fill="#B9B9C8" {...o} />
      <ellipse cx="20" cy="40" rx="10" ry="7" fill="#E3E3EC" {...o} />
      {eye(30, 27, 2.8)}
      <circle cx="16" cy="39" r="1.3" fill={L} />
      <path d="M44 33 L52 30 M47 41 L56 38" {...ln} strokeWidth={2} />
    </g>
  ),
  buffalo: () => (
    <g>
      <rect x="40" y="66" width="10" height="24" rx="4" fill="#4A4E5C" {...o} />
      <rect x="72" y="66" width="10" height="24" rx="4" fill="#4A4E5C" {...o} />
      <path d="M90 54 Q96 64 92 74" {...ln} />
      <ellipse cx="62" cy="56" rx="30" ry="18" fill="#5B5F6E" {...o} />
      <path d="M14 34 Q2 26 8 14 Q14 24 22 28" fill="#E8E1CF" {...o} />
      <path d="M46 34 Q58 26 52 14 Q46 24 38 28" fill="#E8E1CF" {...o} />
      <circle cx="30" cy="44" r="16" fill="#6B6F7E" {...o} />
      <ellipse cx="30" cy="56" rx="12" ry="8" fill="#9A9FB0" {...o} />
      {eye(24, 41, 2.8)}
      {eye(36, 41, 2.8)}
      <circle cx="26" cy="56" r="1.5" fill={L} />
      <circle cx="34" cy="56" r="1.5" fill={L} />
    </g>
  ),
  chick: () => (
    <g>
      <path d="M40 84 L36 94 M40 84 L42 94 M60 84 L58 94 M60 84 L64 94" {...ln} stroke="#E8912D" />
      <circle cx="50" cy="64" r="24" fill="#FFD966" {...o} />
      <path d="M30 62 Q22 70 30 76 Q38 74 38 66 Z" fill="#FFC93C" {...o} />
      <circle cx="50" cy="34" r="17" fill="#FFD966" {...o} />
      <path d="M46 18 Q48 10 52 16 Q54 9 56 18" {...ln} />
      {eye(44, 32, 3)}
      {eye(57, 32, 3)}
      <path d="M47 39 L54 39 L50.5 45 Z" fill="#FF9500" {...o} strokeWidth={2} />
      {cheek(40, 40, 3)}
      {cheek(61, 40, 3)}
    </g>
  ),
  squirrel: () => (
    <g>
      <path d="M60 86 Q94 80 88 46 Q84 18 62 22 Q78 32 72 48 Q66 64 60 86 Z" fill="#C0743A" {...o} />
      <path d="M70 34 Q80 44 74 60" {...ln} strokeWidth={2} />
      <ellipse cx="44" cy="68" rx="17" ry="20" fill="#D98C4A" {...o} />
      <ellipse cx="42" cy="72" rx="9" ry="13" fill="#F5D7B0" {...o} />
      <path d="M30 26 L32 14 L40 24 Z" fill="#D98C4A" {...o} />
      <path d="M46 24 L52 14 L54 26 Z" fill="#D98C4A" {...o} />
      <circle cx="40" cy="38" r="14" fill="#D98C4A" {...o} />
      {eye(36, 36, 2.8)}
      {eye(46, 36, 2.8)}
      <circle cx="41" cy="43" r="1.8" fill={L} />
      <ellipse cx="34" cy="62" rx="6" ry="7" fill="#A0602E" {...o} />
      <path d="M30 57 L38 57" {...ln} strokeWidth={2} />
    </g>
  ),
  panda: () => (
    <g>
      <ellipse cx="50" cy="72" rx="28" ry="22" fill="#FFFFFF" {...o} />
      <ellipse cx="26" cy="76" rx="9" ry="12" fill={L} {...o} />
      <ellipse cx="74" cy="76" rx="9" ry="12" fill={L} {...o} />
      <ellipse cx="38" cy="92" rx="10" ry="6" fill={L} {...o} />
      <ellipse cx="62" cy="92" rx="10" ry="6" fill={L} {...o} />
      <circle cx="30" cy="20" r="9" fill={L} {...o} />
      <circle cx="70" cy="20" r="9" fill={L} {...o} />
      <circle cx="50" cy="38" r="24" fill="#FFFFFF" {...o} />
      <ellipse cx="40" cy="37" rx="7" ry="9" fill={L} transform="rotate(25 40 37)" />
      <ellipse cx="60" cy="37" rx="7" ry="9" fill={L} transform="rotate(-25 60 37)" />
      <circle cx="41" cy="36" r="2.4" fill="#FFFFFF" />
      <circle cx="59" cy="36" r="2.4" fill="#FFFFFF" />
      <ellipse cx="50" cy="47" rx="4" ry="3" fill={L} />
      {smile(50, 51, 7)}
      {cheek(34, 49, 3)}
      {cheek(66, 49, 3)}
    </g>
  ),
  hippo: () => (
    <g>
      <rect x="22" y="68" width="12" height="20" rx="5" fill="#A592C9" {...o} />
      <rect x="66" y="68" width="12" height="20" rx="5" fill="#A592C9" {...o} />
      <ellipse cx="50" cy="62" rx="38" ry="22" fill="#B3A3D6" {...o} />
      <circle cx="30" cy="24" r="6" fill="#B3A3D6" {...o} />
      <circle cx="70" cy="24" r="6" fill="#B3A3D6" {...o} />
      <ellipse cx="50" cy="38" rx="24" ry="16" fill="#B3A3D6" {...o} />
      <ellipse cx="50" cy="52" rx="28" ry="14" fill="#C9BCE6" {...o} />
      {eye(40, 32, 3)}
      {eye(60, 32, 3)}
      <ellipse cx="42" cy="48" rx="2.5" ry="3.5" fill={L} />
      <ellipse cx="58" cy="48" rx="2.5" ry="3.5" fill={L} />
      <path d="M36 58 Q50 64 64 58" {...ln} strokeWidth={2} />
      {cheek(28, 52, 4)}
      {cheek(72, 52, 4)}
    </g>
  ),
  rhino: () => (
    <g>
      <rect x="36" y="66" width="11" height="24" rx="4" fill="#8E95A6" {...o} />
      <rect x="70" y="66" width="11" height="24" rx="4" fill="#8E95A6" {...o} />
      <path d="M92 54 Q97 60 93 66" {...ln} />
      <ellipse cx="62" cy="56" rx="31" ry="19" fill="#A3AABB" {...o} />
      <path d="M40 30 L44 18 L50 30 Z" fill="#A3AABB" {...o} />
      <path d="M12 50 Q8 34 26 32 Q44 30 46 48 Q46 64 28 64 Q14 64 12 50 Z" fill="#A3AABB" {...o} />
      <path d="M14 42 L4 24 L22 36 Z" fill="#EDE6D4" {...o} />
      <path d="M24 36 L22 26 L30 34 Z" fill="#EDE6D4" {...o} />
      {eye(34, 42, 2.8)}
      <circle cx="16" cy="54" r="1.4" fill={L} />
      <path d="M18 60 Q24 62 30 59" {...ln} strokeWidth={2} />
    </g>
  ),
  kangaroo: () => (
    <g>
      <path d="M58 80 Q84 82 96 94 Q76 92 56 90 Z" fill="#C98A52" {...o} />
      <path d="M36 92 L58 92 L56 84 L40 84 Z" fill="#C98A52" {...o} />
      <ellipse cx="50" cy="64" rx="17" ry="24" fill="#D99B62" {...o} />
      <ellipse cx="48" cy="70" rx="10" ry="12" fill="#F2D2A8" {...o} />
      <path d="M40 70 Q48 76 56 70" {...ln} strokeWidth={2} />
      <path d="M38 52 Q30 58 34 64 M44 50 Q38 58 42 62" {...ln} strokeWidth={2} />
      <path d="M38 22 L36 4 L46 18 Z" fill="#D99B62" {...o} />
      <path d="M50 20 L56 4 L58 22 Z" fill="#D99B62" {...o} />
      <ellipse cx="46" cy="30" rx="13" ry="12" fill="#D99B62" {...o} />
      <ellipse cx="38" cy="36" rx="8" ry="6" fill="#F2D2A8" {...o} />
      {eye(48, 27, 2.8)}
      <circle cx="33" cy="35" r="1.6" fill={L} />
    </g>
  ),
  crocodile: () => (
    <g>
      <path d="M22 70 L20 80 M38 72 L36 82 M64 72 L66 82 M80 70 L82 80" {...ln} strokeWidth={5} stroke="#3E8E4A" />
      <path d="M4 56 Q4 46 20 46 L44 44 Q50 40 56 44 L76 48 Q90 50 98 62 Q86 58 76 64 Q58 72 32 70 L18 68 Q4 66 4 56 Z" fill="#5FB86A" {...o} />
      <path d="M4 56 L30 58" {...ln} strokeWidth={2} />
      <path d="M8 58 L10 62 L12 58 M15 58 L17 62 L19 58 M22 58 L24 62 L26 58" fill="#FFFFFF" {...o} strokeWidth={1.5} />
      <circle cx="30" cy="42" r="6" fill="#5FB86A" {...o} />
      {eye(31, 42, 2.6)}
      <path d="M48 50 L52 46 L56 50 M60 52 L64 48 L68 52 M72 54 L76 50 L80 55" {...ln} strokeWidth={2} />
      <circle cx="7" cy="52" r="1.2" fill={L} />
    </g>
  ),
  koala: () => (
    <g>
      <ellipse cx="50" cy="78" rx="24" ry="18" fill="#9EA4B2" {...o} />
      <circle cx="22" cy="30" r="15" fill="#9EA4B2" {...o} />
      <circle cx="78" cy="30" r="15" fill="#9EA4B2" {...o} />
      <circle cx="22" cy="30" r="8" fill="#F2DDE4" stroke="none" />
      <circle cx="78" cy="30" r="8" fill="#F2DDE4" stroke="none" />
      <circle cx="50" cy="44" r="24" fill="#B1B7C4" {...o} />
      {eye(40, 40, 3)}
      {eye(60, 40, 3)}
      <ellipse cx="50" cy="50" rx="6" ry="8" fill={L} />
      <ellipse cx="48.5" cy="46" rx="1.6" ry="2.2" fill="#FFFFFF" />
      {cheek(36, 52, 3.5)}
      {cheek(64, 52, 3.5)}
      <ellipse cx="50" cy="80" rx="12" ry="10" fill="#E6E8EE" {...o} />
    </g>
  ),
  night_bat: () => (
    <g>
      <path d="M50 46 Q34 30 8 34 Q14 40 12 46 Q20 44 22 52 Q30 48 34 56 Q40 50 50 56 Z" fill="#6B5B95" {...o} />
      <path d="M50 46 Q66 30 92 34 Q86 40 88 46 Q80 44 78 52 Q70 48 66 56 Q60 50 50 56 Z" fill="#6B5B95" {...o} />
      <path d="M40 34 L38 20 L46 30 Z M60 34 L62 20 L54 30 Z" fill="#7E6EAA" {...o} />
      <ellipse cx="50" cy="50" rx="12" ry="16" fill="#7E6EAA" {...o} />
      {eye(45, 42, 2.6)}
      {eye(55, 42, 2.6)}
      <path d="M46 50 L47 54 L48 50 M52 50 L53 54 L54 50" fill="#FFFFFF" {...o} strokeWidth={1.2} />
      {smile(50, 49, 8)}
      <path d="M44 64 L42 72 M56 64 L58 72" {...ln} />
    </g>
  ),
  eagle: () => (
    <g>
      <path d="M44 56 Q20 40 4 48 Q18 52 16 58 Q28 56 30 64 Q38 60 44 66 Z" fill="#8A5A34" {...o} />
      <path d="M56 56 Q80 40 96 48 Q82 52 84 58 Q72 56 70 64 Q62 60 56 66 Z" fill="#8A5A34" {...o} />
      <path d="M42 84 L38 94 L46 90 L50 96 L54 90 L62 94 L58 84 Z" fill="#FFFFFF" {...o} />
      <ellipse cx="50" cy="66" rx="14" ry="20" fill="#9C6A40" {...o} />
      <path d="M44 88 L42 94 M56 88 L58 94" {...ln} stroke="#E8A21F" />
      <circle cx="50" cy="36" r="15" fill="#FFFFFF" {...o} />
      {eye(45, 33, 3)}
      {eye(57, 33, 3)}
      <path d="M44 33 L50 31 M56 31 L62 33" {...ln} strokeWidth={2} />
      <path d="M46 40 Q50 38 56 40 Q58 46 52 50 Q52 44 46 42 Z" fill="#FFC93C" {...o} />
    </g>
  ),
  penguin: () => (
    <g>
      <path d="M36 90 L30 96 L44 96 Z M64 90 L70 96 L56 96 Z" fill="#FF9500" {...o} />
      <ellipse cx="50" cy="58" rx="26" ry="36" fill="#2B3550" {...o} />
      <path d="M24 52 Q12 66 22 78" fill="#2B3550" {...o} />
      <path d="M76 52 Q88 66 78 78" fill="#2B3550" {...o} />
      <ellipse cx="50" cy="66" rx="17" ry="26" fill="#FFFFFF" {...o} />
      <path d="M34 38 Q50 50 66 38 Q66 28 50 26 Q34 28 34 38 Z" fill="#FFFFFF" stroke="none" />
      <circle cx="43" cy="36" r="3" fill={L} />
      <circle cx="57" cy="36" r="3" fill={L} />
      <circle cx="44" cy="35" r="1" fill="#FFFFFF" />
      <circle cx="58" cy="35" r="1" fill="#FFFFFF" />
      <path d="M45 42 L55 42 L50 48 Z" fill="#FF9500" {...o} strokeWidth={2} />
      {cheek(38, 44, 3)}
      {cheek(62, 44, 3)}
    </g>
  ),
  ostrich: () => (
    <g>
      <path d="M48 66 L44 94 M60 66 L64 94" {...ln} strokeWidth={4} stroke="#E8A38A" />
      <path d="M40 94 L48 94 M60 94 L68 94" {...ln} />
      <path d="M22 54 Q24 36 50 38 Q80 38 84 56 Q80 72 52 72 Q26 72 22 54 Z" fill="#4A4E5C" {...o} />
      <path d="M70 44 Q86 40 92 50 Q84 52 80 58" fill="#FFFFFF" {...o} />
      <path d="M30 46 Q24 30 26 14" fill="none" stroke={L} strokeWidth={10} strokeLinecap="round" />
      <path d="M30 46 Q24 30 26 14" fill="none" stroke="#F0B8A2" strokeWidth={5.5} strokeLinecap="round" />
      <ellipse cx="28" cy="12" rx="9" ry="8" fill="#F0B8A2" {...o} />
      {eye(29, 10, 2.6)}
      <path d="M20 12 L10 14 L20 16 Z" fill="#E8A21F" {...o} strokeWidth={2} />
    </g>
  ),
  swan: () => (
    <g>
      <path d="M4 82 Q20 76 36 82 Q52 88 68 82 Q84 76 96 82" {...ln} stroke="#5BB3E8" />
      <path d="M24 70 Q22 52 46 52 Q74 52 86 44 Q86 64 70 74 Q50 80 24 70 Z" fill="#FFFFFF" {...o} />
      <path d="M48 58 Q64 56 72 50" {...ln} strokeWidth={2} />
      <path d="M30 62 Q20 46 26 32 Q32 18 22 16" fill="none" stroke={L} strokeWidth={10} strokeLinecap="round" />
      <path d="M30 62 Q20 46 26 32 Q32 18 22 16" fill="none" stroke="#FFFFFF" strokeWidth={5.5} strokeLinecap="round" />
      <circle cx="22" cy="17" r="7" fill="#FFFFFF" {...o} />
      {eye(22, 15, 2.2)}
      <path d="M16 17 L6 22 L16 21 Z" fill="#FF9500" {...o} strokeWidth={2} />
    </g>
  ),
  flamingo: () => (
    <g>
      <path d="M54 62 L54 94 M54 74 L66 66 L58 64" {...ln} strokeWidth={3} stroke="#F07AA0" />
      <path d="M50 94 L60 94" {...ln} />
      <path d="M32 50 Q34 34 56 36 Q80 38 84 52 Q78 64 56 64 Q36 64 32 50 Z" fill="#FF9EC2" {...o} />
      <path d="M50 46 Q62 44 72 50" {...ln} strokeWidth={2} />
      <path d="M36 44 Q22 30 30 18 Q38 8 30 6" fill="none" stroke={L} strokeWidth={9} strokeLinecap="round" />
      <path d="M36 44 Q22 30 30 18 Q38 8 30 6" fill="none" stroke="#FF9EC2" strokeWidth={4.5} strokeLinecap="round" />
      <circle cx="28" cy="8" r="6" fill="#FF9EC2" {...o} />
      {eye(29, 7, 2)}
      <path d="M22 8 Q16 10 18 18 L22 12 Z" fill={L} stroke={L} strokeWidth={1.5} strokeLinejoin="round" />
    </g>
  ),
  dolphin: () => (
    <g>
      <path d="M4 86 Q20 80 36 86 Q52 92 68 86 Q84 80 96 86" {...ln} stroke="#5BB3E8" />
      <path d="M46 30 L54 16 L60 32 Z" fill="#6FA8DC" {...o} />
      <path d="M12 56 Q20 30 52 30 Q80 30 88 52 L96 44 Q98 58 94 64 L98 76 L86 66 Q74 72 60 66 Q42 72 26 64 Q16 66 6 60 Z" fill="#6FA8DC" {...o} />
      <path d="M14 58 Q30 66 46 64 Q58 62 68 64" fill="none" stroke={L} strokeWidth={2} />
      <path d="M42 62 L48 76 L54 64 Z" fill="#6FA8DC" {...o} />
      {eye(28, 46, 3)}
      {smile(18, 56, 8)}
      {cheek(34, 54, 3)}
    </g>
  ),
  shark: () => (
    <g>
      <path d="M48 28 L58 10 L64 30 Z" fill="#8FA3B8" {...o} />
      <path d="M8 54 Q16 32 50 30 Q76 30 86 46 L96 32 Q96 52 92 56 Q96 64 96 78 L84 62 Q72 76 46 76 Q16 76 8 54 Z" fill="#8FA3B8" {...o} />
      <path d="M12 58 Q30 72 60 70 Q72 68 80 62 Q60 66 40 64 Q24 62 12 58 Z" fill="#FFFFFF" {...o} />
      <path d="M44 64 L50 80 L58 66 Z" fill="#8FA3B8" {...o} />
      <path d="M44 44 L44 52 M48 44 L48 52 M52 44 L52 52" {...ln} strokeWidth={1.8} />
      {eye(28, 46, 3)}
      <path d="M14 58 Q22 64 30 60" {...ln} strokeWidth={2} />
    </g>
  ),
  octopus: () => (
    <g>
      <path d="M22 56 Q10 70 16 84 Q20 76 26 74 M34 60 Q26 78 34 92 Q36 80 40 74 M50 62 Q48 80 54 92 Q56 80 58 74 M66 60 Q74 76 70 90 Q66 80 62 74 M78 56 Q92 66 86 82 Q82 74 76 72" fill="#B48BE0" {...o} strokeWidth={6} />
      <path d="M22 56 Q10 70 16 84 M34 60 Q26 78 34 92 M50 62 Q48 80 54 92 M66 60 Q74 76 70 90 M78 56 Q92 66 86 82" fill="none" stroke="#B48BE0" strokeWidth={3} strokeLinecap="round" />
      <path d="M18 54 Q14 10 50 10 Q86 10 82 54 Q70 66 50 64 Q30 66 18 54 Z" fill="#C7A3F0" {...o} />
      {eye(40, 40, 4)}
      {eye(60, 40, 4)}
      {smile(50, 50, 10)}
      {cheek(32, 50, 4)}
      {cheek(68, 50, 4)}
      <circle cx="60" cy="22" r="3" fill="#E2CDF8" stroke="none" />
      <circle cx="68" cy="28" r="2" fill="#E2CDF8" stroke="none" />
    </g>
  ),
  crab: () => (
    <g>
      <path d="M22 66 L8 74 M24 72 L12 84 M28 76 L22 90 M78 66 L92 74 M76 72 L88 84 M72 76 L78 90" {...ln} stroke="#E04A3F" strokeWidth={4} />
      <path d="M30 50 L18 32 M70 50 L82 32" {...ln} stroke="#E04A3F" strokeWidth={5} />
      <path d="M8 26 Q6 12 20 14 L18 22 L26 22 Q28 34 16 34 Q8 32 8 26 Z" fill="#FF5A4F" {...o} />
      <path d="M92 26 Q94 12 80 14 L82 22 L74 22 Q72 34 84 34 Q92 32 92 26 Z" fill="#FF5A4F" {...o} />
      <ellipse cx="50" cy="64" rx="30" ry="20" fill="#FF6B5F" {...o} />
      <path d="M42 48 L40 36 M58 48 L60 36" {...ln} />
      <circle cx="40" cy="34" r="5" fill="#FFFFFF" {...o} />
      <circle cx="60" cy="34" r="5" fill="#FFFFFF" {...o} />
      <circle cx="40" cy="34" r="2.4" fill={L} />
      <circle cx="60" cy="34" r="2.4" fill={L} />
      {smile(50, 66, 12)}
      {cheek(34, 64, 4)}
      {cheek(66, 64, 4)}
    </g>
  ),
  starfish: () => (
    <g>
      <path d="M50 6 Q56 30 62 36 Q80 34 94 38 Q78 50 72 58 Q78 76 80 94 Q62 82 50 76 Q38 82 20 94 Q22 76 28 58 Q22 50 6 38 Q20 34 38 36 Q44 30 50 6 Z" fill="#FFA94D" {...o} />
      <circle cx="50" cy="22" r="2" fill="#FFD9A8" stroke="none" />
      <circle cx="80" cy="40" r="2" fill="#FFD9A8" stroke="none" />
      <circle cx="70" cy="82" r="2" fill="#FFD9A8" stroke="none" />
      <circle cx="30" cy="82" r="2" fill="#FFD9A8" stroke="none" />
      <circle cx="20" cy="40" r="2" fill="#FFD9A8" stroke="none" />
      {eye(43, 50, 3)}
      {eye(57, 50, 3)}
      {smile(50, 58, 9)}
      {cheek(37, 58, 3)}
      {cheek(63, 58, 3)}
    </g>
  ),
  jellyfish: () => (
    <g>
      <path d="M26 54 Q22 66 30 74 Q24 84 30 94 M40 56 Q36 70 44 78 Q38 86 42 94 M60 56 Q64 70 56 78 Q62 86 58 94 M74 54 Q78 66 70 74 Q76 84 70 94" {...ln} stroke="#F07AA0" strokeWidth={3} />
      <path d="M14 54 Q14 14 50 14 Q86 14 86 54 Q80 50 74 56 Q68 50 62 56 Q56 50 50 56 Q44 50 38 56 Q32 50 26 56 Q20 50 14 54 Z" fill="#FFB3D1" {...o} />
      <path d="M28 30 Q34 22 44 22" {...ln} stroke="#FFFFFF" strokeWidth={3} />
      {eye(40, 40, 3)}
      {eye(60, 40, 3)}
      {smile(50, 46, 8)}
      {cheek(32, 46, 3.5)}
      {cheek(68, 46, 3.5)}
    </g>
  ),
  clownfish: () => (
    <g>
      <path d="M74 50 L94 34 Q90 50 94 66 Z" fill="#FF8A2B" {...o} />
      <path d="M40 30 Q50 18 62 30 Z M44 70 Q52 80 60 70 Z" fill="#FF8A2B" {...o} />
      <ellipse cx="46" cy="50" rx="34" ry="22" fill="#FF9A3C" {...o} />
      <path d="M30 30 Q24 50 30 70 Q38 50 30 30 Z" fill="#FFFFFF" {...o} />
      <path d="M54 29 Q48 50 54 71 Q62 50 54 29 Z" fill="#FFFFFF" {...o} />
      {eye(20, 46, 3.4)}
      {smile(16, 56, 6)}
    </g>
  ),
  ladybird: () => (
    <g>
      <path d="M30 74 L18 82 M30 60 L14 60 M34 46 L22 38 M70 74 L82 82 M70 60 L86 60 M66 46 L78 38" {...ln} />
      <circle cx="50" cy="28" r="14" fill={L} {...o} />
      <path d="M44 16 Q40 6 34 8 M56 16 Q60 6 66 8" {...ln} />
      <circle cx="45" cy="26" r="2.6" fill="#FFFFFF" />
      <circle cx="55" cy="26" r="2.6" fill="#FFFFFF" />
      <ellipse cx="50" cy="62" rx="30" ry="30" fill="#FF3B30" {...o} />
      <path d="M50 32 L50 92" {...ln} />
      <circle cx="36" cy="52" r="6" fill={L} />
      <circle cx="64" cy="52" r="6" fill={L} />
      <circle cx="34" cy="74" r="5" fill={L} />
      <circle cx="66" cy="74" r="5" fill={L} />
      <circle cx="50" cy="40" r="4" fill={L} />
    </g>
  ),
  snail: () => (
    <g>
      <path d="M6 86 Q6 72 20 72 L30 72 Q36 50 30 32 L36 30 Q42 50 40 72 L86 74 Q96 76 94 86 Z" fill="#FFD9A8" {...o} />
      <path d="M30 32 L26 18 M36 30 L38 16" {...ln} />
      <circle cx="26" cy="16" r="3" fill={L} />
      <circle cx="38" cy="14" r="3" fill={L} />
      {smile(26, 78, 6)}
      <circle cx="64" cy="52" r="26" fill="#C98A52" {...o} />
      <path d="M64 52 m0 -4 a4 4 0 1 1 -4 4 a8 8 0 1 1 8 8 a12 12 0 1 1 -12 -12 a16 16 0 1 1 16 16 a20 20 0 0 1 -20 -20" {...ln} strokeWidth={2.2} />
    </g>
  ),
  dragonfly: () => (
    <g>
      <ellipse cx="30" cy="34" rx="22" ry="9" fill="#CDEBFA" {...o} transform="rotate(-20 30 34)" />
      <ellipse cx="70" cy="34" rx="22" ry="9" fill="#CDEBFA" {...o} transform="rotate(20 70 34)" />
      <ellipse cx="30" cy="54" rx="20" ry="8" fill="#CDEBFA" {...o} transform="rotate(15 30 54)" />
      <ellipse cx="70" cy="54" rx="20" ry="8" fill="#CDEBFA" {...o} transform="rotate(-15 70 54)" />
      <rect x="46" y="38" width="8" height="56" rx="4" fill="#3FA3DD" {...o} />
      <path d="M46 52 L54 52 M46 62 L54 62 M46 72 L54 72 M46 82 L54 82" {...ln} strokeWidth={1.6} />
      <ellipse cx="50" cy="40" rx="8" ry="9" fill="#3FA3DD" {...o} />
      <circle cx="50" cy="24" r="10" fill="#3FA3DD" {...o} />
      {eye(45, 22, 3.2)}
      {eye(55, 22, 3.2)}
      {smile(50, 28, 6)}
    </g>
  ),
}
