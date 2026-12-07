import { useEffect, useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import Art from '../art'
import { say, sayBi, sfx, stopVoice, type Lang } from '../audio'
import { PHRASES, pick, type Bi } from '../data'
import Noor, { type NoorMood } from '../noor/Noor'
import { useStore, type LangMode } from '../store'
import { Icon } from './icons'
import Scene, { type Bg } from './Scene'

/* ---------------- Page shell ---------------- */
type PageProps = {
  title?: string
  titleUr?: string
  bg?: Bg | string
  back?: string | number
  children: ReactNode
  right?: ReactNode
  className?: string
}
export function Page({ title, titleUr, bg = 'sky', back = -1, children, right, className = '' }: PageProps) {
  const nav = useNavigate()
  const { profile, settings } = useStore()
  // once the page scrolls, the top bar gets a frosted glass backing so cards passing under it don't clash with the buttons
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 6)
    on(); window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  return (
    <div className={`page ${className}`}>
      <Scene bg={bg} />
      <header className={`topbar ${scrolled ? 'scrolled' : ''}`}>
        <button className="round-btn" aria-label="Back" onClick={() => { stopVoice(); sfx('tap'); typeof back === 'number' ? nav(back) : nav(back) }}>
          <Icon.back />
        </button>
        <button className="round-btn" aria-label="Home" onClick={() => { stopVoice(); sfx('tap'); nav('/home') }}>
          <Icon.home />
        </button>
        <div className="topbar-title">
          {title && settings.lang !== 'ur' && <span>{title}</span>}
          {titleUr && settings.lang !== 'en' && <span className="ur">{titleUr}</span>}
        </div>
        {right}
        {profile && (
          <button className="star-count" onClick={() => nav('/stickers')} aria-label="Stars and stickers">
            <Icon.star /> {profile.stars}
          </button>
        )}
      </header>
      <main className="page-inner">{children}</main>
    </div>
  )
}

/* ---------------- Bilingual label ---------------- */
export function BiLabel({ en, ur, roman, mode, size = 22 }: { en?: string; ur?: string; roman?: string; mode?: LangMode; size?: number }) {
  const { settings } = useStore()
  const m = mode ?? settings.lang
  return (
    <span className="bilingual">
      {m !== 'ur' && en && <span style={{ fontSize: size, fontWeight: 800 }}>{en}</span>}
      {m !== 'en' && ur && <span className="ur" style={{ fontSize: size * (m === 'ur' ? 1.1 : 0.82) }}>{ur}</span>}
      {roman && m !== 'en' && <span style={{ fontSize: size * 0.6, opacity: 0.65 }}>{roman}</span>}
    </span>
  )
}

/** Hook: speak a bilingual item in the parent's language mode. */
export function useSay() {
  const { settings } = useStore()
  return (item: { en?: string; ur?: string }) => sayBi(item, settings.lang)
}

/* ---------------- Tile ---------------- */
export function Tile({ art, en, ur, color, onClick, locked, children, artSize }: {
  art?: string | null; en?: string; ur?: string; color?: string; onClick?: () => void; locked?: boolean; children?: ReactNode; artSize?: number
}) {
  return (
    <button className={`tile ${locked ? 'locked' : ''}`} style={{ background: color }} onClick={() => { sfx('tap'); onClick?.() }}>
      {art !== undefined && <Art id={art} className="art" size={artSize ?? 92} />}
      {children}
      {(en || ur) && <BiLabel en={en} ur={ur} />}
    </button>
  )
}

/* ---------------- Celebration and rewards ---------------- */
type Celebration = { id: number; big: boolean; sticker: string | null }
let pushCelebration: ((c: Omit<Celebration, 'id'>) => void) | null = null

export function CelebrationLayer() {
  const [items, setItems] = useState<Celebration[]>([])
  useEffect(() => {
    pushCelebration = c => {
      const id = Date.now() + Math.random()
      setItems(x => [...x, { ...c, id }])
      window.setTimeout(() => setItems(x => x.filter(i => i.id !== id)), c.sticker ? 3400 : c.big ? 2600 : 1200)
    }
    return () => { pushCelebration = null }
  }, [])
  return (
    <>
      {items.map(c => (
        <div key={c.id}>
          {c.big && <Confetti />}
          {!c.sticker && <div className="toast-star"><Icon.star /></div>}
          {c.sticker && (
            <div className="overlay" style={{ background: 'rgba(27,42,74,.35)' }}>
              <div className="card center pop-in" style={{ gap: 6 }}>
                <Noor mood="cheer" size={110} />
                <div className="h2">New sticker!</div>
                <div className="ur" style={{ fontSize: 22 }}>نیا اسٹیکر</div>
                <Art id={c.sticker} size={150} className="bob" />
              </div>
            </div>
          )}
        </div>
      ))}
    </>
  )
}

export function Confetti({ n = 70 }: { n?: number }) {
  const colors = ['#FFD966', '#7EC8F2', '#8FDCC2', '#FF8A80', '#C7B3F5', '#FFC9A8']
  return (
    <div className="confetti">
      {Array.from({ length: n }, (_, i) => (
        <i key={i} style={{
          left: `${(i * 37) % 100}%`, background: colors[i % colors.length],
          animationDuration: `${1.6 + ((i * 13) % 10) / 8}s`, animationDelay: `${((i * 7) % 10) / 20}s`,
        }} />
      ))}
    </div>
  )
}

/** Hook used by every activity: correct answers earn a star with praise; wrong answers get gentle encouragement. */
export function useReward() {
  const { award, settings } = useStore()
  return {
    correct(activity?: string, opts: { big?: boolean; speak?: boolean } = {}) {
      sfx(opts.big ? 'celebrate' : 'correct')
      window.setTimeout(() => sfx('star', 0.6), 250)
      const sticker = award(1, activity)
      pushCelebration?.({ big: !!opts.big, sticker })
      if (opts.speak !== false) sayBi(pick(PHRASES.praise), settings.lang)
      return sticker
    },
    tryAgain(speak = true) {
      sfx('try', 0.6)
      if (speak) sayBi(pick(PHRASES.try_again), settings.lang)
    },
    finish(activity?: string) {
      sfx('celebrate')
      const sticker = award(3, activity)
      pushCelebration?.({ big: true, sticker })
      sayBi(PHRASES.noor.great_job ?? { en: 'Great job!', ur: 'بہت خوب!' }, settings.lang)
    },
  }
}

/* ---------------- Noor speech bubble ---------------- */
export function NoorSays({ text, mood = 'talk', size = 120, onClick }: { text: Bi | null; mood?: NoorMood; size?: number; onClick?: () => void }) {
  const { settings } = useStore()
  return (
    <div className="row" style={{ alignItems: 'flex-end', flexWrap: 'nowrap', gap: 6 }}>
      <Noor mood={mood} size={size} onClick={onClick} />
      {text && (
        <div className="card pop-in" style={{ padding: '10px 18px', borderRadius: 24, maxWidth: 420 }}>
          {settings.lang !== 'ur' && <div style={{ fontSize: 22, fontWeight: 800 }}>{text.en}</div>}
          {settings.lang !== 'en' && <div className="ur" style={{ fontSize: 20 }}>{text.ur}</div>}
        </div>
      )}
    </div>
  )
}

export function SpeakButton({ item, size = 60 }: { item: { en?: string; ur?: string }; size?: number }) {
  const sayIt = useSay()
  return (
    <button className="round-btn" style={{ width: size, height: size }} aria-label="Listen" onClick={() => sayIt(item)}>
      <Icon.speaker />
    </button>
  )
}

/** Spoken instruction such as "Find the" + "cow" / "گائے" + "تلاش کریں", as separate clips. */
export function instructionParts(key: string, mode: LangMode, word?: { en?: string; ur?: string }): [string, Lang][] {
  const ins = PHRASES.instructions[key] ?? FALLBACK_INS[key]
  const parts: [string, Lang][] = []
  if (!ins) return parts
  if (mode !== 'ur') {
    parts.push([ins.en, 'en'])
    if (word?.en) parts.push([word.en, 'en'])
  }
  if (mode !== 'en') {
    if (word?.ur) parts.push([word.ur, 'ur'])
    parts.push([ins.ur, 'ur'])
  }
  return parts
}
const FALLBACK_INS: Record<string, Bi> = {
  find: { en: 'Find the', ur: 'تلاش کریں' },
  match: { en: 'Match the pairs', ur: 'جوڑے ملائیں' },
  trace: { en: 'Trace the letter', ur: 'حرف پر لکیر کھینچیں' },
  colour: { en: 'Colour the picture', ur: 'تصویر میں رنگ بھریں' },
  count: { en: 'How many?', ur: 'کتنے ہیں؟' },
  memory: { en: 'Find the matching cards', ur: 'ایک جیسے کارڈ تلاش کریں' },
  sort: { en: 'Put each picture in its home', ur: 'ہر تصویر کو اس کے گھر میں رکھیں' },
  odd_one_out: { en: 'Which one is different?', ur: 'کون سا مختلف ہے؟' },
  listen: { en: 'Listen and choose', ur: 'سنیں اور چنیں' },
}

export function useInstruction() {
  const { settings } = useStore()
  return (key: string, word?: { en?: string; ur?: string }) => say(...instructionParts(key, settings.lang, word))
}

export { say }
