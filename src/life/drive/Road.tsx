import { roadCurve, type Kind, type Sim } from './model'

/* The road seen from above. The learner's vehicle stays near the bottom and the road moves past.
 * Two lanes, traffic keeps to the left (as in Pakistan), footpaths, houses and trees on both sides. */
export const PX = 12           // pixels per metre
const W = 360, H = 520, CAR_Y = 430
export const HALF = 4          // half the road width in metres (two 3.5 m lanes and a little edge)

export type Light = { d: number; state: 'red' | 'amber' | 'green' }
export type Other = { id: number; d: number; x: number; v: number; kind: 'car' | 'rickshaw' | 'bus' | 'bike' | 'cycle'; col: string; dir: 1 | -1; top?: number; lane?: number }
export type Scene = {
  lights: Light[]
  zebra?: { d: number; ped: number; on: boolean }
  bumps: number[]
  school?: number
  finish?: number
  others: Other[]
  startLine?: number
}

const OUT = '#2B3550'

export default function Road({ s, kind, scene, heading }: { s: Sim; kind: Kind; scene: Scene; heading: number }) {
  const cam = roadCurve(s.dist)
  const sx = (x: number) => W / 2 + (x - cam) * PX
  const sy = (d: number) => CAR_Y - (d - s.dist) * PX
  const from = s.dist - (H - CAR_Y) / PX - 4, to = s.dist + CAR_Y / PX + 6

  // the road as a strip following its bends
  const left: string[] = [], right: string[] = [], pathL: string[] = [], pathR: string[] = []
  for (let d = Math.floor(from / 2) * 2; d <= to; d += 2) {
    const c = roadCurve(d)
    left.push(`${sx(c - HALF).toFixed(1)},${sy(d).toFixed(1)}`)
    right.unshift(`${sx(c + HALF).toFixed(1)},${sy(d).toFixed(1)}`)
    pathL.push(`${sx(c - HALF - 2.2).toFixed(1)},${sy(d).toFixed(1)}`)
    pathR.unshift(`${sx(c + HALF + 2.2).toFixed(1)},${sy(d).toFixed(1)}`)
  }
  const dashes = []
  for (let d = Math.floor(from / 8) * 8; d <= to; d += 8) {
    const a = roadCurve(d), b = roadCurve(d + 4)
    dashes.push(<line key={d} x1={sx(a)} y1={sy(d)} x2={sx(b)} y2={sy(d + 4)} stroke="#FFFFFF" strokeWidth={3} strokeLinecap="round" />)
  }
  // houses and trees beside the road, always at the same places
  const decor = []
  for (let k = Math.floor(from / 14); k <= to / 14; k++) {
    const d = k * 14, c = roadCurve(d), side = k % 2 === 0 ? -1 : 1
    const r = ((k * 7919) % 13 + 13) % 13
    const x = sx(c + side * (HALF + 5 + (r % 3)))
    if (r % 4 === 0) {
      const col = ['#FFD9A8', '#C9E4F6', '#F5C3E0', '#BFE8C8', '#FFE7A8'][r % 5]
      decor.push(<g key={k}><rect x={x - 22} y={sy(d) - 18} width="44" height="36" rx="4" fill={col} stroke={OUT} strokeWidth={2.5} />
        <path d={`M${x - 24} ${sy(d) - 16} L${x} ${sy(d) - 30} L${x + 24} ${sy(d) - 16} Z`} fill="#E8705F" stroke={OUT} strokeWidth={2.5} strokeLinejoin="round" /></g>)
    } else {
      decor.push(<g key={k}><circle cx={x} cy={sy(d)} r={13 + (r % 3) * 2} fill="#7ED67A" stroke={OUT} strokeWidth={2.5} /><circle cx={x - 4} cy={sy(d) - 4} r={4} fill="#A8E6A0" /></g>)
    }
  }
  const across = (d: number, h: number, fill: string, key: string | number, extra?: object) => {
    const c = roadCurve(d)
    return <rect key={key} x={sx(c - HALF)} y={sy(d) - h} width={HALF * 2 * PX} height={h} fill={fill} {...extra} />
  }
  const vis = (d: number) => d > from - 4 && d < to + 4

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="drive-road" role="img" aria-label="Road">
      <rect width={W} height={H} fill="#BFE8A8" />
      <polygon points={[...pathL, ...pathR].join(' ')} fill="#E5D3B3" />
      <polygon points={[...left, ...right].join(' ')} fill="#6B7280" />
      <polyline points={left.join(' ')} fill="none" stroke="#FFFFFF" strokeWidth={2.5} />
      <polyline points={right.join(' ')} fill="none" stroke="#FFFFFF" strokeWidth={2.5} />
      {dashes}
      {[scene.startLine, scene.finish].map((d, n) => d !== undefined && vis(d) && (
        <g key={`chk${n}`}>
          {Array.from({ length: 16 }, (_, i) => {
            const c = roadCurve(d), cw = (HALF * 2 * PX) / 8
            return <rect key={i} x={sx(c - HALF) + (i % 8) * cw} y={sy(d) - 12 + (i >> 3) * 6} width={cw} height="6" fill={(i + (i >> 3)) % 2 ? '#FFFFFF' : OUT} />
          })}
        </g>
      ))}
      {decor}
      {/* speed breakers: yellow and black stripes across the road */}
      {scene.bumps.filter(vis).map(d => (
        <g key={`b${d}`}>
          {across(d, 10, '#FFD966', 'y', { stroke: OUT, strokeWidth: 2 })}
          {Array.from({ length: 6 }, (_, i) => <rect key={i} x={sx(roadCurve(d) - HALF) + i * 16 + 4} y={sy(d) - 10} width="8" height="10" fill={OUT} />)}
        </g>
      ))}
      {/* zebra crossing and the person crossing it */}
      {scene.zebra && vis(scene.zebra.d) && (
        <g>
          {Array.from({ length: 7 }, (_, i) => {
            const c = roadCurve(scene.zebra!.d)
            return <rect key={i} x={sx(c - HALF) + i * 14 + 3} y={sy(scene.zebra!.d) - 34} width="9" height="34" fill="#FFFFFF" />
          })}
          {across(scene.zebra.d - 1.5, 3, '#FFFFFF', 'zl', { width: HALF * PX })}
          {(scene.zebra.on || scene.zebra.ped > 0) && scene.zebra.ped < 1 && (
            <Walker x={sx(roadCurve(scene.zebra.d) + HALF + 1.5 - scene.zebra.ped * (HALF * 2 + 3))} y={sy(scene.zebra.d) - 17} t={s.t} />
          )}
        </g>
      )}
      {/* traffic lights on the left, with the stop line across our lane */}
      {scene.lights.filter(l => vis(l.d)).map(l => {
        const c = roadCurve(l.d)
        const x = sx(c - HALF - 1.4), y = sy(l.d)
        return (
          <g key={`l${l.d}`}>
            <rect x={sx(c - HALF)} y={y - 3} width={HALF * PX} height="4" fill="#FFFFFF" />
            <rect x={x - 9} y={y - 40} width="18" height="44" rx="6" fill={OUT} />
            <circle cx={x} cy={y - 31} r="5.5" fill={l.state === 'red' ? '#FF4D4D' : '#3A3F52'} />
            <circle cx={x} cy={y - 18} r="5.5" fill={l.state === 'amber' ? '#FFC23D' : '#3A3F52'} />
            <circle cx={x} cy={y - 5} r="5.5" fill={l.state === 'green' ? '#3FD27A' : '#3A3F52'} />
          </g>
        )
      })}
      {scene.school !== undefined && vis(scene.school) && (
        <g transform={`translate(${sx(roadCurve(scene.school) - HALF - 9)} ${sy(scene.school)})`}>
          <rect x="-46" y="-40" width="92" height="64" fill="#FFB3A8" stroke={OUT} strokeWidth={3} />
          <rect x="-34" y="-30" width="68" height="20" rx="5" fill="#FFFFFF" stroke={OUT} strokeWidth={2} />
          <text x="0" y="-15" textAnchor="middle" fontSize="13" fontWeight="900" fill={OUT}>SCHOOL</text>
          <rect x="-10" y="0" width="20" height="24" fill="#8B5A3C" stroke={OUT} strokeWidth={2} />
        </g>
      )}
      {scene.others.filter(o => vis(o.d)).map(o => (
        <Vehicle key={o.id} kind={o.kind} x={sx(o.x)} y={sy(o.d)} col={o.col} angle={o.dir === -1 ? 180 : 0} />
      ))}
      <Vehicle kind={kind === 'manual' || kind === 'auto' ? 'car' : kind === 'cycle' ? 'cycle' : 'bike'} x={sx(s.x)} y={CAR_Y} col={kind === 'auto' ? '#FFB347' : '#FF6B6B'}
        angle={heading} me helmet={s.helmet} lean={kind === 'cycle' ? s.lean : 0} fallen={s.fallen > 0} indicator={s.indicator} blink={Math.floor(s.t * 2.5) % 2 === 0} brake={s.brake > 0.2} />
      {/* speed and gear on the road itself, for phones where the dashboard scrolls out of view */}
      <g className="road-hud" transform="translate(6 6) scale(1.7)">
        <rect width="112" height="34" rx="10" fill="#2B3550" opacity={0.82} />
        <text x="10" y="23" fill="#FFFFFF" fontSize="17" fontWeight="800">{Math.round(s.speed)}<tspan fontSize="11" dx="3">km/h</tspan></text>
        {kind === 'cycle' && <g>
          <rect x="62" y="13" width="42" height="8" rx="4" fill="#FFFFFF" opacity={0.85} />
          <circle cx={83 + Math.max(-1, Math.min(1, s.lean)) * 19} cy="17" r="6" stroke="#2B3550" strokeWidth="1.5"
            fill={Math.abs(s.lean) > 0.6 ? '#E8705F' : Math.abs(s.lean) > 0.35 ? '#FFC23D' : '#3FA968'} />
        </g>}
        {kind !== 'cycle' && <text x="100" y="24" textAnchor="end" fill={s.gear === 0 && kind !== 'auto' ? '#7ED67A' : '#FFD966'} fontSize="19" fontWeight="800">
          {kind === 'auto' ? s.auto + (s.auto === 'D' ? s.gear : '') : s.gear === 0 ? 'N' : s.gear === -1 ? 'R' : s.gear}</text>}
      </g>
    </svg>
  )
}

function Walker({ x, y, t }: { x: number; y: number; t: number }) {
  const sw = Math.sin(t * 9) * 4
  return (
    <g>
      <ellipse cx={x} cy={y} rx="9" ry="6" fill="#8D6BD8" stroke={OUT} strokeWidth={2} />
      <path d={`M${x - 3} ${y + 4} l${sw} 7 M${x + 3} ${y + 4} l${-sw} 7`} stroke={OUT} strokeWidth={3} strokeLinecap="round" />
      <circle cx={x} cy={y - 2} r="5.5" fill="#2B3550" />
    </g>
  )
}

export function Vehicle({ kind, x, y, col, angle = 0, me, helmet, lean = 0, fallen, indicator = 0, blink, brake }: {
  kind: Other['kind']; x: number; y: number; col: string; angle?: number; me?: boolean; helmet?: boolean; lean?: number; fallen?: boolean
  indicator?: number; blink?: boolean; brake?: boolean
}) {
  const ind = (side: number) => indicator === side && blink
  if (kind === 'car' || kind === 'bus' || kind === 'rickshaw') {
    const w = kind === 'bus' ? 30 : kind === 'rickshaw' ? 18 : 22, h = kind === 'bus' ? 92 : kind === 'rickshaw' ? 32 : 48
    return (
      <g transform={`translate(${x} ${y}) rotate(${angle})`}>
        <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={kind === 'rickshaw' ? 8 : 6} fill={col} stroke={OUT} strokeWidth={2.5} />
        {kind === 'rickshaw' && <path d={`M${-w / 2 + 2} ${-h / 2 + 8} Q0 ${-h / 2 - 6} ${w / 2 - 2} ${-h / 2 + 8}`} fill="#3FA968" stroke={OUT} strokeWidth={2} />}
        <rect x={-w / 2 + 3} y={-h / 2 + (kind === 'bus' ? 4 : 9)} width={w - 6} height={kind === 'bus' ? 10 : 9} rx="2" fill="#CDEBFA" stroke={OUT} strokeWidth={1.5} />
        {kind === 'car' && <rect x={-w / 2 + 3} y={h / 2 - 13} width={w - 6} height="7" rx="2" fill="#CDEBFA" stroke={OUT} strokeWidth={1.5} />}
        {kind === 'bus' && [0, 1, 2, 3].map(i => <rect key={i} x={-w / 2 + 2} y={-h / 2 + 20 + i * 16} width={w - 4} height="9" rx="2" fill="#CDEBFA" opacity={0.8} />)}
        <rect x={-w / 2 + 2} y={-h / 2 - 1} width="5" height="3" rx="1" fill={ind(-1) ? '#FFB020' : '#FFF3B0'} />
        <rect x={w / 2 - 7} y={-h / 2 - 1} width="5" height="3" rx="1" fill={ind(1) ? '#FFB020' : '#FFF3B0'} />
        <rect x={-w / 2 + 2} y={h / 2 - 2} width="5" height="3" rx="1" fill={ind(-1) ? '#FFB020' : brake ? '#FF3030' : '#B03A3A'} />
        <rect x={w / 2 - 7} y={h / 2 - 2} width="5" height="3" rx="1" fill={ind(1) ? '#FFB020' : brake ? '#FF3030' : '#B03A3A'} />
        {me && <circle cx={-4} cy={-2} r="5" fill="#F2C49B" stroke={OUT} strokeWidth={1.5} />}
      </g>
    )
  }
  // two wheels, seen from above: the rider leans with the cycle
  const tilt = fallen ? 80 * Math.sign(lean || 1) : lean * 35
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle})`}>
      <g transform={`skewX(${tilt * 0.6}) scale(${1 - Math.abs(tilt) / 200} 1)`}>
        <rect x="-3" y="-20" width="6" height="40" rx="3" fill={OUT} />
        {kind === 'bike' && <rect x="-7" y="-8" width="14" height="22" rx="5" fill={col} stroke={OUT} strokeWidth={2} />}
        <rect x="-11" y="-16" width="22" height="4" rx="2" fill={OUT} />
        {(ind(-1) || ind(1)) && <circle cx={indicator * 12} cy="-14" r="3" fill="#FFB020" />}
        <ellipse cx="0" cy="2" rx="9" ry="7" fill={kind === 'cycle' ? '#7ED67A' : '#3FA3DD'} stroke={OUT} strokeWidth={2} />
        <circle cx="0" cy="-2" r="6" fill={helmet ? '#FF8A80' : '#2B3550'} stroke={OUT} strokeWidth={2} />
        {brake && <rect x="-3" y="18" width="6" height="3" fill="#FF3030" />}
      </g>
    </g>
  )
}
