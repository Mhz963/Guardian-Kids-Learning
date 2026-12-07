import { useEffect, useRef, useState } from 'react'
import { sayBi, sfx } from '../audio'
import LIFE from '../data/lifeskills.json'
import { useStore } from '../store'
import { BiLabel, useReward } from '../ui/kit'

/* Learning to swim, one skill at a time, in a pool seen from the side: a grown-up watching, bubbles,
 * floating, kicking, arm strokes and breathing, then a swim to the other side.
 * Kicking keeps you up, arms move you along, and you must turn your head to breathe. */
type Bi = { en: string; ur: string }
const S = LIFE.swim
const LEN = 20 // metres across the pool

type St = { x: number; v: number; sink: number; air: number; t: number; kickT: number; armT: number; arm: '' | 'L' | 'R'; breathT: number; bubbles: { x: number; y: number; t: number }[]; floatHeld: boolean; floatT: number }
const fresh = (): St => ({ x: 0, v: 0, sink: 0.1, air: 1, t: 0, kickT: -9, armT: -9, arm: '', breathT: -9, bubbles: [], floatHeld: false, floatT: 0 })

export default function Swim({ onFinish }: { onFinish: () => void }) {
  const { settings } = useStore()
  const reward = useReward()
  const [i, setI] = useState(0)
  const [done, setDone] = useState(false)
  const [line, setLine] = useState<Bi>(S.steps[0])
  const st = useRef<St>(fresh())
  const count = useRef({ bubbles: 0, kicks: 0, arms: 0, breaths: 0, grown: false })
  const said = useRef<Record<string, number>>({})
  const [, setFrame] = useState(0)
  const iRef = useRef(0)
  const speak = (b: Bi, key?: string) => {
    if (key) { if (st.current.t - (said.current[key] ?? -99) < 6) return; said.current[key] = st.current.t }
    setLine(b); sayBi(b, settings.lang)
  }
  useEffect(() => { const t = window.setTimeout(() => speak(S.steps[0]), 400); return () => window.clearTimeout(t) }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const next = () => {
    const k = iRef.current
    sfx('correct')
    if (k + 1 < S.steps.length) {
      iRef.current = k + 1; setI(k + 1)
      if (S.steps[k + 1].id === 'swim') { st.current = fresh(); count.current.kicks = 0 }
      window.setTimeout(() => speak(S.steps[k + 1]), 600)
    } else {
      iRef.current = k + 1; setDone(true)
      reward.finish('life:swim')
      window.setTimeout(() => speak(S.done), 1600)
    }
  }

  const frameRef = useRef<(dt: number) => void>(() => {})
  frameRef.current = (dt: number) => {
    const s = st.current, id = S.steps[Math.min(iRef.current, S.steps.length - 1)].id
    s.t += dt
    const swimming = ['kick', 'arms', 'breathe', 'swim'].includes(id) && !done
    s.v = Math.max(0, s.v - (0.5 + s.v * 0.5) * dt)
    s.x = Math.min(LEN, s.x + s.v * dt * (id === 'swim' ? 1 : 0.3))
    // kicking and floating keep you up; otherwise you slowly sink
    const kicking = s.t - s.kickT < 0.7
    if (s.floatHeld || kicking || s.v > 0.6) s.sink = Math.max(0, s.sink - 0.5 * dt)
    else if (swimming) s.sink = Math.min(1, s.sink + 0.12 * dt)
    if (s.floatHeld) s.floatT += dt; else s.floatT = 0
    // face in the water while swimming: you need to turn your head for air
    if (swimming && s.t - s.breathT > 0.8) s.air = Math.max(0, s.air - (id === 'swim' || id === 'breathe' ? 0.075 : 0.03) * dt)
    if (swimming && s.sink > 0.75) speak(S.sinking, 'sink')
    if (swimming && s.air < 0.25) speak(S.need_air, 'air')
    if (s.air <= 0) { s.air = 0.6; s.v = 0; s.sink = 0.3; reward.tryAgain(false) }
    s.bubbles = s.bubbles.map(b => ({ ...b, y: b.y - 40 * dt, t: b.t + dt })).filter(b => b.t < 1.6)
    // step checks
    const c = count.current
    if (!done) {
      if (id === 'float' && s.floatT >= 3) next()
      else if (id === 'kick' && c.kicks >= 10) next()
      else if (id === 'arms' && c.arms >= 6) next()
      else if (id === 'breathe' && c.breaths >= 2) next()
      else if (id === 'swim' && s.x >= LEN) next()
    }
  }
  useEffect(() => {
    let raf = 0, last = performance.now()
    const tick = (now: number) => { frameRef.current(Math.min(0.05, (now - last) / 1000)); last = now; setFrame(n => (n + 1) % 1e6); raf = requestAnimationFrame(tick) }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [])

  const id = done ? 'swim' : S.steps[i].id
  const s = st.current
  const act = (a: string) => {
    const c = count.current
    if (a === 'grown' && id === 'grownup') { c.grown = true; next(); return }
    if (a === 'bubbles') { sfx('pop', 0.5); for (let k = 0; k < 4; k++) s.bubbles.push({ x: k * 6 - 9, y: 0, t: k * 0.1 }); if (id === 'bubbles' && ++c.bubbles >= 3) next() }
    if (a === 'kick') { s.kickT = s.t; s.v = Math.min(1.1, s.v + 0.12); c.kicks++; sfx('tap', 0.4) }
    if (a === 'arm_l' || a === 'arm_r') {
      const side = a === 'arm_l' ? 'L' : 'R'
      const good = s.arm !== side
      s.arm = side; s.armT = s.t
      s.v = Math.min(2.2, s.v + (good ? 0.55 : 0.15))
      if (good) c.arms++
      sfx('whoosh', 0.3)
    }
    if (a === 'breathe') {
      s.breathT = s.t
      // breathing goes with an arm stroke: turn your head as that arm pulls back
      s.air = Math.min(1, s.air + (s.t - s.armT < 1.2 ? 0.6 : 0.3))
      if (id === 'breathe' || id === 'swim') c.breaths++
      sfx('pop', 0.3)
    }
  }

  // which buttons each step needs (earlier skills stay)
  const order = ['grownup', 'bubbles', 'float', 'kick', 'arms', 'breathe', 'swim']
  const at = order.indexOf(id)
  const show = (b: string) => ({ bubbles: at === 1, float: at === 2, kick: at >= 3, arm_l: at >= 4, arm_r: at >= 4, breathe: at >= 5 } as Record<string, boolean>)[b]
  const hl = (b: string) => (id === 'bubbles' && b === 'bubbles') || (id === 'float' && b === 'float') || (id === 'kick' && b === 'kick') || (id === 'arms' && b.startsWith('arm')) || (id === 'breathe' && b === 'breathe')

  // picture
  const px = 90 + (s.x / LEN) * 600
  const py = 150 + s.sink * 70
  const stroke = s.t - s.armT < 0.5 ? (s.t - s.armT) / 0.5 : 1
  const kickA = Math.sin(s.t * 18) * (s.t - s.kickT < 0.7 ? 14 : 3)
  const headUp = s.t - s.breathT < 0.8
  const onWall = at <= 2
  const bx = onWall ? 80 : px, by = onWall ? 160 : py
  return (
    <div className="center" style={{ gap: 12 }}>
      <div className="row" style={{ justifyContent: 'center', gap: 8 }}>
        {S.steps.map((_, k) => <span key={k} style={{ width: 18, height: 18, borderRadius: '50%', border: '3px solid #2B3550', background: k < i || done ? '#8FDCC2' : k === i ? '#FFD966' : '#fff' }} />)}
      </div>
      <div className="card" style={{ padding: '10px 18px', maxWidth: 680, width: '100%', textAlign: 'center' }}>
        <BiLabel en={done ? S.done.en : line.en} ur={done ? S.done.ur : line.ur} size={21} />
      </div>
      <svg viewBox="0 0 800 300" className="life-stage wide" role="img" aria-label="Swimming pool">
        <rect width="800" height="300" fill="#EAF6FD" />
        <rect x="40" y="110" width="720" height="170" rx="8" fill="#7EC8F2" stroke="#2B3550" strokeWidth={4} />
        <rect x="40" y="110" width="720" height="18" fill="#A8DDF7" />
        {[0, 1, 2, 3, 4, 5].map(k => <path key={k} d={`M${60 + k * 120} ${140 + (k % 2) * 40} q20 -8 40 0 t40 0`} fill="none" stroke="#FFFFFF" strokeWidth={3} opacity={0.6} />)}
        <rect x="0" y="96" width="44" height="190" fill="#E5D3B3" stroke="#2B3550" strokeWidth={3} />
        <rect x="756" y="96" width="44" height="190" fill="#E5D3B3" stroke="#2B3550" strokeWidth={3} />
        {/* the grown-up watching from the side */}
        <g onClick={() => act('grown')} style={{ cursor: id === 'grownup' ? 'pointer' : 'default' }}>
          {id === 'grownup' && <circle cx="140" cy="62" r="46" fill="#FFD966" opacity={0.4} className="life-glow" />}
          <circle cx="140" cy="34" r="16" fill="#C98A5B" stroke="#2B3550" strokeWidth={3} />
          <path d="M118 96 V64 Q118 52 140 52 Q162 52 162 64 V96 Z" fill="#3FA968" stroke="#2B3550" strokeWidth={3} />
          <rect x="44" y="92" width="200" height="8" fill="#E5D3B3" />
        </g>
        {/* the swimmer */}
        <g transform={`translate(${bx} ${by})`}>
          <path d={`M-58 2 l-22 ${kickA * 0.6} M-58 8 l-22 ${-kickA * 0.6}`} stroke="#F2C49B" strokeWidth={9} strokeLinecap="round" />
          <rect x="-62" y="-6" width="60" height="22" rx="11" fill="#FF8A80" stroke="#2B3550" strokeWidth={3} />
          {!onWall && (
            <path d={`M-8 0 Q${10 + 30 * Math.cos(stroke * Math.PI)} ${-28 * Math.sin(stroke * Math.PI)} ${40 * Math.cos(stroke * Math.PI)} ${-8 + 18 * Math.sin(stroke * Math.PI)}`} fill="none" stroke="#F2C49B" strokeWidth={8} strokeLinecap="round" />
          )}
          {onWall && <path d="M-8 0 L-36 -46" stroke="#F2C49B" strokeWidth={8} strokeLinecap="round" />}
          <g transform={`rotate(${headUp ? -40 : 0} 6 2)`}>
            <circle cx="12" cy={id === 'bubbles' || !onWall ? 6 : -4} r="15" fill="#F2C49B" stroke="#2B3550" strokeWidth={3} />
            <path d={`M-2 ${id === 'bubbles' || !onWall ? 2 : -8} Q10 -16 28 ${id === 'bubbles' || !onWall ? 0 : -10}`} fill="#2B3550" />
          </g>
        </g>
        {s.bubbles.map((b, k) => <circle key={k} cx={bx + 22 + b.x} cy={by + 10 + b.y} r={4 + b.t * 3} fill="none" stroke="#FFFFFF" strokeWidth={2.5} opacity={1 - b.t / 1.6} />)}
        {/* air and float meters */}
        {at >= 3 && (
          <g>
            <text x="40" y="22" fontSize="14" fontWeight="800" fill="#2B3550">AIR</text>
            <rect x="80" y="10" width="160" height="14" rx="7" fill="#fff" stroke="#2B3550" strokeWidth={2} />
            <rect x="82" y="12" width={156 * s.air} height="10" rx="5" fill={s.air < 0.3 ? '#E8705F' : '#3FA3DD'} />
            <rect x={90 + (LEN / LEN) * 600 - 2} y="110" width="4" height="170" fill="#3FA968" opacity={0.6} />
          </g>
        )}
      </svg>
      <div className="row" style={{ justifyContent: 'center', gap: 8 }} dir="ltr">
        {!done && show('bubbles') && <button className={`dbtn ${hl('bubbles') ? 'hl' : ''}`} onClick={() => act('bubbles')}><BiLabel en={S.btn.bubbles.en} ur={S.btn.bubbles.ur} size={16} /></button>}
        {!done && show('float') && (
          <button className={`dbtn ${s.floatHeld ? 'down' : ''} hl`} onPointerDown={() => { st.current.floatHeld = true }} onPointerUp={() => { st.current.floatHeld = false }}
            onPointerLeave={() => { st.current.floatHeld = false }} onContextMenu={e => e.preventDefault()}>
            <BiLabel en={S.btn.float.en} ur={S.btn.float.ur} size={16} />
          </button>
        )}
        {!done && show('kick') && <button className={`dbtn ${hl('kick') ? 'hl' : ''}`} onClick={() => act('kick')}><BiLabel en={S.btn.kick.en} ur={S.btn.kick.ur} size={16} /></button>}
        {!done && show('arm_l') && <button className={`dbtn ${hl('arm_l') ? 'hl' : ''}`} onClick={() => act('arm_l')}><BiLabel en={S.btn.arm_l.en} ur={S.btn.arm_l.ur} size={16} /></button>}
        {!done && show('arm_r') && <button className={`dbtn ${hl('arm_r') ? 'hl' : ''}`} onClick={() => act('arm_r')}><BiLabel en={S.btn.arm_r.en} ur={S.btn.arm_r.ur} size={16} /></button>}
        {!done && show('breathe') && <button className={`dbtn ${hl('breathe') ? 'hl' : ''}`} onClick={() => act('breathe')}><BiLabel en={S.btn.breathe.en} ur={S.btn.breathe.ur} size={16} /></button>}
        {done && (
          <>
            <button className="btn" onClick={() => { st.current = fresh(); count.current = { bubbles: 0, kicks: 0, arms: 0, breaths: 0, grown: false }; iRef.current = 0; setI(0); setDone(false); speak(S.steps[0]) }}><BiLabel en="Try again" ur="دوبارہ کریں" size={17} /></button>
            <button className="btn white" onClick={onFinish}><BiLabel en="All life skills" ur="سب مہارتیں" size={17} /></button>
          </>
        )}
      </div>
      <div className="card" style={{ padding: '8px 14px', background: '#FFF4D6', maxWidth: 680 }}><BiLabel en={S.safety.en} ur={S.safety.ur} size={16} /></div>
    </div>
  )
}
