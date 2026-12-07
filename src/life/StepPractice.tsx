import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { sayBi, sfx } from '../audio'
import LIFE from '../data/lifeskills.json'
import { useStore } from '../store'
import { Icon } from '../ui/icons'
import { BiLabel, useReward } from '../ui/kit'

/* A hands-on practice: each step has a spoken instruction and a dotted path. The child drags the shining
 * dot along the path, and the picture moves with their finger (a lace makes a loop, a tie goes round). */
export type Pt = [number, number]
export type Bi = { en: string; ur: string }

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t
export const lerpPt = (a: Pt, b: Pt, t: number): Pt => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)]
const dist = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1])

/** A path with its length, so a value from 0 to 1 means "how far along". */
export class Track {
  pts: Pt[]
  cum: number[]
  len: number
  constructor(pts: Pt[]) {
    this.pts = pts
    this.cum = [0]
    for (let i = 1; i < pts.length; i++) this.cum.push(this.cum[i - 1] + dist(pts[i - 1], pts[i]))
    this.len = this.cum[this.cum.length - 1] || 1
  }
  /** Segment index and the fraction inside it, at a fraction t of the whole length. */
  seg(t: number): [number, number] {
    const d = Math.max(0, Math.min(1, t)) * this.len
    for (let i = 1; i < this.pts.length; i++) {
      if (d <= this.cum[i] || i === this.pts.length - 1) {
        const l = this.cum[i] - this.cum[i - 1]
        return [i - 1, l ? (d - this.cum[i - 1]) / l : 1]
      }
    }
    return [0, 0]
  }
  at(t: number): Pt {
    if (this.pts.length === 1) return this.pts[0]
    const [i, f] = this.seg(t)
    return lerpPt(this.pts[i], this.pts[i + 1], f)
  }
  /** The nearest point on the path to p, searching only between t0 and t1. */
  nearest(p: Pt, t0: number, t1: number): { t: number; d: number } {
    let best = { t: t0, d: Infinity }
    const n = 80
    for (let k = 0; k <= n; k++) {
      const t = t0 + (t1 - t0) * (k / n)
      const d = dist(this.at(t), p)
      if (d < best.d) best = { t, d }
    }
    return best
  }
  d(): string { return this.pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ') }
}

/** Smooth curve through points (Catmull-Rom turned into Bezier curves). */
export function smooth(pts: Pt[]): string {
  if (pts.length < 2) return ''
  let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] ?? p2
    const c1: Pt = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6]
    const c2: Pt = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6]
    d += ` C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`
  }
  return d
}

/* ---------- Rope scenes: laces and ties are strands whose shape moves from one key picture to the next ---------- */
export type Shape = Pt[][] // one list of points per strand
export type RopeStep = { frames: Shape[]; grab: [number, number] }

/** The path the grabbed point travels during a step. */
export const grabTrack = (s: RopeStep) => new Track(s.frames.map(f => f[s.grab[0]][s.grab[1]]))

/** Every strand's shape at fraction p of a step, moving in step with the grabbed point. */
export function shapeAt(s: RopeStep, p: number, track = grabTrack(s)): Shape {
  if (s.frames.length === 1) return s.frames[0]
  const [i, f] = track.seg(p)
  const a = s.frames[i], b = s.frames[i + 1]
  return a.map((strand, k) => strand.map((pt, j) => lerpPt(pt, b[k][j], f)))
}

/* ---------- The practice screen ---------- */
type Props = {
  activity: string
  steps: Bi[]
  tracks: Track[]
  done: Bi
  scene: (step: number, p: number) => ReactNode
  onFinish: () => void
  view?: string
}

export default function StepPractice({ activity, steps, tracks, done, scene, onFinish, view = '0 0 400 300' }: Props) {
  const { settings } = useStore()
  const reward = useReward()
  const [i, setI] = useState(0)
  const [p, setP] = useState(0)
  const [finished, setFinished] = useState(false)
  const [helping, setHelping] = useState(false)
  const svg = useRef<SVGSVGElement>(null)
  const dragging = useRef(false)
  const stepDone = useRef(false)
  const track = tracks[Math.min(i, tracks.length - 1)]

  // speak each step as it starts (and the drag hint before the first one)
  useEffect(() => {
    if (finished) return
    const t = window.setTimeout(() => {
      if (i === 0) sayBi(LIFE.hint, settings.lang)
      window.setTimeout(() => sayBi(steps[i], settings.lang), i === 0 ? 2600 : 0)
    }, 350)
    return () => window.clearTimeout(t)
  }, [i, finished]) // eslint-disable-line react-hooks/exhaustive-deps

  const complete = () => {
    if (stepDone.current) return
    stepDone.current = true
    dragging.current = false
    setP(1)
    sfx('correct')
    window.setTimeout(() => {
      if (i + 1 < steps.length) { stepDone.current = false; setP(0); setI(i + 1) }
      else {
        setFinished(true)
        reward.finish(`life:${activity}`)
        window.setTimeout(() => sayBi(done, settings.lang), 1800)
      }
    }, 750)
  }

  // "Show me": move the dot slowly for a child who needs help
  useEffect(() => {
    if (!helping) return
    let raf = 0
    const start = performance.now()
    const from = p
    const tick = (now: number) => {
      const v = Math.min(1, from + (now - start) / 2600)
      setP(v)
      if (v >= 1) { setHelping(false); complete() } else raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [helping]) // eslint-disable-line react-hooks/exhaustive-deps

  const toSvg = (e: React.PointerEvent): Pt | null => {
    const el = svg.current
    const m = el?.getScreenCTM()
    if (!el || !m) return null
    const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse())
    return [pt.x, pt.y]
  }
  const down = (e: React.PointerEvent) => {
    if (finished || helping || stepDone.current) return
    const q = toSvg(e)
    if (!q) return
    if (dist(q, track.at(p)) < 60) {
      dragging.current = true
      ;try { (e.target as Element).setPointerCapture?.(e.pointerId) } catch { /* fine without */ }
      sfx('pop', 0.4)
    }
  }
  const move = (e: React.PointerEvent) => {
    if (!dragging.current || stepDone.current) return
    const q = toSvg(e)
    if (!q) return
    // only look a little way ahead, so a loop cannot be skipped by jumping across it
    const ahead = Math.min(1, p + 90 / track.len)
    const n = track.nearest(q, p, ahead)
    if (n.d < 70 && n.t > p) {
      if (n.t >= 0.96) complete()
      else setP(n.t)
    }
  }
  const up = () => { dragging.current = false }

  const handle = track.at(p)
  const end = track.at(1)
  const rest = useMemo(() => {
    const pts: Pt[] = [handle]
    const [k] = track.seg(p)
    for (let j = k + 1; j < track.pts.length; j++) pts.push(track.pts[j])
    return new Track(pts).d()
  }, [track, p]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="center" style={{ gap: 12 }}>
      <div className="row" style={{ justifyContent: 'center', gap: 8 }}>
        {steps.map((_, k) => (
          <span key={k} style={{ width: 18, height: 18, borderRadius: '50%', border: '3px solid #2B3550', background: k < i || finished ? '#8FDCC2' : k === i ? '#FFD966' : '#fff' }} />
        ))}
      </div>
      <div className="card" style={{ padding: '10px 18px', maxWidth: 620, width: '100%', textAlign: 'center' }}>
        <BiLabel en={finished ? done.en : steps[i].en} ur={finished ? done.ur : steps[i].ur} size={24} />
      </div>
      <svg ref={svg} viewBox={view} className="life-stage" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
        {scene(finished ? steps.length - 1 : i, finished ? 1 : p)}
        {!finished && (
          <g pointerEvents="none">
            <path d={rest} fill="none" stroke="#2B3550" strokeWidth={4} strokeDasharray="2 10" strokeLinecap="round" opacity={0.55} />
            <circle cx={end[0]} cy={end[1]} r={13} fill="none" stroke="#3FA968" strokeWidth={4} strokeDasharray="6 5" />
            <circle cx={handle[0]} cy={handle[1]} r={20} fill="#FFD966" opacity={0.35} className="life-glow" />
            <circle cx={handle[0]} cy={handle[1]} r={11} fill="#FFD966" stroke="#2B3550" strokeWidth={3} />
            {p === 0 && !helping && (
              <g opacity={0.85}>
                <animateMotion dur="2.2s" repeatCount="indefinite" path={track.d()} />
                <path d="M0 0 L-6 22 L1 18 L6 30 L11 28 L6 16 L14 16 Z" fill="#fff" stroke="#2B3550" strokeWidth={2.5} strokeLinejoin="round" transform="translate(4 6)" />
              </g>
            )}
          </g>
        )}
      </svg>
      <div className="row" style={{ justifyContent: 'center' }}>
        {!finished ? (
          <>
            <button className="btn white" onClick={() => sayBi(steps[i], settings.lang)}><Icon.speaker /> <BiLabel en="Listen" ur="سنیں" size={18} /></button>
            <button className="btn sky" disabled={helping} onClick={() => { sfx('tap'); setHelping(true) }}><BiLabel en="Show me" ur="مجھے دکھائیں" size={18} /></button>
          </>
        ) : (
          <>
            <button className="btn" onClick={() => { sfx('tap'); stepDone.current = false; setFinished(false); setP(0); setI(0) }}><BiLabel en="Try again" ur="دوبارہ کریں" size={18} /></button>
            <button className="btn white" onClick={onFinish}><BiLabel en="All life skills" ur="سب مہارتیں" size={18} /></button>
          </>
        )}
      </div>
    </div>
  )
}
