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
const f = (n: number) => +n.toFixed(2)
const rad = (deg: number) => (deg * Math.PI) / 180

const scallop = (cx: number, cy: number, rx: number, ry: number, n: number, br: number, a0 = 0) => {
  let d = ''
  for (let i = 0; i <= n; i++) {
    const a = rad(a0 + (360 * i) / n)
    const x = f(cx + rx * Math.cos(a))
    const y = f(cy + ry * Math.sin(a))
    d += i === 0 ? `M${x} ${y}` : ` A${br} ${br} 0 0 1 ${x} ${y}`
  }
  return d + ' Z'
}
const starPts = (cx: number, cy: number, R: number, r: number) =>
  Array.from({ length: 10 }, (_, i) => {
    const a = rad(-90 + i * 36)
    const rr = i % 2 ? r : R
    return `${f(cx + rr * Math.cos(a))},${f(cy + rr * Math.sin(a))}`
  }).join(' ')
const drop = (cx: number, cy: number, s: number) =>
  `M${cx} ${cy - 8 * s} Q${cx + 6 * s} ${cy} ${cx + 5 * s} ${cy + 3 * s} A${5 * s} ${5 * s} 0 0 1 ${cx - 5 * s} ${cy + 3 * s} Q${cx - 6 * s} ${cy} ${cx} ${cy - 8 * s} Z`
const cloudPath = 'M22 70 Q8 70 8 58 Q8 46 21 46 Q21 28 40 28 Q50 18 64 26 Q80 24 82 42 Q94 44 94 57 Q94 70 80 70 Z'

export const NATURE: Record<string, ArtFn> = {
  sun: () => (
    <g>
      {Array.from({ length: 10 }, (_, i) => {
        const a = i * 36 - 90
        const p = (deg: number, r: number) => `${f(50 + r * Math.cos(rad(deg)))},${f(50 + r * Math.sin(rad(deg)))}`
        return <polygon key={i} points={`${p(a - 11, 27)} ${p(a, 45)} ${p(a + 11, 27)}`} fill="#FFB547" {...o} />
      })}
      <circle cx="50" cy="50" r="28" fill="#FFD966" {...o} />
      {eye(41, 46, 3.6)}
      {eye(59, 46, 3.6)}
      <path d="M41 57 Q50 65 59 57" {...ln} />
      {cheek(34, 55)}
      {cheek(66, 55)}
    </g>
  ),
  moon: () => (
    <g>
      <path d="M58 10 A40 40 0 1 0 90 66 A32 32 0 0 1 58 10 Z" fill="#FFE38A" {...o} />
      <path d="M24 46 Q28 50 32 46" {...ln} />
      <path d="M26 60 Q32 66 38 61" {...ln} />
      {cheek(22, 55, 3.4)}
      <circle cx="44" cy="80" r="3.5" fill="#F2D56B" {...o} strokeWidth={2} />
      <polygon points={starPts(80, 22, 9, 4)} fill="#FFD966" {...o} strokeWidth={2} />
    </g>
  ),
  star: () => (
    <g>
      <polygon points={starPts(50, 54, 46, 21)} fill="#FFD966" {...o} strokeWidth={3} />
      {eye(42, 52, 3.6)}
      {eye(58, 52, 3.6)}
      <path d="M44 61 Q50 66 56 61" {...ln} />
      {cheek(36, 60, 3.4)}
      {cheek(64, 60, 3.4)}
    </g>
  ),
  cloud: () => (
    <g transform="translate(0 4)">
      <path d={cloudPath} fill="#FFFFFF" {...o} />
      {eye(42, 52, 3.4)}
      {eye(60, 52, 3.4)}
      <path d="M46 59 Q51 63 56 59" {...ln} />
      {cheek(35, 58, 3.6)}
      {cheek(67, 58, 3.6)}
    </g>
  ),
  rain: () => (
    <g>
      <g transform="translate(0 -14)">
        <path d={cloudPath} fill="#C9D6E8" {...o} />
        {eye(42, 54, 3.2)}
        {eye(60, 54, 3.2)}
        <path d="M47 60 Q51 63 55 60" {...ln} />
      </g>
      <path d={drop(26, 72, 1.1)} fill="#7EC8F2" {...o} />
      <path d={drop(50, 80, 1.1)} fill="#7EC8F2" {...o} />
      <path d={drop(74, 72, 1.1)} fill="#7EC8F2" {...o} />
      <path d={drop(38, 90, 0.8)} fill="#7EC8F2" {...o} />
      <path d={drop(62, 92, 0.8)} fill="#7EC8F2" {...o} />
    </g>
  ),
  rainbow: () => (
    <g>
      {['#FF8A80', '#FFB547', '#FFD966', '#7ED67A', '#7EC8F2', '#C7B3F5'].map((c, i) => {
        const R = 44 - i * 6
        const r = R - 6
        return (
          <path key={c} d={`M${50 - R} 74 A${R} ${R} 0 0 1 ${50 + R} 74 L${50 + r} 74 A${r} ${r} 0 0 0 ${50 - r} 74 Z`} fill={c} {...o} />
        )
      })}
      <path d="M2 80 Q2 70 10 70 Q12 62 20 64 Q28 62 30 70 Q36 72 34 80 Z" fill="#FFFFFF" {...o} />
      <path d="M66 80 Q64 72 70 70 Q72 62 80 64 Q88 62 90 70 Q98 70 98 80 Z" fill="#FFFFFF" {...o} />
    </g>
  ),
  tree: () => (
    <g>
      <path d="M41 92 Q45 76 44 56 L56 56 Q55 76 59 92 Z" fill="#B07A4F" {...o} />
      <path d="M50 70 L60 62" {...ln} />
      <path d={scallop(50, 40, 34, 28, 11, 10, -90)} fill="#7ED67A" {...o} />
      <circle cx="36" cy="34" r="4.5" fill="#FF8A80" {...o} strokeWidth={2} />
      <circle cx="62" cy="28" r="4.5" fill="#FF8A80" {...o} strokeWidth={2} />
      <circle cx="56" cy="50" r="4.5" fill="#FF8A80" {...o} strokeWidth={2} />
      <circle cx="32" cy="52" r="4.5" fill="#FF8A80" {...o} strokeWidth={2} />
      <path d="M26 92 L74 92" {...ln} stroke="#4FB86A" strokeWidth={3} />
    </g>
  ),
  flower: () => (
    <g>
      <path d="M48 52 L48 94 L53 94 L53 52 Z" fill="#7ED67A" {...o} />
      <path d="M50 80 Q34 62 22 70 Q32 86 50 80 Z" fill="#7ED67A" {...o} />
      <path d="M51 74 Q66 58 78 64 Q70 80 51 74 Z" fill="#7ED67A" {...o} />
      {[0, 60, 120, 180, 240, 300].map((a) => (
        <ellipse key={a} cx="50" cy="22" rx="9" ry="13" transform={`rotate(${a} 50 36)`} fill="#FF8A80" {...o} />
      ))}
      <circle cx="50" cy="36" r="11" fill="#FFD966" {...o} />
      <circle cx="46" cy="35" r="1.8" fill={L} />
      <circle cx="54" cy="35" r="1.8" fill={L} />
      <path d="M46.5 39.5 Q50 42.5 53.5 39.5" {...ln} strokeWidth={2} />
    </g>
  ),
  leaf: () => (
    <g>
      <path d="M26 76 Q14 76 8 92" {...ln} stroke="#4FB86A" strokeWidth={4} />
      <path d="M26 76 Q14 30 84 12 Q88 70 26 76 Z" fill="#7ED67A" {...o} />
      <path d="M26 76 Q50 50 78 20" {...ln} />
      <path d="M40 60 L34 46 M50 50 L46 34 M60 40 L60 26 M42 58 L56 60 M52 48 L68 48 M62 36 L76 34" {...ln} strokeWidth={2} />
    </g>
  ),
  mountain: () => (
    <g>
      <polygon points="40,88 68,26 96,88" fill="#B9B3E0" {...o} />
      <path d="M68 26 L61.7 40 Q65 37 67 42 Q70 37 73 42 Q75 38 74.3 40 Z" fill="#FFFFFF" {...o} strokeWidth={2} />
      <polygon points="4,88 38,18 76,88" fill="#9AA8D6" {...o} />
      <path d="M38 18 L29 36.5 Q33 33 36 38 Q40 33 43 38 Q46 33 47.8 36.2 Z" fill="#FFFFFF" {...o} strokeWidth={2} />
      <rect x="2" y="84" width="96" height="10" rx="5" fill="#7ED67A" {...o} />
    </g>
  ),
  water: () => (
    <g>
      <path d="M50 8 Q60 26 72 42 Q80 54 79 64 A29 29 0 0 1 21 64 Q20 54 28 42 Q40 26 50 8 Z" fill="#7EC8F2" {...o} />
      <path d="M32 58 Q32 48 40 40" fill="none" stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" />
      {eye(42, 62, 3.4)}
      {eye(58, 62, 3.4)}
      <path d="M45 70 Q50 75 55 70" {...ln} />
      {cheek(35, 70, 3.4)}
      {cheek(65, 70, 3.4)}
    </g>
  ),
  fire: () => (
    <g>
      <path d="M50 6 Q58 26 70 34 Q86 48 82 66 Q78 90 50 92 Q22 90 18 66 Q16 50 30 40 Q30 54 38 56 Q34 30 50 6 Z" fill="#FF8A5B" {...o} />
      <path d="M50 38 Q63 54 65 68 Q65 85 50 86 Q35 85 35 68 Q37 56 50 38 Z" fill="#FFD966" {...o} />
      {eye(45, 70, 2.8)}
      {eye(55, 70, 2.8)}
      <path d="M47 77 Q50 80 53 77" {...ln} strokeWidth={2} />
    </g>
  ),
  nest: () => (
    <g>
      <ellipse cx="50" cy="52" rx="40" ry="11" fill="#7A4E32" {...o} />
      <ellipse cx="36" cy="46" rx="9" ry="11" fill="#CDEBFA" {...o} />
      <ellipse cx="64" cy="46" rx="9" ry="11" fill="#CDEBFA" {...o} />
      <ellipse cx="50" cy="42" rx="9" ry="11" fill="#FFF8EC" {...o} />
      <path d="M10 52 Q14 86 50 87 Q86 86 90 52 Q70 62 50 62 Q30 62 10 52 Z" fill="#C98B5B" {...o} />
      <path d="M18 64 Q40 74 64 66 M22 74 Q46 82 76 70 M36 82 Q58 82 78 64 M14 58 L28 72 M86 58 L70 76" {...ln} strokeWidth={2} />
    </g>
  ),
  web: () => {
    const rings = [12, 22, 32, 43]
    const spoke = (i: number, r: number) => [50 + r * Math.cos(rad(i * 45 - 90)), 50 + r * Math.sin(rad(i * 45 - 90))]
    const ring = (r: number) => {
      let d = ''
      for (let i = 0; i <= 8; i++) {
        const [x, y] = spoke(i % 8, r)
        if (i === 0) d += `M${f(x)} ${f(y)}`
        else {
          const [cx, cy] = [50 + r * 0.78 * Math.cos(rad(i * 45 - 112.5)), 50 + r * 0.78 * Math.sin(rad(i * 45 - 112.5))]
          d += ` Q${f(cx)} ${f(cy)} ${f(x)} ${f(y)}`
        }
      }
      return d + ' Z'
    }
    return (
      <g>
        <path d={ring(43)} fill="#EEF3FB" {...o} />
        {Array.from({ length: 8 }, (_, i) => {
          const [x, y] = spoke(i, 43)
          return <line key={i} x1="50" y1="50" x2={f(x)} y2={f(y)} {...ln} strokeWidth={2} />
        })}
        {rings.slice(0, 3).map((r) => (
          <path key={r} d={ring(r)} {...ln} strokeWidth={2} />
        ))}
        <path d="M74 57 L74 70" {...ln} strokeWidth={1.5} />
        <circle cx="74" cy="76" r="7" fill="#8B7BC2" {...o} />
        <circle cx="71.5" cy="75" r="1.4" fill="#FFFFFF" />
        <circle cx="76.5" cy="75" r="1.4" fill="#FFFFFF" />
      </g>
    )
  },
  snowflake: () => (
    <g>
      {[0, 60, 120, 180, 240, 300].map((a) => (
        <g key={a} transform={`rotate(${a} 50 50)`}>
          <rect x="47" y="8" width="6" height="40" rx="3" fill="#CDEBFA" {...o} />
          <rect x="47" y="14" width="5" height="16" rx="2.5" transform="rotate(-45 50 26)" fill="#CDEBFA" {...o} />
          <rect x="48" y="14" width="5" height="16" rx="2.5" transform="rotate(45 50 26)" fill="#CDEBFA" {...o} />
        </g>
      ))}
      <polygon points={Array.from({ length: 6 }, (_, i) => `${f(50 + 11 * Math.cos(rad(i * 60 + 30)))},${f(50 + 11 * Math.sin(rad(i * 60 + 30)))}`).join(' ')} fill="#7EC8F2" {...o} />
    </g>
  ),
  river: () => (
    <g>
      <rect x="6" y="10" width="88" height="80" rx="14" fill="#7ED67A" {...o} />
      <path d="M44 11.5 Q36 28 54 42 Q72 56 48 70 Q32 80 36 88.5 L70 88.5 Q66 78 78 68 Q96 52 66 38 Q52 30 58 11.5 Z" fill="#7EC8F2" {...o} />
      <path d="M52 22 Q50 28 54 32 M66 50 Q70 54 66 60 M52 76 Q50 80 54 84" fill="none" stroke="#FFFFFF" strokeWidth={2.5} strokeLinecap="round" />
      <circle cx="22" cy="34" r="8" fill="#4FB86A" {...o} />
      <rect x="20.5" y="41" width="3" height="8" fill="#B07A4F" {...o} strokeWidth={1.5} />
      <circle cx="82" cy="80" r="6" fill="#4FB86A" {...o} />
      <ellipse cx="24" cy="74" rx="7" ry="4.5" fill="#B8C2D6" {...o} />
      <circle cx="84" cy="24" r="3" fill="#FFD966" {...o} strokeWidth={2} />
    </g>
  ),
  grass: () => (
    <g>
      <path d="M6 90 Q8 60 14 44 Q18 64 22 72 Q26 48 34 32 Q36 60 40 70 Q44 44 52 26 Q54 58 58 70 Q62 46 70 34 Q72 60 76 72 Q80 54 88 44 Q90 66 94 90 Z" fill="#4FB86A" {...o} />
      <path d="M14 90 Q16 72 22 60 Q26 76 30 82 Q34 66 42 56 Q44 74 48 82 Q52 64 60 54 Q62 74 66 82 Q70 68 78 60 Q80 76 86 90 Z" fill="#7ED67A" {...o} />
      <path d="M76 42 L76 56" {...ln} stroke="#4FB86A" />
      {[0, 72, 144, 216, 288].map((a) => (
        <circle key={a} cx={f(76 + 5 * Math.cos(rad(a - 90)))} cy={f(36 + 5 * Math.sin(rad(a - 90)))} r="4" fill="#FFFFFF" {...o} strokeWidth={2} />
      ))}
      <circle cx="76" cy="36" r="3.2" fill="#FFD966" {...o} strokeWidth={2} />
    </g>
  ),
}
