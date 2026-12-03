import type { ArtFn } from './types'

/* Child avatars for profiles: boys and girls with different skin tones, hair and clothes.
   Built from one portrait so they all share the same friendly style. */

const OUT = '#2B3550'
const S = { stroke: OUT, strokeWidth: 2.5, strokeLinejoin: 'round', strokeLinecap: 'round' } as const
const L = { fill: 'none', ...S } as const

const SKIN = ['#FBDCC2', '#F0BF94', '#D29A6A', '#A86B43', '#7A4A2C']
const HAIR = { black: '#2A2220', brown: '#5B3A26', auburn: '#8C4A2A', blonde: '#D9A64A' }

type Boy = 'short' | 'spiky' | 'curly' | 'cap' | 'kufi' | 'side'
type Girl = 'pigtails' | 'ponytail' | 'long' | 'bun' | 'hijab' | 'bob'
type Kid = { skin: string; hair: string; shirt: string; style: Boy | Girl; extra?: string }

function shade(hex: string, k: number) {
  const n = parseInt(hex.slice(1), 16)
  const c = (v: number) => Math.max(0, Math.min(255, Math.round(v * k)))
  return `rgb(${c(n >> 16)},${c((n >> 8) & 255)},${c(n & 255)})`
}

function face(skin: string, girl: boolean) {
  return (
    <g>
      {/* eyebrows */}
      <path d="M38 39 Q42 36.5 46 38.5" {...L} strokeWidth={2} />
      <path d="M54 38.5 Q58 36.5 62 39" {...L} strokeWidth={2} />
      {/* eyes */}
      <ellipse cx="42" cy="46" rx="3.4" ry="4" fill={OUT} />
      <ellipse cx="58" cy="46" rx="3.4" ry="4" fill={OUT} />
      <circle cx="43.3" cy="44.5" r="1.3" fill="#fff" />
      <circle cx="59.3" cy="44.5" r="1.3" fill="#fff" />
      {girl && <>
        <path d="M38.4 43.6 L36.6 42.2" {...L} strokeWidth={1.6} />
        <path d="M61.6 43.6 L63.4 42.2" {...L} strokeWidth={1.6} />
      </>}
      {/* cheeks */}
      <ellipse cx="35.5" cy="53" rx="4.2" ry="2.6" fill="#FF8A80" opacity={0.45} />
      <ellipse cx="64.5" cy="53" rx="4.2" ry="2.6" fill="#FF8A80" opacity={0.45} />
      {/* nose and smile */}
      <path d="M49 50.5 Q50 52 51 50.5" {...L} strokeWidth={1.6} stroke={shade(skin, 0.6)} />
      <path d="M43.5 55 Q50 61.5 56.5 55 Q50 57.5 43.5 55 Z" fill="#fff" {...S} strokeWidth={2} />
    </g>
  )
}

function body(shirt: string, skin: string, girl: boolean) {
  return (
    <g>
      <path d="M44 62 L44 72 L56 72 L56 62 Z" fill={shade(skin, 0.9)} {...S} />
      <path d="M14 100 Q16 76 50 72 Q84 76 86 100 Z" fill={shirt} {...S} />
      {girl
        ? <path d="M40 73.5 Q50 82 60 73.5" fill="#fff" {...S} strokeWidth={2} />
        : <path d="M42 73 L50 81 L58 73" {...L} strokeWidth={2} />}
    </g>
  )
}

function head(skin: string, ears = true) {
  return (
    <g>
      {ears && <>
        <circle cx="27.5" cy="47" r="5.5" fill={skin} {...S} />
        <circle cx="72.5" cy="47" r="5.5" fill={skin} {...S} />
      </>}
      <ellipse cx="50" cy="45" rx="22.5" ry="22" fill={skin} {...S} />
    </g>
  )
}

function boyHair(style: Boy, hair: string, extra = '#3FA3DD') {
  switch (style) {
    case 'short':
      return <path d="M27.5 44 Q26 20 50 20 Q74 20 72.5 44 Q70 33 60 30.5 Q50 34 40 31 Q31 34 27.5 44 Z" fill={hair} {...S} />
    case 'side':
      return <path d="M27.5 46 Q25 19 50 19 Q75 19 72.5 46 Q71 31 62 29 Q46 27 38 33 Q30 37 27.5 46 Z" fill={hair} {...S} />
    case 'spiky':
      return <path d="M27.5 42 L28.5 27 L35 30 L38 19 L45 26 L51 16 L56 26 L63 19 L66 29 L72 26 L72.5 42 Q64 31 52 32 Q38 30 27.5 42 Z" fill={hair} {...S} />
    case 'curly':
      return (
        <g fill={hair} {...S}>
          {[[30, 38, 7], [33, 29, 8], [41, 23, 8.5], [50, 20.5, 9], [59, 23, 8.5], [67, 29, 8], [70, 38, 7]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} />)}
        </g>
      )
    case 'cap':
      return (
        <g>
          <path d="M28 41 Q26 33 31 30 L69 30 Q74 33 72 41 Z" fill={hair} {...S} />
          <path d="M28 33 Q29 14 50 14 Q71 14 72 33 Z" fill={extra} {...S} />
          <path d="M50 31 Q66 29 84 33 Q85 38 70 37 Z" fill={shade(extra, 0.8)} {...S} />
          <circle cx="50" cy="14.5" r="2.5" fill={shade(extra, 0.8)} {...S} strokeWidth={1.6} />
        </g>
      )
    case 'kufi':
      return (
        <g>
          <path d="M27.5 44 Q27 34 31 31 L69 31 Q73 34 72.5 44 Q68 36 50 35 Q32 36 27.5 44 Z" fill={hair} {...S} />
          <path d="M29 33 Q29 15 50 15 Q71 15 71 33 Q50 37 29 33 Z" fill="#fff" {...S} />
          <path d="M33 26 Q50 22 67 26" {...L} strokeWidth={1.4} stroke="#9FB3CF" />
          <path d="M31 30 Q50 27 69 30" {...L} strokeWidth={1.4} stroke="#9FB3CF" />
          {[38, 44, 50, 56, 62].map(x => <circle key={x} cx={x} cy={20.5} r={1.1} fill="#9FB3CF" />)}
        </g>
      )
  }
}

function bow(x: number, y: number, c: string) {
  return (
    <g>
      <path d={`M${x} ${y} L${x - 7} ${y - 5} L${x - 7} ${y + 5} Z`} fill={c} {...S} strokeWidth={2} />
      <path d={`M${x} ${y} L${x + 7} ${y - 5} L${x + 7} ${y + 5} Z`} fill={c} {...S} strokeWidth={2} />
      <circle cx={x} cy={y} r={2.4} fill={shade(c, 0.8)} {...S} strokeWidth={1.8} />
    </g>
  )
}

const FRINGE = 'M27.5 46 Q25 18 50 18 Q75 18 72.5 46 Q70 32 62 28 Q57 34 48 33 Q40 32 36 29 Q29 35 27.5 46 Z'

function girlBack(style: Girl, hair: string) {
  switch (style) {
    case 'long':
      return <path d="M24 44 Q22 15 50 15 Q78 15 76 44 L79 80 Q66 86 58 78 L42 78 Q34 86 21 80 Z" fill={hair} {...S} />
    case 'ponytail':
      return <path d="M66 24 Q86 22 84 44 Q83 58 76 66 Q80 50 72 36 Z" fill={hair} {...S} />
    case 'pigtails':
      return (
        <g fill={hair} {...S}>
          <path d="M28 40 Q12 44 15 62 Q18 70 24 66 Q20 56 30 50 Z" />
          <path d="M72 40 Q88 44 85 62 Q82 70 76 66 Q80 56 70 50 Z" />
        </g>
      )
    case 'bob':
      return <path d="M25 48 Q21 16 50 16 Q79 16 75 48 L76 62 Q70 66 66 60 L34 60 Q30 66 24 62 Z" fill={hair} {...S} />
    default:
      return null
  }
}

function girlFront(style: Girl, hair: string, extra = '#FF8FB1') {
  switch (style) {
    case 'long':
    case 'bob':
      return <path d={FRINGE} fill={hair} {...S} />
    case 'ponytail':
      return <g><path d={FRINGE} fill={hair} {...S} />{bow(70, 24, extra)}</g>
    case 'pigtails':
      return <g><path d={FRINGE} fill={hair} {...S} />{bow(25, 42, extra)}{bow(75, 42, extra)}</g>
    case 'bun':
      return (
        <g>
          <circle cx="50" cy="14" r="9.5" fill={hair} {...S} />
          <path d={FRINGE} fill={hair} {...S} />
          <path d="M41 17 Q50 22 59 17" {...L} stroke={extra} strokeWidth={3.5} />
        </g>
      )
    case 'hijab':
      return null
  }
}

function hijab(c: string) {
  return (
    <path d="M16 100 Q14 74 24 58 Q20 16 50 15 Q80 16 76 58 Q86 74 84 100 Z" fill={c} {...S} />
  )
}

function kid(k: Kid, girl: boolean): ArtFn {
  return () => {
    if (girl && k.style === 'hijab') {
      return (
        <g>
          {hijab(k.extra ?? '#8FDCC2')}
          <path d="M30 100 Q32 84 50 80 Q68 84 70 100 Z" fill={k.shirt} {...S} />
          <ellipse cx="50" cy="47" rx="19" ry="20.5" fill={k.skin} {...S} />
          <path d="M31.5 40 Q34 25 50 24.5 Q66 25 68.5 40" {...L} stroke={shade(k.extra ?? '#8FDCC2', 0.75)} strokeWidth={2} />
          {face(k.skin, true)}
          <path d="M28 66 Q40 74 50 74 Q60 74 72 66" {...L} stroke={shade(k.extra ?? '#8FDCC2', 0.75)} strokeWidth={2} />
        </g>
      )
    }
    return (
      <g>
        {girl && girlBack(k.style as Girl, k.hair)}
        {body(k.shirt, k.skin, girl)}
        {head(k.skin)}
        {girl ? girlFront(k.style as Girl, k.hair, k.extra) : boyHair(k.style as Boy, k.hair, k.extra)}
        {face(k.skin, girl)}
      </g>
    )
  }
}

const BOYS: Kid[] = [
  { skin: SKIN[1], hair: HAIR.black, shirt: '#3FA3DD', style: 'short' },
  { skin: SKIN[2], hair: HAIR.black, shirt: '#7ED67A', style: 'kufi' },
  { skin: SKIN[0], hair: HAIR.brown, shirt: '#FF8A80', style: 'spiky' },
  { skin: SKIN[3], hair: HAIR.black, shirt: '#FFD966', style: 'curly' },
  { skin: SKIN[1], hair: HAIR.brown, shirt: '#C7B3F5', style: 'cap', extra: '#FF8A80' },
  { skin: SKIN[4], hair: HAIR.black, shirt: '#8FDCC2', style: 'side' },
  { skin: SKIN[0], hair: HAIR.blonde, shirt: '#7EC8F2', style: 'side' },
  { skin: SKIN[2], hair: HAIR.brown, shirt: '#FFC9A8', style: 'cap', extra: '#3FA3DD' },
  { skin: SKIN[3], hair: HAIR.black, shirt: '#FF8A80', style: 'kufi' },
  { skin: SKIN[1], hair: HAIR.auburn, shirt: '#7ED67A', style: 'curly' },
  { skin: SKIN[4], hair: HAIR.black, shirt: '#FFD966', style: 'spiky' },
  { skin: SKIN[2], hair: HAIR.black, shirt: '#A9B8F5', style: 'short' },
]
const GIRLS: Kid[] = [
  { skin: SKIN[1], hair: HAIR.black, shirt: '#FF8FB1', style: 'pigtails', extra: '#FFD966' },
  { skin: SKIN[2], hair: HAIR.black, shirt: '#C7B3F5', style: 'hijab', extra: '#FF8FB1' },
  { skin: SKIN[0], hair: HAIR.brown, shirt: '#7EC8F2', style: 'ponytail', extra: '#FF8A80' },
  { skin: SKIN[3], hair: HAIR.black, shirt: '#FFD966', style: 'bun', extra: '#FF8FB1' },
  { skin: SKIN[1], hair: HAIR.brown, shirt: '#8FDCC2', style: 'long' },
  { skin: SKIN[4], hair: HAIR.black, shirt: '#FFC9A8', style: 'hijab', extra: '#7EC8F2' },
  { skin: SKIN[0], hair: HAIR.auburn, shirt: '#7ED67A', style: 'bob' },
  { skin: SKIN[2], hair: HAIR.brown, shirt: '#FF8A80', style: 'pigtails', extra: '#7EC8F2' },
  { skin: SKIN[1], hair: HAIR.black, shirt: '#FFD966', style: 'hijab', extra: '#C7B3F5' },
  { skin: SKIN[3], hair: HAIR.black, shirt: '#A9B8F5', style: 'ponytail', extra: '#FFD966' },
  { skin: SKIN[0], hair: HAIR.blonde, shirt: '#FF8FB1', style: 'long' },
  { skin: SKIN[4], hair: HAIR.black, shirt: '#8FDCC2', style: 'bun', extra: '#FFD966' },
]

export const BOY_AVATARS = BOYS.map((_, i) => `kid_boy_${i + 1}`)
export const GIRL_AVATARS = GIRLS.map((_, i) => `kid_girl_${i + 1}`)

export const KIDS: Record<string, ArtFn> = Object.fromEntries([
  ...BOYS.map((k, i) => [`kid_boy_${i + 1}`, kid(k, false)]),
  ...GIRLS.map((k, i) => [`kid_girl_${i + 1}`, kid(k, true)]),
])
