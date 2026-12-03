import type { ArtFn } from './types'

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

/** Scalloped outline: n bumps along an ellipse (for wool, manes, tails). */
const scallop = (cx: number, cy: number, rx: number, ry: number, n: number, br: number, a0 = 0, a1 = 360) => {
  const full = a1 - a0 >= 360
  const steps = full ? n : n - 1
  const pts: [number, number][] = []
  for (let i = 0; i <= steps; i++) {
    const a = ((a0 + ((a1 - a0) * i) / (full ? n : n - 1)) * Math.PI) / 180
    pts.push([+(cx + rx * Math.cos(a)).toFixed(2), +(cy + ry * Math.sin(a)).toFixed(2)])
  }
  let d = `M${pts[0][0]} ${pts[0][1]}`
  for (let i = 1; i < pts.length; i++) d += ` A${br} ${br} 0 0 1 ${pts[i][0]} ${pts[i][1]}`
  return full ? d + ' Z' : d
}

export const ANIMALS: Record<string, ArtFn> = {
  cat: () => (
    <g>
      <path d="M20 47 L22 13 L47 32 Z" fill="#F6B36B" {...o} />
      <path d="M80 47 L78 13 L53 32 Z" fill="#F6B36B" {...o} />
      <path d="M26 38 L27 22 L39 31 Z" fill="#FFB3BA" {...o} />
      <path d="M74 38 L73 22 L61 31 Z" fill="#FFB3BA" {...o} />
      <ellipse cx="50" cy="58" rx="35" ry="29" fill="#F6B36B" {...o} />
      <path d="M44 30 L46 40 M50 29 L50 40 M56 30 L54 40" {...ln} />
      {eye(38, 55, 3.8)}
      {eye(62, 55, 3.8)}
      {cheek(30, 66)}
      {cheek(70, 66)}
      <path d="M46.5 63 L53.5 63 L50 67 Z" fill="#FF8FA3" {...o} strokeWidth={2} />
      <path d="M43 70 Q46.5 74 50 69 Q53.5 74 57 70" {...ln} />
      <path d="M8 60 L24 63 M9 70 L24 68 M92 60 L76 63 M91 70 L76 68" {...ln} strokeWidth={2} />
    </g>
  ),
  dog: () => (
    <g>
      <rect x="33" y="76" width="34" height="10" rx="5" fill="#FF8A80" {...o} />
      <circle cx="50" cy="88" r="5" fill="#F2D56B" {...o} />
      <ellipse cx="50" cy="51" rx="28" ry="27" fill="#E8BE8E" {...o} />
      <ellipse cx="61" cy="44" rx="9" ry="8" fill="#B5814F" {...o} />
      <path d="M27 31 C13 30 7 52 13 66 C17 74 29 68 30 56 Z" fill="#9A6A42" {...o} />
      <path d="M73 31 C87 30 93 52 87 66 C83 74 71 68 70 56 Z" fill="#9A6A42" {...o} />
      <ellipse cx="50" cy="63" rx="15" ry="11" fill="#FFF3E2" {...o} />
      <path d="M47 69 Q50 79 53 69 Z" fill="#FF8A80" {...o} strokeWidth={2} />
      <ellipse cx="50" cy="58" rx="6" ry="4.5" fill={L} />
      <path d="M50 62 L50 66 M43 66 Q46.5 70 50 66 Q53.5 70 57 66" {...ln} />
      {eye(40, 46, 3.6)}
      {eye(61, 45, 3.6)}
    </g>
  ),
  cow: () => (
    <g>
      <path d="M35 28 Q24 24 25 11 Q33 18 41 24 Z" fill="#F7E3A1" {...o} />
      <path d="M65 28 Q76 24 75 11 Q67 18 59 24 Z" fill="#F7E3A1" {...o} />
      <path d="M29 38 Q12 31 8 41 Q14 51 30 47 Z" fill="#FFFFFF" {...o} />
      <path d="M71 38 Q88 31 92 41 Q86 51 70 47 Z" fill="#FFFFFF" {...o} />
      <path d="M26 42 Q18 39 14 42 Q19 46 26 45 Z" fill="#FFB3BA" stroke="none" />
      <path d="M74 42 Q82 39 86 42 Q81 46 74 45 Z" fill="#FFB3BA" stroke="none" />
      <path d="M28 46 Q27 22 50 21 Q73 22 72 46 Q72 60 66 64 L34 64 Q28 60 28 46 Z" fill="#FFFFFF" {...o} />
      <path d="M56 22 Q70 22 72 38 Q64 42 58 36 Q52 30 56 22 Z" fill="#4B4F63" {...o} />
      <ellipse cx="50" cy="69" rx="22" ry="16" fill="#FFC0B8" {...o} />
      <ellipse cx="42" cy="67" rx="2.6" ry="3.8" fill={L} />
      <ellipse cx="58" cy="67" rx="2.6" ry="3.8" fill={L} />
      <path d="M44 77 Q50 81 56 77" {...ln} />
      {eye(40, 44, 3.6)}
      {eye(60, 44, 3.6)}
    </g>
  ),
  goat: () => (
    <g>
      <path d="M42 30 Q36 8 20 12 Q31 17 35 33 Z" fill="#C9C3B6" {...o} />
      <path d="M58 30 Q64 8 80 12 Q69 17 65 33 Z" fill="#C9C3B6" {...o} />
      <path d="M33 42 Q16 38 10 49 Q20 56 34 51 Z" fill="#E8D9C4" {...o} />
      <path d="M67 42 Q84 38 90 49 Q80 56 66 51 Z" fill="#E8D9C4" {...o} />
      <path d="M43 74 Q50 98 57 74 Z" fill="#FFFFFF" {...o} />
      <path d="M31 40 Q31 22 50 22 Q69 22 69 40 Q69 56 63 64 L37 64 Q31 56 31 40 Z" fill="#F2E8DA" {...o} />
      <path d="M42 24 Q50 32 58 24" {...ln} />
      <ellipse cx="50" cy="67" rx="14" ry="11" fill="#F7C9B5" {...o} />
      <ellipse cx="45" cy="66" rx="2" ry="3" fill={L} />
      <ellipse cx="55" cy="66" rx="2" ry="3" fill={L} />
      <path d="M45 73 Q50 76 55 73" {...ln} />
      {eye(41, 45, 3.5)}
      {eye(59, 45, 3.5)}
    </g>
  ),
  sheep: () => (
    <g>
      <rect x="38" y="62" width="7" height="24" rx="3.5" fill="#5A5F73" {...o} />
      <rect x="48" y="62" width="7" height="25" rx="3.5" fill="#5A5F73" {...o} />
      <rect x="64" y="62" width="7" height="25" rx="3.5" fill="#5A5F73" {...o} />
      <rect x="74" y="62" width="7" height="24" rx="3.5" fill="#5A5F73" {...o} />
      <path d={scallop(58, 50, 31, 20, 11, 8)} fill="#FFFFFF" {...o} />
      <ellipse cx="13" cy="46" rx="7" ry="3.5" transform="rotate(-25 13 46)" fill="#5A5F73" {...o} />
      <ellipse cx="37" cy="46" rx="7" ry="3.5" transform="rotate(25 37 46)" fill="#5A5F73" {...o} />
      <ellipse cx="25" cy="55" rx="12" ry="14" fill="#6E7287" {...o} />
      <path d="M16 46 A5 5 0 0 1 22 39 A5 5 0 0 1 30 39 A5 5 0 0 1 35 46 Q25 43 16 46 Z" fill="#FFFFFF" {...o} />
      <circle cx="20.5" cy="53" r="3.4" fill="#FFFFFF" stroke="none" />
      <circle cx="29.5" cy="53" r="3.4" fill="#FFFFFF" stroke="none" />
      <circle cx="21" cy="53.5" r="1.9" fill={L} />
      <circle cx="30" cy="53.5" r="1.9" fill={L} />
      <path d="M21 61 Q25 64 29 61" fill="none" stroke="#FFFFFF" strokeWidth={2} strokeLinecap="round" />
    </g>
  ),
  horse: () => (
    <g>
      <path d="M48 28 Q62 22 70 34 Q79 44 74 54 Q81 62 76 72 Q83 82 78 92 L62 92 Q64 60 56 40 Z" fill="#7A4E32" {...o} />
      <path d="M44 36 L45 16 L55 31 Z" fill="#C98B5B" {...o} />
      <path d="M38 92 Q42 74 38 64 L26 72 Q16 76 12 68 Q10 62 15 57 L33 36 Q42 26 54 30 Q64 36 66 54 L68 92 Z" fill="#C98B5B" {...o} />
      <path d="M44 28 Q54 22 60 30 Q52 30 48 38 Z" fill="#7A4E32" {...o} />
      <path d="M12 68 Q10 62 15 57 L22 50 Q30 56 28 70 L26 72 Q16 76 12 68 Z" fill="#E8C39E" {...o} />
      <circle cx="18" cy="62" r="1.8" fill={L} />
      <path d="M16 69 Q20 71 23 68" {...ln} strokeWidth={2} />
      {eye(41, 45, 3.6)}
    </g>
  ),
  hen: () => (
    <g>
      <path d="M48 82 L46 93 M58 82 L60 93 M41 94 L46 93 L50 95 M56 95 L60 93 L65 94" {...ln} stroke="#C9A227" strokeWidth={3} />
      <path d="M70 52 Q74 30 88 22 Q86 38 92 44 Q90 56 82 62 Z" fill="#FFF3DC" {...o} />
      <path d="M24 26 Q22 16 29 18 Q31 10 37 15 Q43 11 44 20 Q48 22 44 28 Z" fill="#FF6F61" {...o} />
      <ellipse cx="56" cy="62" rx="30" ry="22" fill="#FFF3DC" {...o} />
      <circle cx="34" cy="38" r="15" fill="#FFF3DC" {...o} />
      <path d="M20 36 L10 41 L20 45 Z" fill="#FFC23D" {...o} />
      <ellipse cx="22" cy="49" rx="3.5" ry="5" fill="#FF6F61" {...o} />
      <path d="M48 58 Q62 50 74 60 Q66 74 50 68 Z" fill="#F2D9B5" {...o} />
      <path d="M56 61 Q62 60 66 63" {...ln} strokeWidth={2} />
      {eye(32, 35, 3.4)}
      {cheek(39, 42, 3)}
    </g>
  ),
  duck: () => (
    <g>
      <path d="M76 60 L92 44 Q94 58 86 70 Z" fill="#FFD966" {...o} />
      <path d="M18 66 Q20 86 52 86 Q84 86 86 64 Q84 52 70 54 Q56 56 48 54 L40 52 Q26 54 18 66 Z" fill="#FFD966" {...o} />
      <circle cx="35" cy="38" r="17" fill="#FFD966" {...o} />
      <path d="M20 39 Q8 37 6 43 Q10 50 22 47 Z" fill="#FF9E4F" {...o} />
      <path d="M7 44 Q14 44 21 43" {...ln} strokeWidth={2} />
      <path d="M50 64 Q64 56 76 64 Q68 78 52 72 Z" fill="#F7C948" {...o} />
      {eye(35, 33, 3.6)}
      {cheek(42, 42, 3.4)}
    </g>
  ),
  fish: () => (
    <g>
      <path d="M70 50 L91 30 Q85 50 91 70 Z" fill="#FFD966" {...o} />
      <path d="M36 31 Q46 16 60 30 Z" fill="#FFD966" {...o} />
      <path d="M42 69 Q50 80 58 68 Z" fill="#FFD966" {...o} />
      <path d="M12 52 Q28 24 58 28 Q74 32 78 50 Q74 68 58 72 Q28 76 12 52 Z" fill="#FF9F6B" {...o} />
      <path d="M48 36 Q54 50 48 64 M60 38 Q66 50 60 62" {...ln} strokeWidth={2} />
      <path d="M38 52 Q48 48 52 58 Q44 62 38 52 Z" fill="#FFD966" {...o} />
      {eye(27, 46, 4.2)}
      <path d="M15 56 Q20 59 24 55" {...ln} />
      {cheek(30, 56, 3)}
    </g>
  ),
  bird: () => (
    <g>
      <path d="M46 80 L44 90 M58 80 L60 90 M40 91 L44 90 L48 92 M56 92 L60 90 L64 91" {...ln} stroke="#C9A227" strokeWidth={3} />
      <path d="M74 52 L94 40 L90 62 Z" fill="#3FA3DD" {...o} />
      <path d="M47 34 Q44 22 53 22 Q50 28 55 32" fill="#7EC8F2" {...o} />
      <ellipse cx="52" cy="57" rx="29" ry="25" fill="#7EC8F2" {...o} />
      <ellipse cx="44" cy="66" rx="16" ry="12" fill="#FFF8EC" {...o} />
      <path d="M52 52 Q70 44 78 58 Q68 72 52 64 Z" fill="#3FA3DD" {...o} />
      <path d="M24 46 L13 51 L24 56 Z" fill="#FFC23D" {...o} />
      {eye(36, 46, 3.6)}
      {cheek(38, 55, 3.2)}
    </g>
  ),
  crow: () => (
    <g>
      <path d="M50 80 L48 92 M60 80 L62 92 M43 93 L48 92 L52 94 M58 94 L62 92 L66 93" {...ln} strokeWidth={3} />
      <path d="M72 58 L95 72 L92 54 Z" fill="#3A4256" {...o} />
      <path d="M28 52 Q30 36 46 36 Q60 36 74 48 Q84 58 76 70 Q66 82 46 80 Q28 76 28 52 Z" fill="#3A4256" {...o} />
      <circle cx="35" cy="34" r="15" fill="#3A4256" {...o} />
      <path d="M48 54 Q66 48 78 60 Q66 72 50 66 Z" fill="#525C75" {...o} />
      <path d="M22 31 L5 37 L22 41 Z" fill="#9AA3B8" {...o} />
      <circle cx="33" cy="31" r="4.6" fill="#FFFFFF" />
      <circle cx="32" cy="31.5" r="2.4" fill={L} />
    </g>
  ),
  parrot: () => (
    <g>
      <path d="M46 74 L52 98 L62 96 L58 72 Z" fill="#3FA3DD" {...o} />
      <ellipse cx="52" cy="58" rx="20" ry="24" fill="#7ED67A" {...o} />
      <ellipse cx="46" cy="64" rx="10" ry="13" fill="#FFE58A" {...o} />
      <path d="M58 46 Q74 50 72 70 Q66 80 58 76 Q62 62 58 46 Z" fill="#4FB86A" {...o} />
      <circle cx="48" cy="30" r="17" fill="#7ED67A" {...o} />
      <path d="M40 22 Q48 10 58 16" {...ln} strokeWidth={2} />
      <circle cx="49" cy="27" r="6" fill="#FFFFFF" {...o} />
      <circle cx="48" cy="27" r="3" fill={L} />
      <circle cx="49" cy="26" r="1" fill="#FFFFFF" />
      <path d="M36 28 Q24 28 25 38 Q27 46 33 42 Q32 36 38 38 Z" fill="#FF6F61" {...o} />
      <rect x="18" y="80" width="64" height="8" rx="4" fill="#C98B5B" {...o} />
      <path d="M44 80 L44 76 M50 80 L50 76 M58 80 L58 76" {...ln} stroke="#C9A227" strokeWidth={3} />
    </g>
  ),
  owl: () => (
    <g>
      <path d="M25 32 L22 11 L41 23 Z" fill="#B07A4F" {...o} />
      <path d="M75 32 L78 11 L59 23 Z" fill="#B07A4F" {...o} />
      <path d="M22 44 Q20 86 50 87 Q80 86 78 44 Q78 18 50 18 Q22 18 22 44 Z" fill="#B07A4F" {...o} />
      <path d="M22 50 Q12 66 26 80 Q32 64 28 50 Z" fill="#8B5E3C" {...o} />
      <path d="M78 50 Q88 66 74 80 Q68 64 72 50 Z" fill="#8B5E3C" {...o} />
      <ellipse cx="50" cy="68" rx="18" ry="17" fill="#F2D9B5" {...o} />
      <path d="M41 63 Q44 67 47 63 M53 63 Q56 67 59 63 M47 71 Q50 75 53 71" {...ln} strokeWidth={2} />
      <circle cx="37" cy="41" r="12" fill="#FFF8EC" {...o} />
      <circle cx="63" cy="41" r="12" fill="#FFF8EC" {...o} />
      {eye(38, 42, 5.5)}
      {eye(62, 42, 5.5)}
      <path d="M45 51 L55 51 L50 59 Z" fill="#FFC23D" {...o} />
      <rect x="14" y="85" width="72" height="8" rx="4" fill="#8FDCC2" {...o} />
      <path d="M40 87 L40 83 M44 87 L44 83 M56 87 L56 83 M60 87 L60 83" {...ln} stroke="#C9A227" strokeWidth={3} />
    </g>
  ),
  dove: () => (
    <g>
      <path d="M74 54 L95 44 L94 70 Z" fill="#FFFFFF" {...o} />
      <path d="M22 50 Q30 38 46 44 Q66 46 80 54 Q76 72 54 72 Q32 72 22 50 Z" fill="#FFFFFF" {...o} />
      <circle cx="28" cy="40" r="12" fill="#FFFFFF" {...o} />
      <path d="M42 50 Q38 18 72 10 Q64 30 72 50 Q58 58 42 50 Z" fill="#E6E9F5" {...o} />
      <path d="M50 40 Q56 30 64 24 M50 46 Q58 40 66 36" {...ln} strokeWidth={2} />
      <path d="M17 38 L7 42 L17 45 Z" fill="#FFC23D" {...o} />
      <path d="M9 44 Q6 52 12 58" {...ln} stroke="#4FB86A" />
      <ellipse cx="8" cy="52" rx="2.8" ry="5" transform="rotate(-20 8 52)" fill="#7ED67A" {...o} strokeWidth={2} />
      <ellipse cx="14" cy="55" rx="2.8" ry="5" transform="rotate(40 14 55)" fill="#7ED67A" {...o} strokeWidth={2} />
      {eye(27, 37, 3.2)}
      {cheek(31, 44, 2.8)}
    </g>
  ),
  rabbit: () => (
    <g>
      <ellipse cx="37" cy="30" rx="9" ry="22" transform="rotate(-10 37 30)" fill="#ECE8F2" {...o} />
      <ellipse cx="63" cy="30" rx="9" ry="22" transform="rotate(10 63 30)" fill="#ECE8F2" {...o} />
      <ellipse cx="37" cy="31" rx="4.5" ry="15" transform="rotate(-10 37 31)" fill="#FFB3BA" {...o} strokeWidth={2} />
      <ellipse cx="63" cy="31" rx="4.5" ry="15" transform="rotate(10 63 31)" fill="#FFB3BA" {...o} strokeWidth={2} />
      <ellipse cx="50" cy="66" rx="28" ry="23" fill="#ECE8F2" {...o} />
      {eye(40, 62, 3.6)}
      {eye(60, 62, 3.6)}
      {cheek(32, 72)}
      {cheek(68, 72)}
      <rect x="46" y="76" width="8" height="7" rx="1.5" fill="#FFFFFF" {...o} strokeWidth={2} />
      <ellipse cx="50" cy="70" rx="4" ry="3" fill="#FF8FA3" {...o} strokeWidth={2} />
      <path d="M50 73 L50 76 M45 76 Q47.5 78 50 76 Q52.5 78 55 76" {...ln} strokeWidth={2} />
      <path d="M12 68 L27 71 M13 77 L27 75 M88 68 L73 71 M87 77 L73 75" {...ln} strokeWidth={2} />
    </g>
  ),
  lion: () => (
    <g>
      <path d={scallop(50, 52, 34, 34, 12, 10, -15, 345)} fill="#E8893A" {...o} />
      <circle cx="31" cy="33" r="7" fill="#FFC870" {...o} />
      <circle cx="69" cy="33" r="7" fill="#FFC870" {...o} />
      <circle cx="50" cy="54" r="25" fill="#FFC870" {...o} />
      <ellipse cx="50" cy="65" rx="13" ry="10" fill="#FFF3DC" {...o} />
      <path d="M45 59 L55 59 Q55 64 50 65 Q45 64 45 59 Z" fill={L} />
      <path d="M50 65 L50 68 M44 69 Q47 72 50 68 Q53 72 56 69" {...ln} />
      {eye(41, 50, 3.6)}
      {eye(59, 50, 3.6)}
      {cheek(34, 61, 3.6)}
      {cheek(66, 61, 3.6)}
    </g>
  ),
  tiger: () => (
    <g>
      <circle cx="25" cy="30" r="10" fill="#F6A24B" {...o} />
      <circle cx="75" cy="30" r="10" fill="#F6A24B" {...o} />
      <circle cx="25" cy="31" r="5" fill="#FFF3DC" {...o} strokeWidth={2} />
      <circle cx="75" cy="31" r="5" fill="#FFF3DC" {...o} strokeWidth={2} />
      <ellipse cx="50" cy="55" rx="35" ry="30" fill="#F6A24B" {...o} />
      <path d="M50 25.5 L46 34 L50 40 L54 34 Z" fill={L} />
      <path d="M38 27.5 Q42 32 40 36 Q38 31 34 29 Z" fill={L} />
      <path d="M62 27.5 Q58 32 60 36 Q62 31 66 29 Z" fill={L} />
      <path d="M15.5 50 Q24 50 28 54 Q22 55 16 57 Z" fill={L} />
      <path d="M17 62 Q24 62 28 64 Q22 67 19 68 Z" fill={L} />
      <path d="M84.5 50 Q76 50 72 54 Q78 55 84 57 Z" fill={L} />
      <path d="M83 62 Q76 62 72 64 Q78 67 81 68 Z" fill={L} />
      <path d="M30 66 Q30 54 42 57 Q50 59 58 57 Q70 54 70 66 Q70 82 50 82 Q30 82 30 66 Z" fill="#FFF3DC" {...o} />
      <path d="M45 61 L55 61 Q55 66 50 67 Q45 66 45 61 Z" fill="#FF8FA3" {...o} strokeWidth={2} />
      <path d="M50 67 L50 70 M44 71 Q47 74 50 70 Q53 74 56 71" {...ln} />
      {eye(38, 47, 3.8)}
      {eye(62, 47, 3.8)}
    </g>
  ),
  elephant: () => (
    <g>
      <ellipse cx="22" cy="46" rx="18" ry="24" fill="#B8C2D6" {...o} />
      <ellipse cx="78" cy="46" rx="18" ry="24" fill="#B8C2D6" {...o} />
      <ellipse cx="23" cy="47" rx="10" ry="15" fill="#FFC0CB" {...o} strokeWidth={2} />
      <ellipse cx="77" cy="47" rx="10" ry="15" fill="#FFC0CB" {...o} strokeWidth={2} />
      <path d="M30 40 Q30 17 50 17 Q70 17 70 40 Q70 55 58 61 L57 79 Q57 85 62 84 Q66 83 66 79 Q72 78 72 82 Q71 93 60 93 Q49 93 47 82 L43 61 Q30 55 30 40 Z" fill="#B8C2D6" {...o} />
      <path d="M49 68 L54 68 M49 74 L55 74" {...ln} strokeWidth={2} />
      {eye(41, 38, 3.6)}
      {eye(59, 38, 3.6)}
      {cheek(36, 50, 3.6)}
      {cheek(64, 50, 3.6)}
    </g>
  ),
  monkey: () => (
    <g>
      <circle cx="19" cy="50" r="11" fill="#A8714A" {...o} />
      <circle cx="81" cy="50" r="11" fill="#A8714A" {...o} />
      <circle cx="19" cy="50" r="6" fill="#F5D0A9" {...o} strokeWidth={2} />
      <circle cx="81" cy="50" r="6" fill="#F5D0A9" {...o} strokeWidth={2} />
      <circle cx="50" cy="52" r="31" fill="#A8714A" {...o} />
      <path d="M50 37 Q39 28 31 37 Q25 46 32 56 Q27 72 50 80 Q73 72 68 56 Q75 46 69 37 Q61 28 50 37 Z" fill="#F5D0A9" {...o} />
      <path d="M44 22 Q47 14 51 21 Q55 15 58 22" {...ln} />
      {eye(41, 46, 3.6)}
      {eye(59, 46, 3.6)}
      <circle cx="47" cy="59" r="1.5" fill={L} />
      <circle cx="53" cy="59" r="1.5" fill={L} />
      <path d="M38 65 Q50 77 62 65" {...ln} />
      {cheek(35, 60, 3.4)}
      {cheek(65, 60, 3.4)}
    </g>
  ),
  bear: () => (
    <g>
      <circle cx="25" cy="27" r="12" fill="#B07A4F" {...o} />
      <circle cx="75" cy="27" r="12" fill="#B07A4F" {...o} />
      <circle cx="25" cy="27" r="6" fill="#E8C39E" {...o} strokeWidth={2} />
      <circle cx="75" cy="27" r="6" fill="#E8C39E" {...o} strokeWidth={2} />
      <ellipse cx="50" cy="55" rx="34" ry="31" fill="#B07A4F" {...o} />
      <ellipse cx="50" cy="67" rx="15" ry="12" fill="#E8C39E" {...o} />
      <ellipse cx="50" cy="61" rx="6.5" ry="4.5" fill={L} />
      <path d="M50 65 L50 69 M44 70 Q47 73 50 69 Q53 73 56 70" {...ln} />
      {eye(38, 48, 3.8)}
      {eye(62, 48, 3.8)}
      {cheek(29, 62)}
      {cheek(71, 62)}
    </g>
  ),
  giraffe: () => (
    <g>
      <path d="M37 97 L41 58 L59 58 L63 97 Z" fill="#FFD27A" {...o} />
      <path d="M44 72 Q50 68 54 73 Q53 80 46 79 Q42 76 44 72 Z" fill="#C98B5B" {...o} strokeWidth={2} />
      <path d="M52 84 Q58 82 60 88 Q57 94 52 92 Q49 88 52 84 Z" fill="#C98B5B" {...o} strokeWidth={2} />
      <path d="M40.5 86 Q45 86 45 91 Q42 95 39.5 94 Z" fill="#C98B5B" {...o} strokeWidth={2} />
      <path d="M43 22 L40 9 M57 22 L60 9" {...ln} strokeWidth={4} />
      <circle cx="40" cy="8" r="4.5" fill="#B07A4F" {...o} />
      <circle cx="60" cy="8" r="4.5" fill="#B07A4F" {...o} />
      <ellipse cx="23" cy="32" rx="10" ry="5" transform="rotate(-20 23 32)" fill="#FFD27A" {...o} />
      <ellipse cx="77" cy="32" rx="10" ry="5" transform="rotate(20 77 32)" fill="#FFD27A" {...o} />
      <path d="M30 38 Q30 18 50 18 Q70 18 70 38 Q70 50 64 58 L36 58 Q30 50 30 38 Z" fill="#FFD27A" {...o} />
      <path d="M44 24 Q50 22 52 27 Q50 32 45 31 Q42 28 44 24 Z" fill="#C98B5B" {...o} strokeWidth={2} />
      <path d="M61 28 Q66 29 66 34 Q62 36 60 33 Z" fill="#C98B5B" {...o} strokeWidth={2} />
      <ellipse cx="50" cy="61" rx="17" ry="13" fill="#F7E1B0" {...o} />
      <ellipse cx="44" cy="59" rx="2.2" ry="3" fill={L} />
      <ellipse cx="56" cy="59" rx="2.2" ry="3" fill={L} />
      <path d="M44 67 Q50 71 56 67" {...ln} />
      {eye(41, 42, 3.6)}
      {eye(59, 42, 3.6)}
      {cheek(35, 50, 3.4)}
      {cheek(65, 50, 3.4)}
    </g>
  ),
  zebra: () => (
    <g>
      <path d="M38 18 Q50 4 62 18 L60 22 L56 16 L53 22 L50 14 L47 22 L44 16 L40 22 Z" fill={L} {...o} />
      <ellipse cx="29" cy="20" rx="6" ry="12" transform="rotate(-30 29 20)" fill="#FFFFFF" {...o} />
      <ellipse cx="71" cy="20" rx="6" ry="12" transform="rotate(30 71 20)" fill="#FFFFFF" {...o} />
      <path d="M31 34 Q31 18 50 18 Q69 18 69 34 L67 62 L33 62 Z" fill="#FFFFFF" {...o} />
      <path d="M42 19.5 Q50 30 58 19.5 L55 19 Q50 25 45 19 Z" fill={L} />
      <path d="M44 28 Q50 36 56 28 L53 28 Q50 31 47 28 Z" fill={L} />
      <path d="M31.5 38 Q38 38 42 42 Q37 43 31.7 43 Z" fill={L} />
      <path d="M32.3 50 Q38 50 41 53 Q37 55 32.6 55 Z" fill={L} />
      <path d="M68.5 38 Q62 38 58 42 Q63 43 68.3 43 Z" fill={L} />
      <path d="M67.7 50 Q62 50 59 53 Q63 55 67.4 55 Z" fill={L} />
      <ellipse cx="50" cy="71" rx="19" ry="16" fill="#8C93A6" {...o} />
      <ellipse cx="43" cy="70" rx="2.4" ry="3.6" fill={L} />
      <ellipse cx="57" cy="70" rx="2.4" ry="3.6" fill={L} />
      <path d="M44 79 Q50 83 56 79" {...ln} />
      {eye(40, 46, 3.6)}
      {eye(60, 46, 3.6)}
    </g>
  ),
  camel: () => (
    <g>
      <rect x="32" y="62" width="7" height="28" rx="3.5" fill="#D9A46F" {...o} />
      <rect x="42" y="62" width="7" height="29" rx="3.5" fill="#E3B387" {...o} />
      <rect x="64" y="62" width="7" height="29" rx="3.5" fill="#E3B387" {...o} />
      <rect x="74" y="62" width="7" height="28" rx="3.5" fill="#D9A46F" {...o} />
      <path d="M85 50 Q92 58 90 68" {...ln} />
      <path d="M28 58 Q26 44 38 42 Q44 22 56 24 Q64 26 66 40 Q74 32 80 40 Q88 46 86 60 Q84 70 74 70 L36 70 Q28 68 28 58 Z" fill="#E3B387" {...o} />
      <path d="M34 52 Q22 48 20 34 L20 26 L30 26 L30 34 Q32 42 40 44 Z" fill="#E3B387" {...o} />
      <path d="M9 31 Q8 22 18 20 L26 20 Q31 22 31 28 Q30 33 22 34 L14 36 Q9 36 9 31 Z" fill="#E3B387" {...o} />
      <ellipse cx="26" cy="19" rx="2.8" ry="4" transform="rotate(30 26 19)" fill="#D9A46F" {...o} strokeWidth={2} />
      <circle cx="11.5" cy="29" r="1.3" fill={L} />
      <path d="M11 34 Q14 35 16 33" {...ln} strokeWidth={2} />
      {eye(21, 26, 3)}
    </g>
  ),
  frog: () => (
    <g>
      <ellipse cx="30" cy="89" rx="9" ry="4.5" fill="#5FC25B" {...o} />
      <ellipse cx="70" cy="89" rx="9" ry="4.5" fill="#5FC25B" {...o} />
      <ellipse cx="50" cy="74" rx="28" ry="17" fill="#7ED67A" {...o} />
      <ellipse cx="50" cy="78" rx="15" ry="10" fill="#D8F3C4" {...o} />
      <circle cx="31" cy="32" r="13" fill="#7ED67A" {...o} />
      <circle cx="69" cy="32" r="13" fill="#7ED67A" {...o} />
      <ellipse cx="50" cy="52" rx="36" ry="21" fill="#7ED67A" {...o} />
      <path d="M21 37 A10 10 0 0 1 41 37" fill="#7ED67A" stroke="none" />
      <path d="M59 37 A10 10 0 0 1 79 37" fill="#7ED67A" stroke="none" />
      <circle cx="31" cy="32" r="8" fill="#FFFFFF" {...o} />
      <circle cx="69" cy="32" r="8" fill="#FFFFFF" {...o} />
      {eye(32, 33, 4)}
      {eye(68, 33, 4)}
      <path d="M30 55 Q50 70 70 55" {...ln} />
      {cheek(25, 55, 4)}
      {cheek(75, 55, 4)}
      <circle cx="45" cy="47" r="1.2" fill={L} />
      <circle cx="55" cy="47" r="1.2" fill={L} />
    </g>
  ),
  butterfly: () => (
    <g>
      <path d="M48 46 Q22 6 10 24 Q4 42 46 52 Z" fill="#C7B3F5" {...o} />
      <path d="M52 46 Q78 6 90 24 Q96 42 54 52 Z" fill="#C7B3F5" {...o} />
      <path d="M47 54 Q14 54 18 74 Q26 90 48 62 Z" fill="#FF8A80" {...o} />
      <path d="M53 54 Q86 54 82 74 Q74 90 52 62 Z" fill="#FF8A80" {...o} />
      <circle cx="24" cy="29" r="6" fill="#FFD966" {...o} strokeWidth={2} />
      <circle cx="76" cy="29" r="6" fill="#FFD966" {...o} strokeWidth={2} />
      <circle cx="28" cy="70" r="4.5" fill="#FFD966" {...o} strokeWidth={2} />
      <circle cx="72" cy="70" r="4.5" fill="#FFD966" {...o} strokeWidth={2} />
      <ellipse cx="50" cy="58" rx="5" ry="22" fill="#5A5F73" {...o} />
      <path d="M47 26 Q42 14 36 12 M53 26 Q58 14 64 12" {...ln} />
      <circle cx="36" cy="12" r="2.5" fill={L} />
      <circle cx="64" cy="12" r="2.5" fill={L} />
      <circle cx="50" cy="32" r="9" fill="#5A5F73" {...o} />
      <circle cx="46.5" cy="31" r="1.6" fill="#FFFFFF" />
      <circle cx="53.5" cy="31" r="1.6" fill="#FFFFFF" />
      <path d="M47 35 Q50 37.5 53 35" fill="none" stroke="#FFFFFF" strokeWidth={1.6} strokeLinecap="round" />
    </g>
  ),
  bee: () => (
    <g>
      <ellipse cx="46" cy="28" rx="10" ry="15" transform="rotate(-25 46 28)" fill="#E3F4FD" {...o} />
      <ellipse cx="62" cy="28" rx="10" ry="15" transform="rotate(25 62 28)" fill="#E3F4FD" {...o} />
      <path d="M80 53 L94 57 L80 62 Z" fill={L} {...o} />
      <ellipse cx="52" cy="58" rx="30" ry="22" fill="#FFD966" {...o} />
      <path d="M46 36.4 Q42 58 46 79.6 L54 80 Q50 58 54 36.1 Z" fill={L} />
      <path d="M64 37.8 Q60 58 64 78.2 L72 74.4 Q68 58 72 41.6 Z" fill={L} />
      <path d="M28 40 Q22 28 16 26 M34 37 Q32 24 28 18" {...ln} />
      <circle cx="16" cy="26" r="2.6" fill={L} />
      <circle cx="28" cy="18" r="2.6" fill={L} />
      {eye(30, 53, 3.4)}
      {eye(39, 53, 3.4)}
      <path d="M30 62 Q34.5 66 39 62" {...ln} />
      {cheek(27, 59, 2.6)}
    </g>
  ),
  ant: () => (
    <g>
      <path d="M44 60 L36 72 L30 86 M50 61 L50 74 L46 88 M56 60 L64 72 L70 86" {...ln} strokeWidth={3} />
      <path d="M26 38 Q22 22 14 16 M32 37 Q34 22 28 12" {...ln} />
      <circle cx="14" cy="16" r="2.5" fill={L} />
      <circle cx="28" cy="12" r="2.5" fill={L} />
      <ellipse cx="74" cy="56" rx="19" ry="15" fill="#FF8A80" {...o} />
      <ellipse cx="50" cy="56" rx="10" ry="8" fill="#FF8A80" {...o} />
      <circle cx="28" cy="48" r="14" fill="#FF8A80" {...o} />
      {eye(24, 46, 3.2)}
      {eye(33, 46, 3.2)}
      <path d="M24 54 Q28.5 58 33 54" {...ln} />
      <path d="M68 44 Q72 56 68 68 M78 43 Q82 56 78 69" {...ln} strokeWidth={2} />
    </g>
  ),
  spider: () => (
    <g>
      <path d="M50 2 L50 32" {...ln} strokeWidth={2} />
      <path d="M32 48 L16 34 L8 44 M30 56 L12 52 L6 64 M32 64 L16 70 L12 82 M36 70 L26 82 L24 94" {...ln} strokeWidth={3.5} />
      <path d="M68 48 L84 34 L92 44 M70 56 L88 52 L94 64 M68 64 L84 70 L88 82 M64 70 L74 82 L76 94" {...ln} strokeWidth={3.5} />
      <circle cx="50" cy="58" r="22" fill="#8B7BC2" {...o} />
      <circle cx="42" cy="54" r="6" fill="#FFFFFF" {...o} strokeWidth={2} />
      <circle cx="58" cy="54" r="6" fill="#FFFFFF" {...o} strokeWidth={2} />
      {eye(43, 55, 3.2)}
      {eye(57, 55, 3.2)}
      <path d="M44 66 Q50 71 56 66" {...ln} />
      {cheek(36, 64, 3.2)}
      {cheek(64, 64, 3.2)}
    </g>
  ),
  mouse: () => (
    <g>
      <circle cx="24" cy="32" r="16" fill="#C9C3D6" {...o} />
      <circle cx="76" cy="32" r="16" fill="#C9C3D6" {...o} />
      <circle cx="24" cy="32" r="10" fill="#FFB3BA" {...o} strokeWidth={2} />
      <circle cx="76" cy="32" r="10" fill="#FFB3BA" {...o} strokeWidth={2} />
      <path d="M24 56 Q24 36 50 36 Q76 36 76 56 Q76 72 58 82 Q50 86 42 82 Q24 72 24 56 Z" fill="#C9C3D6" {...o} />
      {eye(41, 56, 3.6)}
      {eye(59, 56, 3.6)}
      <circle cx="50" cy="71" r="4.5" fill="#FF8FA3" {...o} strokeWidth={2} />
      <path d="M50 75.5 L50 78 M46 79 Q48 80.5 50 78 Q52 80.5 54 79" {...ln} strokeWidth={2} />
      <path d="M10 64 L36 69 M12 76 L37 73 M90 64 L64 69 M88 76 L63 73" {...ln} strokeWidth={2} />
      {cheek(33, 66, 3.4)}
      {cheek(67, 66, 3.4)}
    </g>
  ),
  turtle: () => (
    <g>
      <path d="M84 62 L94 66 L84 68 Z" fill="#A8DE8C" {...o} />
      <rect x="24" y="62" width="13" height="18" rx="6" fill="#A8DE8C" {...o} />
      <rect x="66" y="62" width="13" height="18" rx="6" fill="#A8DE8C" {...o} />
      <path d="M9 46 Q18 56 26 66 L36 60 Q28 48 22 36 Z" fill="#A8DE8C" {...o} />
      <circle cx="15" cy="40" r="11" fill="#A8DE8C" {...o} />
      {eye(16, 37, 3.2)}
      <path d="M8 44 Q12 47 16 45" {...ln} strokeWidth={2} />
      <path d="M20 64 Q22 26 54 26 Q86 26 88 64 Z" fill="#4FB86A" {...o} />
      <path d="M45 36 L59 36 L65 48 L59 59 L45 59 L39 48 Z" fill="#7ED67A" {...o} />
      <path d="M45 36 L38 28 M59 36 L66 28 M39 48 L25 48 M65 48 L83 48 M45 59 L40 64 M59 59 L64 64" {...ln} strokeWidth={2} />
      <rect x="16" y="60" width="76" height="9" rx="4.5" fill="#FFD966" {...o} />
    </g>
  ),
  snake: () => (
    <g>
      <path d="M4 74 C20 42 40 38 52 56 C62 72 70 72 74 62 L86 66 C80 88 58 92 46 74 C36 58 24 58 4 74 Z" fill="#7ED67A" {...o} />
      <circle cx="26" cy="57" r="3" fill="#FFD966" {...o} strokeWidth={2} />
      <circle cx="40" cy="53" r="3" fill="#FFD966" {...o} strokeWidth={2} />
      <circle cx="54" cy="66" r="3" fill="#FFD966" {...o} strokeWidth={2} />
      <circle cx="66" cy="76" r="3" fill="#FFD966" {...o} strokeWidth={2} />
      <path d="M86 54 L92 62 M92 62 L96 60 M92 62 L94 66" {...ln} stroke="#FF6F61" strokeWidth={2} />
      <ellipse cx="78" cy="48" rx="15" ry="12" fill="#7ED67A" {...o} />
      {eye(73, 45, 3.3)}
      {eye(83, 45, 3.3)}
      <path d="M74 53 Q78 56 82 53" {...ln} />
      {cheek(69, 51, 2.6)}
      {cheek(88, 51, 2.6)}
    </g>
  ),
  fox: () => (
    <g>
      <path d="M21 42 L25 8 L46 30 Z" fill="#F28C38" {...o} />
      <path d="M79 42 L75 8 L54 30 Z" fill="#F28C38" {...o} />
      <path d="M27 32 L28 17 L38 28 Z" fill="#5A5F73" {...o} strokeWidth={2} />
      <path d="M73 32 L72 17 L62 28 Z" fill="#5A5F73" {...o} strokeWidth={2} />
      <path d="M14 40 Q30 24 50 26 Q70 24 86 40 Q82 64 50 86 Q18 64 14 40 Z" fill="#F28C38" {...o} />
      <path d="M18 50 Q34 52 50 64 Q66 52 82 50 Q76 68 50 86 Q24 68 18 50 Z" fill="#FFF8EC" {...o} />
      <ellipse cx="50" cy="80" rx="5" ry="3.8" fill={L} />
      {eye(38, 48, 3.6)}
      {eye(62, 48, 3.6)}
      <path d="M45 71 Q50 75 55 71" {...ln} />
    </g>
  ),
  yak: () => (
    <g>
      <path d="M36 30 Q12 34 8 14 Q20 24 38 22 Z" fill="#FFF3DC" {...o} />
      <path d="M64 30 Q88 34 92 14 Q80 24 62 22 Z" fill="#FFF3DC" {...o} />
      <path d="M16 60 Q14 40 30 36 L70 36 Q86 40 84 60 L88 92 L80 86 L74 94 L66 86 L58 94 L50 86 L42 94 L34 86 L26 94 L20 86 L12 92 Z" fill="#7A5A44" {...o} />
      <ellipse cx="20" cy="40" rx="8" ry="4" transform="rotate(20 20 40)" fill="#7A5A44" {...o} />
      <ellipse cx="80" cy="40" rx="8" ry="4" transform="rotate(-20 80 40)" fill="#7A5A44" {...o} />
      <path d="M30 34 Q30 16 50 16 Q70 16 70 34 L70 56 Q60 66 50 66 Q40 66 30 56 Z" fill="#8E6B52" {...o} />
      <path d="M32 32 Q36 18 50 20 Q64 18 68 32 L62 30 L58 36 L54 29 L50 36 L46 29 L42 36 L38 30 Z" fill="#5E4434" {...o} />
      <ellipse cx="50" cy="64" rx="15" ry="11" fill="#D8B79A" {...o} />
      <ellipse cx="44" cy="63" rx="2.2" ry="3.2" fill={L} />
      <ellipse cx="56" cy="63" rx="2.2" ry="3.2" fill={L} />
      <path d="M45 70 Q50 73 55 70" {...ln} />
      {eye(40, 45, 3.4)}
      {eye(60, 45, 3.4)}
    </g>
  ),
  pig: () => (
    <g>
      <path d="M22 36 L20 12 L42 26 Z" fill="#FFB6C1" {...o} />
      <path d="M78 36 L80 12 L58 26 Z" fill="#FFB6C1" {...o} />
      <ellipse cx="50" cy="56" rx="34" ry="30" fill="#FFB6C1" {...o} />
      <ellipse cx="50" cy="64" rx="14" ry="10" fill="#FF94A8" {...o} />
      <ellipse cx="45" cy="64" rx="2.6" ry="4" fill={L} />
      <ellipse cx="55" cy="64" rx="2.6" ry="4" fill={L} />
      <path d="M43 78 Q50 82 57 78" {...ln} />
      {eye(37, 47, 3.8)}
      {eye(63, 47, 3.8)}
      {cheek(27, 63)}
      {cheek(73, 63)}
    </g>
  ),
  ox: () => (
    <g>
      <path d="M34 30 Q18 30 10 22 Q4 14 8 6 Q12 18 34 22 Z" fill="#F7E3A1" {...o} />
      <path d="M66 30 Q82 30 90 22 Q96 14 92 6 Q88 18 66 22 Z" fill="#F7E3A1" {...o} />
      <path d="M30 38 Q14 34 10 44 Q18 52 31 48 Z" fill="#A8714A" {...o} />
      <path d="M70 38 Q86 34 90 44 Q82 52 69 48 Z" fill="#A8714A" {...o} />
      <path d="M29 44 Q28 20 50 20 Q72 20 71 44 Q71 58 65 64 L35 64 Q29 58 29 44 Z" fill="#B5814F" {...o} />
      <path d="M38 22 Q44 30 50 24 Q56 30 62 22" {...ln} />
      <ellipse cx="50" cy="68" rx="20" ry="15" fill="#E8C39E" {...o} />
      <ellipse cx="43" cy="65" rx="2.5" ry="3.6" fill={L} />
      <ellipse cx="57" cy="65" rx="2.5" ry="3.6" fill={L} />
      <path d="M43 70 Q43 80 50 80 Q57 80 57 70" fill="none" stroke="#C9A227" strokeWidth={3} strokeLinecap="round" />
      {eye(40, 44, 3.6)}
      {eye(60, 44, 3.6)}
    </g>
  ),
  wolf: () => (
    <g>
      <path d="M22 40 L24 8 L44 28 Z" fill="#8C97B0" {...o} />
      <path d="M78 40 L76 8 L56 28 Z" fill="#8C97B0" {...o} />
      <path d="M28 33 L29 18 L38 28 Z" fill="#FFB3BA" {...o} strokeWidth={2} />
      <path d="M72 33 L71 18 L62 28 Z" fill="#FFB3BA" {...o} strokeWidth={2} />
      <path d="M18 46 Q20 24 50 24 Q80 24 82 46 L92 62 L80 62 L82 72 L68 70 Q60 84 50 84 Q40 84 32 70 L18 72 L20 62 L8 62 Z" fill="#8C97B0" {...o} />
      <path d="M50 38 Q38 50 36 64 Q40 82 50 82 Q60 82 64 64 Q62 50 50 38 Z" fill="#E3E6EE" {...o} />
      <ellipse cx="50" cy="68" rx="5.5" ry="4" fill={L} />
      <path d="M50 72 L50 75 M45 76 Q47.5 78 50 75 Q52.5 78 55 76" {...ln} />
      {eye(38, 50, 3.6)}
      {eye(62, 50, 3.6)}
    </g>
  ),
  grasshopper: () => (
    <g>
      <path d="M40 60 L34 76 L28 80 M48 62 L46 78 L42 82" {...ln} strokeWidth={3} />
      <path d="M26 42 Q20 22 8 14 M30 40 Q30 22 22 8" {...ln} />
      <ellipse cx="56" cy="56" rx="30" ry="10" transform="rotate(-8 56 56)" fill="#7ED67A" {...o} />
      <path d="M40 50 Q64 42 88 50 Q66 56 40 54 Z" fill="#4FB86A" {...o} />
      <path d="M56 58 L76 30 Q80 28 82 32 L66 62 Z" fill="#9BE08F" {...o} />
      <path d="M79 32 L88 82 L94 84" {...ln} strokeWidth={3} />
      <ellipse cx="27" cy="50" rx="12" ry="11" fill="#7ED67A" {...o} />
      <circle cx="25" cy="47" r="5" fill="#FFFFFF" {...o} strokeWidth={2} />
      <circle cx="24.5" cy="47.5" r="2.6" fill={L} />
      <path d="M18 56 Q22 59 26 56" {...ln} strokeWidth={2} />
    </g>
  ),
  deer: () => (
    <g>
      <path d="M40 28 L34 19 L25 19 Q21 17 25 15 L32 15 L28 9 Q28 5 32 7 L45 26 Z" fill="#E8C39E" {...o} />
      <path d="M60 28 L66 19 L75 19 Q79 17 75 15 L68 15 L72 9 Q72 5 68 7 L55 26 Z" fill="#E8C39E" {...o} />
      <path d="M34 40 Q16 30 10 38 Q16 48 34 46 Z" fill="#C98B5B" {...o} />
      <path d="M66 40 Q84 30 90 38 Q84 48 66 46 Z" fill="#C98B5B" {...o} />
      <path d="M30 34 Q18 33 16 38 Q20 42 30 41 Z" fill="#FFB3BA" stroke="none" />
      <path d="M70 34 Q82 33 84 38 Q80 42 70 41 Z" fill="#FFB3BA" stroke="none" />
      <path d="M32 42 Q32 24 50 24 Q68 24 68 42 Q68 64 58 80 Q50 88 42 80 Q32 64 32 42 Z" fill="#C98B5B" {...o} />
      <ellipse cx="50" cy="74" rx="10" ry="10" fill="#F2D9B5" {...o} />
      <ellipse cx="50" cy="71" rx="4.5" ry="3.4" fill={L} />
      <path d="M46 78 Q50 81 54 78" {...ln} strokeWidth={2} />
      {eye(41, 48, 3.6)}
      {eye(59, 48, 3.6)}
      <circle cx="50" cy="34" r="2" fill="#FFF3DC" stroke="none" />
    </g>
  ),
  peacock: () => (
    <g>
      <path d={scallop(50, 64, 41, 41, 9, 9, 180, 360) + ' Q50 86 9 64 Z'} fill="#7ED67A" {...o} />
      {[200, 235, 270, 305, 340].map((a) => {
        const x = 50 + 30 * Math.cos((a * Math.PI) / 180)
        const y = 64 + 30 * Math.sin((a * Math.PI) / 180)
        return (
          <g key={a}>
            <ellipse cx={x} cy={y} rx="6" ry="7" fill="#FFD966" {...o} strokeWidth={2} />
            <circle cx={x} cy={y + 0.5} r="3.2" fill="#3F7FD0" {...o} strokeWidth={2} />
          </g>
        )
      })}
      <path d="M44 90 Q37 78 45 66 L46 50 L54 50 L55 66 Q63 78 56 90 Z" fill="#3FA3DD" {...o} />
      <circle cx="50" cy="45" r="9" fill="#3FA3DD" {...o} />
      <path d="M46 36 L42 26 M50 36 L50 25 M54 36 L58 26" {...ln} strokeWidth={2} />
      <circle cx="42" cy="25" r="2.4" fill="#3FA3DD" {...o} strokeWidth={2} />
      <circle cx="50" cy="24" r="2.4" fill="#3FA3DD" {...o} strokeWidth={2} />
      <circle cx="58" cy="25" r="2.4" fill="#3FA3DD" {...o} strokeWidth={2} />
      <path d="M41 46 L35 48 L41 50 Z" fill="#FFC23D" {...o} strokeWidth={2} />
      {eye(47, 43, 2.6)}
      <path d="M46 90 L46 95 M54 90 L54 95" {...ln} stroke="#C9A227" strokeWidth={3} />
    </g>
  ),
  whale: () => (
    <g>
      <path d="M40 32 Q38 22 28 18 Q38 14 44 24 Q50 14 60 18 Q48 22 46 32 Z" fill="#CDEBFA" {...o} />
      <path d="M10 58 Q10 32 44 32 Q70 32 78 52 L90 36 Q96 48 90 58 Q96 68 92 80 L78 66 Q70 82 44 82 Q10 82 10 58 Z" fill="#5BB3E8" {...o} />
      <path d="M14 66 Q30 76 56 75 Q70 74 76 66 Q50 72 14 66 Z" fill="#CDEBFA" {...o} />
      <path d="M44 62 Q52 78 62 70 Z" fill="#3FA3DD" {...o} />
      {eye(28, 52, 3.6)}
      <path d="M14 60 Q20 63 26 60" {...ln} />
      {cheek(34, 60, 3.4)}
    </g>
  ),
}
