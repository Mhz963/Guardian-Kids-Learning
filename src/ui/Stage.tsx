import Art from '../art'
import Noor from '../noor/Noor'

// Where the pictures stand on the stage: main character first.
const SPOTS = [
  { left: '14%', top: '46%', s: 1.0 },
  { left: '58%', top: '40%', s: 0.9 },
  { left: '38%', top: '10%', s: 0.7 },
  { left: '76%', top: '6%', s: 0.62 },
  { left: '2%', top: '8%', s: 0.58 },
]
const ENTER = ['enter-left', 'enter-right', 'enter-drop', 'enter-zoom']

const FLY = ['bird', 'crow', 'parrot', 'owl', 'dove', 'butterfly', 'bee', 'plane', 'helicopter', 'rocket', 'kite', 'balloon', 'cloud', 'peacock']
const SWIM = ['fish', 'whale', 'turtle', 'duck', 'boat', 'ship']
const HOP = ['rabbit', 'frog', 'grasshopper', 'deer', 'hen']
const SWAY = ['tree', 'flower', 'leaf', 'grass', 'mountain', 'house', 'mosque', 'tent', 'igloo']
const SPIN = ['sun', 'star', 'snowflake']
const WALK = ['lion', 'tiger', 'elephant', 'dog', 'cat', 'cow', 'goat', 'sheep', 'horse', 'monkey', 'bear', 'giraffe', 'zebra', 'camel', 'fox', 'wolf', 'mouse', 'ant', 'spider', 'yak', 'ox', 'car', 'bus', 'train', 'truck', 'van', 'bicycle', 'rickshaw', 'snake']
const BOUNCE = ['ball', 'yoyo', 'drum']

export function defaultMove(id: string) {
  if (id.startsWith('kid_')) return 'hop'
  if (FLY.includes(id)) return 'fly'
  if (SWIM.includes(id)) return 'swim'
  if (HOP.includes(id)) return 'hop'
  if (SWAY.includes(id)) return 'sway'
  if (SPIN.includes(id)) return 'spin'
  if (WALK.includes(id)) return 'walk'
  if (BOUNCE.includes(id)) return 'bounce'
  return 'float'
}

const MOVES = new Set(['float', 'hop', 'walk', 'fly', 'sway', 'spin', 'grow', 'wiggle', 'sleep', 'swim', 'bounce'])

type Props = {
  art: string[]
  moves?: string[]
  /** changes on every page so the entrance plays again */
  scene: number
  talking?: boolean
  noor?: boolean
  /** a picture to make bigger and livelier (the one in the line being read) */
  focus?: string
  height?: string
  /** largest picture size as a share of the screen height */
  maxVh?: number
}

/** Animated story stage: pictures enter from the sides or drop in, then keep moving the way they would. */
export default function Stage({ art, moves, scene, talking, noor, focus, height = 'min(46vh, 420px)', maxVh = 24 }: Props) {
  return (
    <div className="stage" style={{ position: 'relative', height }}>
      <div className="pan-slow" style={{ position: 'absolute', inset: 0 }}>
        {art.slice(0, 5).map((a, k) => {
          const mv = moves?.[k] && MOVES.has(moves[k]) ? moves[k] : defaultMove(a)
          const big = focus === a
          const size = Math.round(190 * SPOTS[k].s * (big ? 1.18 : 1))
          return (
            <div key={`${scene}-${k}-${a}`} className={ENTER[(k + scene) % ENTER.length]}
              style={{ position: 'absolute', left: SPOTS[k].left, top: SPOTS[k].top, animationDelay: `${k * 180}ms`, transition: 'filter .3s' }}>
              <div className={k === 0 && talking && mv === 'float' ? 'mv-talk' : `mv-${mv}`} style={{ animationDelay: `${k * 0.45}s`, position: 'relative' }}>
                <Art id={a} size={`min(${size}px, ${Math.round(28 * SPOTS[k].s * (big ? 1.18 : 1))}vw, ${Math.round(maxVh * SPOTS[k].s * (big ? 1.18 : 1))}vh)`}
                  style={{ filter: big ? 'drop-shadow(0 0 14px #FFF6B0)' : undefined, transition: 'width .3s, height .3s' }} />
                {mv === 'sleep' && <span className="zzz">z</span>}
              </div>
            </div>
          )
        })}
        {[[8, 70], [48, 6], [88, 62], [30, 80]].map(([l, t], i) => (
          <svg key={`${scene}-s${i}`} className="sparkle" viewBox="0 0 20 20" style={{ left: `${l}%`, top: `${t}%`, animationDelay: `${i * 0.7}s` }}>
            <path d="M10 0 L12 8 L20 10 L12 12 L10 20 L8 12 L0 10 L8 8 Z" fill="#FFF6B0" />
          </svg>
        ))}
      </div>
      {noor && <div style={{ position: 'absolute', right: '3%', bottom: '2%' }} className="enter-right"><Noor mood={talking ? 'talk' : 'fly'} size={130} /></div>}
    </div>
  )
}
