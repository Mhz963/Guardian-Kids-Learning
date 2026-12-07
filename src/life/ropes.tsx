import { grabTrack, lerp, lerpPt, shapeAt, smooth, type Pt, type RopeStep, type Shape } from './StepPractice'

const OUT = '#2B3550'
const mirror = (pts: Pt[]): Pt[] => pts.map(([x, y]) => [400 - x, y])

/* ================= Shoelaces (the bunny-ears way), seen from above ================= */
// strand 0 is the blue lace (from the left eyelet), strand 1 is the orange lace
const B0: Pt[] = [[178, 160], [165, 150], [145, 142], [125, 140], [105, 145], [88, 155], [75, 168], [66, 182]]
const K0: Shape = [B0, mirror(B0)]
const K1: Shape = [
  [[178, 160], [190, 150], [205, 138], [222, 126], [240, 116], [260, 110], [280, 108], [300, 110]],
  [[222, 160], [210, 150], [195, 138], [178, 126], [160, 116], [140, 110], [120, 108], [100, 110]],
]
// in-between pictures, so the laces arch and loop smoothly instead of folding flat
const UP: Pt[] = [[178, 160], [176, 140], [174, 120], [173, 100], [174, 80], [177, 62], [182, 46], [189, 32]]
const K0b: Shape = [UP, mirror(UP)]
const B2: Pt[] = [[178, 160], [200, 138], [185, 128], [160, 122], [135, 124], [110, 130], [92, 138], [78, 148]]
const K2: Shape = [B2, mirror(B2)]
const K1b: Shape = [
  [[178, 160], [192, 148], [206, 134], [222, 120], [244, 118], [250, 140], [232, 158], [206, 160]],
  K1[1],
]
const B3: Pt[] = [[178, 160], [200, 138], [158, 115], [125, 70], [150, 56], [184, 104], [197, 140], [180, 182]]
const K3: Shape = [B3, K2[1]]
const B2b: Pt[] = [[178, 160], [200, 138], [172, 124], [140, 108], [126, 86], [160, 94], [190, 128], [176, 168]]
const K2b: Shape = [B2b, K2[1]]
const K3b: Shape = [B3, mirror(B2b)]
const K4: Shape = [B3, mirror(B3)]
const K5: Shape = [B3, [[222, 160], [200, 138], [215, 110], [180, 72], [150, 82], [175, 112], [203, 140], [220, 182]]]
const K5b: Shape = [B3, [[222, 160], [200, 138], [212, 120], [168, 112], [160, 128], [185, 128], [203, 140], [220, 182]]]
const K6: Shape = [B3, [[222, 160], [200, 138], [218, 154], [248, 182], [274, 168], [242, 148], [204, 141], [219, 186]]]
const K7: Shape = [
  [[178, 160], [200, 138], [165, 122], [128, 108], [124, 140], [165, 145], [196, 142], [182, 190]],
  [[222, 160], [200, 138], [235, 145], [276, 140], [272, 108], [235, 122], [204, 142], [218, 190]],
]

const K6b: Shape = [
  [[178, 160], [200, 138], [162, 118], [122, 92], [130, 70], [172, 108], [197, 141], [181, 186]],
  [[222, 160], [200, 138], [224, 150], [252, 152], [264, 128], [230, 128], [204, 141], [219, 186]],
]

export const LACE_STEPS: RopeStep[] = [
  { frames: [K0, K0b, K1], grab: [0, 7] },
  { frames: [K1, K1b, K2], grab: [0, 7] },
  { frames: [K2, K2b, K3], grab: [0, 3] },
  { frames: [K3, K3b, K4], grab: [1, 3] },
  { frames: [K4, K5], grab: [1, 3] },
  { frames: [K5, K5b, K6], grab: [1, 3] },
  { frames: [K6, K6b, K7], grab: [1, 3] },
]
export const LACE_TRACKS = LACE_STEPS.map(grabTrack)

// which lace is on top during each step (the other one is drawn first, underneath)
const LACE_TOP = [0, 1, 0, 1, 1, 0, 1]
const LACE_COL = ['#3F7FE0', '#FF9F43']

function Lace({ pts, col }: { pts: Pt[]; col: string }) {
  const d = smooth(pts)
  const a = pts[pts.length - 2], b = pts[pts.length - 1]
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1
  const tip: Pt = [b[0] - (b[0] - a[0]) / len * 9, b[1] - (b[1] - a[1]) / len * 9]
  return (
    <g>
      <path d={d} fill="none" stroke={OUT} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} fill="none" stroke={col} strokeWidth={6.5} strokeLinecap="round" strokeLinejoin="round" />
      <path d={`M${tip[0]} ${tip[1]} L${b[0]} ${b[1]}`} stroke={OUT} strokeWidth={8} strokeLinecap="round" />
    </g>
  )
}

export function ShoeScene(step: number, p: number) {
  const shape = shapeAt(LACE_STEPS[step], p, LACE_TRACKS[step])
  const top = LACE_TOP[step]
  const knot = step > 1 || (step === 1 && p > 0.8)
  const bow = step === 6 ? p : 0
  return (
    <g>
      <rect x="0" y="0" width="400" height="300" fill="#FFF7E8" />
      <ellipse cx="200" cy="292" rx="150" ry="14" fill="#2B355018" />
      {/* the shoe, toe towards us */}
      <path d="M118 300 C112 230 118 168 140 140 Q200 108 260 140 C282 168 288 230 282 300 Z" fill="#7EC8F2" stroke={OUT} strokeWidth={4} strokeLinejoin="round" />
      <path d="M128 300 C126 262 128 236 136 220 Q200 206 264 220 C272 236 274 262 272 300" fill="#FFFFFF" stroke={OUT} strokeWidth={3.5} />
      <path d="M176 128 Q200 116 224 128 L222 214 Q200 222 178 214 Z" fill="#B9E0F7" stroke={OUT} strokeWidth={3.5} strokeLinejoin="round" />
      {/* criss-cross lacing lower down */}
      {[[182, 186, 218, 206], [218, 186, 182, 206], [182, 206, 218, 226], [218, 206, 182, 226]].map(([x1, y1, x2, y2], k) => (
        <path key={k} d={`M${x1} ${y1} L${x2} ${y2}`} stroke={k % 2 ? '#FF9F43' : '#3F7FE0'} strokeWidth={6} strokeLinecap="round" />
      ))}
      {[160, 186, 206, 226].flatMap(y => [178, 222].map(x => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={5} fill="#2B3550" stroke="#fff" strokeWidth={1.5} />
      )))}
      <Lace pts={shape[1 - top]} col={LACE_COL[1 - top]} />
      {knot && <circle cx={200} cy={139} r={lerp(8, 11, bow)} fill="#8D6BD8" stroke={OUT} strokeWidth={3} />}
      <Lace pts={shape[top]} col={LACE_COL[top]} />
      {step === 6 && p > 0.5 && <circle cx={200} cy={140} r={10} fill="#8D6BD8" stroke={OUT} strokeWidth={3} />}
    </g>
  )
}

/* ================= Necktie (a simple knot), seen from the front ================= */
// strand 0 is the wide end, strand 1 the thin end
const W0: Pt[] = [[175, 40], [168, 70], [163, 110], [160, 150], [158, 190], [157, 230], [156, 272]]
const N0: Pt[] = [[225, 40], [230, 65], [233, 90], [235, 115], [236, 140], [237, 160], [237, 178]]
const N1: Pt[] = [[225, 40], [218, 65], [210, 90], [205, 115], [203, 140], [202, 165], [202, 190]]
const T0: Shape = [W0, N0]
const T1: Shape = [[[175, 40], [178, 65], [190, 90], [210, 108], [232, 122], [255, 132], [282, 140]], N1]
const T1b: Shape = [[[175, 40], [178, 65], [192, 90], [208, 106], [222, 132], [205, 152], [190, 150]], N1]
const T2: Shape = [[[175, 40], [178, 65], [192, 90], [205, 105], [190, 115], [160, 120], [118, 124]], N1]
const T3: Shape = [[[175, 40], [178, 65], [192, 90], [205, 105], [218, 112], [248, 116], [288, 118]], N1]
const T3b: Shape = [[[175, 40], [178, 65], [192, 90], [205, 105], [218, 100], [222, 70], [214, 50]], N1]
const T4: Shape = [[[175, 40], [178, 65], [192, 90], [205, 105], [210, 85], [205, 55], [200, 24]], N1]
const T5: Shape = [[[175, 40], [178, 65], [192, 90], [200, 105], [200, 140], [200, 190], [200, 250]], N1]
const T6: Shape = [
  [[175, 40], [185, 55], [195, 66], [200, 80], [200, 125], [200, 182], [200, 246]],
  [[225, 40], [215, 55], [205, 64], [201, 80], [201, 120], [201, 160], [201, 190]],
]

export const TIE_STEPS: RopeStep[] = [
  { frames: [T0, T1], grab: [0, 6] },
  { frames: [T1, T1b, T2], grab: [0, 6] },
  { frames: [T2, T3], grab: [0, 6] },
  { frames: [T3, T3b, T4], grab: [0, 6] },
  { frames: [T4, T5], grab: [0, 6] },
  { frames: [T5, T6], grab: [0, 3] },
]
export const TIE_TRACKS = TIE_STEPS.map(grabTrack)
const TIE_BEHIND = [false, true, false, true, false, false] // is the wide end behind during the step?
const RED = '#E8705F'

function Strand({ pts, w }: { pts: Pt[]; w: number }) {
  const d = smooth(pts)
  const a = pts[pts.length - 2], b = pts[pts.length - 1]
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1
  const ux = (b[0] - a[0]) / len, uy = (b[1] - a[1]) / len
  const h = w / 2
  const tip = `M${b[0] - uy * h} ${b[1] + ux * h} L${b[0] + ux * h * 1.1} ${b[1] + uy * h * 1.1} L${b[0] + uy * h} ${b[1] - ux * h} Z`
  return (
    <g>
      <path d={d} fill="none" stroke={OUT} strokeWidth={w + 5} strokeLinejoin="round" />
      <path d={tip} fill={OUT} stroke={OUT} strokeWidth={5} strokeLinejoin="round" />
      <path d={d} fill="none" stroke={RED} strokeWidth={w} strokeLinejoin="round" />
      <path d={tip} fill={RED} />
      <path d={d} fill="none" stroke="#FFD966" strokeWidth={2.5} strokeDasharray="3 16" />
    </g>
  )
}

export function TieScene(step: number, p: number) {
  const shape = shapeAt(TIE_STEPS[step], p, TIE_TRACKS[step])
  const [wide, thin] = shape
  const behind = TIE_BEHIND[step]
  // the knot grows as the tie goes round, and slides up in the last step
  const wraps = step + p
  const k = step === 5 ? lerpPt([200, 104], [200, 80], p) : ([202, 104] as Pt)
  const kw = wraps < 1.6 ? 0 : Math.min(1, (wraps - 1.6) / 2.6)
  return (
    <g>
      <rect x="0" y="0" width="400" height="300" fill="#EAF6FD" />
      {/* neck and shirt */}
      <path d="M160 0 H240 V40 Q200 58 160 40 Z" fill="#F2C49B" stroke={OUT} strokeWidth={3.5} />
      <path d="M40 300 L60 70 Q120 40 160 34 Q200 60 240 34 Q280 40 340 70 L360 300 Z" fill="#FFFFFF" stroke={OUT} strokeWidth={4} strokeLinejoin="round" />
      <path d="M200 120 V300" stroke="#C9D6E2" strokeWidth={3} />
      {[150, 200, 250].map(y => <circle key={y} cx={207} cy={y} r={4} fill="#C9D6E2" />)}
      {behind && <Strand pts={wide} w={30} />}
      <Strand pts={thin} w={17} />
      {!behind && step < 5 && <Strand pts={wide} w={30} />}
      {step === 5 && <Strand pts={wide.slice(3)} w={30} />}
      {kw > 0 && (
        <path d={`M${k[0] - 22 * kw - 4} ${k[1] - 14} H${k[0] + 22 * kw + 4} L${k[0] + 12 * kw + 2} ${k[1] + 16} H${k[0] - 12 * kw - 2} Z`}
          fill={RED} stroke={OUT} strokeWidth={3.5} strokeLinejoin="round" />
      )}
      {/* collar on top of the tie */}
      <path d="M160 34 L132 78 L186 64 Z M240 34 L268 78 L214 64 Z" fill="#FFFFFF" stroke={OUT} strokeWidth={3.5} strokeLinejoin="round" />
    </g>
  )
}
