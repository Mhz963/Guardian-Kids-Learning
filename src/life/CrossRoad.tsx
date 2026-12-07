import { useEffect, useRef, useState } from 'react'
import { sayBi, sfx } from '../audio'
import LIFE from '../data/lifeskills.json'
import { useStore } from '../store'
import { BiLabel, useReward } from '../ui/kit'

/* Crossing the road, seen from above. Traffic keeps to the left (as in Pakistan), so the nearest cars come
 * from the right: hold a grown-up's hand, stop at the edge, look right, left, right again, and walk only
 * when nothing is coming. */
type Bi = { en: string; ur: string }
const C = LIFE.cross
type Stage = 'hand' | 'edge' | 'right' | 'left' | 'right2' | 'walk' | 'walking' | 'done'
type Car = { id: number; lane: 0 | 1; x: number; v: number; col: string }

const NEAR_Y = 246, FAR_Y = 158 // lane centres: near lane goes right to left, far lane left to right
const ZX = 200 // middle of the zebra crossing
const COLS = ['#FF6B6B', '#3FA3DD', '#FFD966', '#7ED67A', '#C7B3F5', '#FFB347']

export default function CrossRoad({ onFinish }: { onFinish: () => void }) {
  const { settings } = useStore()
  const reward = useReward()
  const [stage, setStage] = useState<Stage>('hand')
  const [line, setLine] = useState<Bi>(C.hand)
  const [look, setLook] = useState<'ahead' | 'left' | 'right'>('ahead')
  const cars = useRef<Car[]>([])
  const kidY = useRef(372)
  const walkT = useRef(0)
  const nextCar = useRef<[number, number]>([0.6, 2.2])
  const stageRef = useRef<Stage>('hand')
  const [, setFrame] = useState(0)
  const speak = (b: Bi) => { setLine(b); sayBi(b, settings.lang) }
  const go = (s: Stage, b?: Bi) => { stageRef.current = s; setStage(s); if (b) speak(b) }

  useEffect(() => { const t = window.setTimeout(() => speak(C.hand), 400); return () => window.clearTimeout(t) }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // traffic and walking
  useEffect(() => {
    let raf = 0, last = performance.now(), id = 0
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const st = stageRef.current
      const crossing = st === 'walking' || st === 'done'
      // new cars arrive with gaps, so there is always a safe moment to cross
      if (!crossing) {
        for (const lane of [0, 1] as const) {
          nextCar.current[lane] -= dt
          if (nextCar.current[lane] <= 0) {
            cars.current.push({ id: id++, lane, x: lane === 0 ? 470 : -70, v: 95 + Math.random() * 45, col: COLS[id % COLS.length] })
            nextCar.current[lane] = 2.6 + Math.random() * 4.2
          }
        }
      }
      for (const c of cars.current) {
        let nx = c.x + (c.lane === 0 ? -1 : 1) * c.v * dt
        // while someone is on the crossing, cars that have not reached it wait before it
        if (st === 'walking') {
          const stopAt = c.lane === 0 ? ZX + 70 : ZX - 70
          if (c.lane === 0 && c.x >= stopAt && nx < stopAt) nx = stopAt
          if (c.lane === 1 && c.x <= stopAt && nx > stopAt) nx = stopAt
        }
        c.x = nx
      }
      cars.current = cars.current.filter(c => c.x > -90 && c.x < 490)
      if (st === 'edge') kidY.current = Math.max(318, kidY.current - 60 * dt)
      if (st === 'walking') {
        walkT.current = Math.min(1, walkT.current + dt / 4.2)
        kidY.current = 318 - walkT.current * 250
        if (walkT.current >= 1) {
          stageRef.current = 'done'; setStage('done')
          reward.finish('life:cross')
          window.setTimeout(() => speak(C.done), 1800)
        }
      }
      setFrame(n => n + 1)
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const holdHand = () => {
    if (stage !== 'hand') return
    sfx('correct')
    go('edge', C.edge)
    window.setTimeout(() => go('right', C.look_right), 3200)
  }
  const lookTo = (dir: 'left' | 'right') => {
    const want = stage === 'left' ? 'left' : 'right'
    if (!['right', 'left', 'right2'].includes(stage)) return
    if (dir !== want) { reward.tryAgain(false); speak(stage === 'left' ? C.look_left : stage === 'right2' ? C.look_right_again : C.look_right); return }
    sfx('pop')
    setLook(dir)
    window.setTimeout(() => setLook('ahead'), 1300)
    if (stage === 'right') window.setTimeout(() => go('left', C.look_left), 1400)
    if (stage === 'left') window.setTimeout(() => go('right2', C.look_right_again), 1400)
    if (stage === 'right2') window.setTimeout(() => go('walk', C.walk), 1400)
  }
  const walk = () => {
    if (stage !== 'walk') return
    // is a car close enough to reach the crossing in the next few seconds?
    const coming = cars.current.some(c => {
      const gap = c.lane === 0 ? c.x - ZX : ZX - c.x
      return gap > -45 && gap < c.v * 3.2
    })
    if (coming) { reward.tryAgain(false); speak(C.car_coming); return }
    reward.correct(undefined, { speak: false })
    walkT.current = 0
    go('walking', C.keep_looking)
  }

  const kidX = 214, adultX = 176
  const ky = kidY.current
  const eye = look === 'right' ? 4 : look === 'left' ? -4 : 0
  return (
    <div className="center" style={{ gap: 12 }}>
      <div className="card" style={{ padding: '10px 18px', maxWidth: 620, width: '100%', textAlign: 'center' }}>
        <BiLabel en={line.en} ur={line.ur} size={22} />
      </div>
      <svg viewBox="0 0 400 420" className="life-stage tall">
        <rect width="400" height="420" fill="#E5D3B3" />
        <rect x="0" y="0" width="400" height="104" fill="#BFE8C8" />
        <rect x="0" y="104" width="400" height="10" fill="#C8B590" />
        <rect x="0" y="114" width="400" height="176" fill="#6B7280" />
        <rect x="0" y="290" width="400" height="10" fill="#C8B590" />
        {[0, 1, 2, 3, 4, 5, 6, 7, 8].map(k => <rect key={k} x={k * 50 - 10} y="199" width="28" height="5" fill="#FFFFFF" />)}
        {[0, 1, 2, 3, 4, 5, 6].map(k => <rect key={k} x={ZX - 42} y={118 + k * 24.5} width="84" height="13" fill="#FFFFFF" />)}
        {/* direction arrows on each lane */}
        <path d="M330 246 h-30 m10 -8 l-10 8 l10 8" stroke="#FFFFFF" strokeWidth={4} fill="none" opacity={0.7} />
        <path d="M60 158 h30 m-10 -8 l10 8 l-10 8" stroke="#FFFFFF" strokeWidth={4} fill="none" opacity={0.7} />
        {/* where the child looks */}
        {look !== 'ahead' && (
          <path d={look === 'right' ? `M${kidX} ${ky} L400 ${ky - 230} V${ky + 10} Z` : `M${kidX} ${ky} L0 ${ky - 230} V${ky + 10} Z`} fill="#FFD966" opacity={0.28} />
        )}
        {cars.current.map(c => <TopCar key={c.id} x={c.x} y={c.lane === 0 ? NEAR_Y : FAR_Y} col={c.col} left={c.lane === 0} />)}
        {/* the grown-up and the child */}
        <Person x={adultX} y={ky - 6} r={17} col="#3FA968" eye={eye} />
        <Person x={kidX} y={ky} r={13} col="#FF8A80" eye={eye} />
        {stage !== 'hand' && <path d={`M${adultX + 14} ${ky + 2} Q${(adultX + kidX) / 2} ${ky + 12} ${kidX - 11} ${ky + 4}`} stroke="#F2C49B" strokeWidth={6} strokeLinecap="round" fill="none" />}
        {stage === 'hand' && (
          <g onClick={holdHand} style={{ cursor: 'pointer' }}>
            <circle cx={(adultX + kidX) / 2} cy={ky + 8} r={26} fill="#FFD966" opacity={0.45} className="life-glow" />
            <circle cx={(adultX + kidX) / 2} cy={ky + 8} r={13} fill="#FFD966" stroke="#2B3550" strokeWidth={3} />
            <rect x={adultX - 40} y={ky - 50} width="110" height="90" fill="transparent" />
          </g>
        )}
      </svg>
      <div className="row" style={{ justifyContent: 'center', gap: 12 }} dir="ltr">
        {['right', 'left', 'right2'].includes(stage) && (
          <>
            <button className="btn sky" onClick={() => lookTo('left')}>&#8592; <BiLabel en={C.btn_left.en} ur={C.btn_left.ur} size={18} /></button>
            <button className="btn sky" onClick={() => lookTo('right')}><BiLabel en={C.btn_right.en} ur={C.btn_right.ur} size={18} /> &#8594;</button>
          </>
        )}
        {stage === 'walk' && <button className="btn ride-go" onClick={walk}><BiLabel en={C.btn_walk.en} ur={C.btn_walk.ur} size={22} /></button>}
        {stage === 'done' && (
          <>
            <button className="btn" onClick={() => { sfx('tap'); kidY.current = 372; walkT.current = 0; go('hand', C.hand) }}><BiLabel en="Try again" ur="دوبارہ کریں" size={18} /></button>
            <button className="btn white" onClick={onFinish}><BiLabel en="All life skills" ur="سب مہارتیں" size={18} /></button>
          </>
        )}
      </div>
    </div>
  )
}

function TopCar({ x, y, col, left }: { x: number; y: number; col: string; left: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${left ? -1 : 1} 1)`}>
      <rect x="-34" y="-18" width="68" height="36" rx="10" fill={col} stroke="#2B3550" strokeWidth={3} />
      <rect x="6" y="-14" width="14" height="28" rx="4" fill="#CDEBFA" stroke="#2B3550" strokeWidth={2} />
      <rect x="-24" y="-14" width="10" height="28" rx="3" fill="#CDEBFA" stroke="#2B3550" strokeWidth={2} />
      <rect x="30" y="-14" width="5" height="7" rx="2" fill="#FFD966" />
      <rect x="30" y="7" width="5" height="7" rx="2" fill="#FFD966" />
    </g>
  )
}

function Person({ x, y, r, col, eye }: { x: number; y: number; r: number; col: string; eye: number }) {
  return (
    <g>
      <ellipse cx={x} cy={y + r * 0.9} rx={r * 1.25} ry={r * 0.8} fill={col} stroke="#2B3550" strokeWidth={3} />
      <circle cx={x} cy={y} r={r} fill="#F2C49B" stroke="#2B3550" strokeWidth={3} />
      <path d={`M${x - r} ${y - 2} Q${x} ${y - r * 1.5} ${x + r} ${y - 2} Q${x} ${y - r * 0.6} ${x - r} ${y - 2} Z`} fill="#2B3550" />
      <circle cx={x - r * 0.35 + eye} cy={y + r * 0.15} r={2.2} fill="#2B3550" />
      <circle cx={x + r * 0.35 + eye} cy={y + r * 0.15} r={2.2} fill="#2B3550" />
    </g>
  )
}
