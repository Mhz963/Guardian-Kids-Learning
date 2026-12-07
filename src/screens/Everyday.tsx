import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import Art from '../art'
import { say, sayBi, sfx, stopVoice, type Lang } from '../audio'
import { EVERYDAY, NUMBERS, type Bi, type Opposite, type OppSide, type MoneyItem } from '../data'
import Noor from '../noor/Noor'
import { BanknoteViewer, hasBanknotes } from './Banknotes'
import { useStore } from '../store'
import { Icon } from '../ui/icons'
import { BiLabel, Page, Tile, useReward } from '../ui/kit'

/* Time, weather and seasons, opposites, adding and taking away, and money. */

type Mode = 'en' | 'ur' | 'both'
/** Speak a sentence made of several bilingual pieces: all the English pieces first, then all the Urdu ones. */
function sayJoined(pieces: Bi[], mode: Mode) {
  const parts: [string, Lang][] = []
  if (mode !== 'ur') pieces.forEach(p => parts.push([p.en, 'en']))
  if (mode !== 'en') pieces.forEach(p => parts.push([p.ur, 'ur']))
  return say(...parts)
}
const num = (n: number): Bi => { const w = NUMBERS.find(x => x.n === n); return w ? { en: w.en, ur: w.ur } : { en: String(n), ur: String(n) } }
const W = EVERYDAY.words
const shuffle = <T,>(a: T[]) => [...a].sort(() => Math.random() - 0.5)
function choices(answer: number, spread: number, min = 0) {
  const set = new Set([answer])
  while (set.size < 3) { const c = answer + Math.round((Math.random() * 2 - 1) * spread); if (c >= min && c !== answer) set.add(c) }
  return shuffle([...set])
}

function Tabs<T extends string>({ tabs, value, onPick }: { tabs: [T, string, string][]; value: T; onPick: (t: T) => void }) {
  const { settings } = useStore()
  return (
    <div className="row" style={{ justifyContent: 'center', marginBottom: 14 }}>
      {tabs.map(([id, en, ur]) => (
        <button key={id} className={`pill ${value === id ? 'on' : ''}`} onClick={() => { sfx('tap'); onPick(id); sayBi({ en, ur }, settings.lang) }}>
          {settings.lang !== 'ur' && en} {settings.lang !== 'en' && <span className="ur" style={{ fontSize: settings.lang === 'ur' ? 19 : 15 }}>{ur}</span>}
        </button>
      ))}
    </div>
  )
}

type Card = { id: string; en: string; ur: string; art?: string | null; use_en?: string; use_ur?: string }
/** Big card for one thing: picture, name and a sentence about it, spoken aloud. */
function CardOverlay({ it, onClose, children }: { it: Card; onClose: () => void; children?: ReactNode }) {
  const { settings } = useStore()
  const speak = () => {
    const parts: [string, Lang][] = []
    if (settings.lang !== 'ur') { parts.push([it.en, 'en']); if (it.use_en) parts.push([it.use_en, 'en']) }
    if (settings.lang !== 'en') { parts.push([it.ur, 'ur']); if (it.use_ur) parts.push([it.use_ur, 'ur']) }
    say(...parts)
  }
  useEffect(() => { speak(); return () => stopVoice() }, [it.id]) // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="overlay" onClick={onClose}>
      <div className="card center pop-in" style={{ gap: 6, maxWidth: 620 }} onClick={e => e.stopPropagation()}>
        {children ?? (it.art && <Art id={it.art} size={200} className="bob" />)}
        <BiLabel en={it.en} ur={it.ur} size={40} />
        {it.use_en && settings.lang !== 'ur' && <p style={{ fontSize: 22, fontWeight: 700, margin: 0, textAlign: 'center' }}>{it.use_en}</p>}
        {it.use_ur && settings.lang !== 'en' && <p className="ur" style={{ fontSize: 22, margin: 0, textAlign: 'center' }}>{it.use_ur}</p>}
        <div className="row" style={{ justifyContent: 'center' }}>
          <button className="btn sky" onClick={speak}><Icon.speaker /> Again</button>
          <button className="btn" onClick={onClose}>Done</button>
        </div>
      </div>
    </div>
  )
}

function CardGrid({ items, group, colors }: { items: Card[]; group: string; colors: string[] }) {
  const { bumpProgress } = useStore()
  const [open, setOpen] = useState<Card | null>(null)
  return (
    <>
      <div className="grid">
        {items.map((it, k) => (
          <Tile key={it.id} art={it.art ?? undefined} en={it.en} ur={it.ur} color={colors[k % colors.length]}
            onClick={() => { bumpProgress(`${group}:${it.id}`); setOpen(it) }} />
        ))}
      </div>
      {open && <CardOverlay it={open} onClose={() => setOpen(null)} />}
    </>
  )
}

/* ---------------- Time ---------------- */

export function Clock({ h, m, size = 220 }: { h: number; m: number; size?: number }) {
  const ha = ((h % 12) + m / 60) * 30, ma = m * 6
  return (
    <svg viewBox="0 0 200 200" width={size} height={size} role="img" aria-label={`${h}:${String(m).padStart(2, '0')}`}>
      <circle cx="100" cy="100" r="92" fill="#FFF8EC" stroke="#2B3550" strokeWidth="6" />
      <circle cx="100" cy="100" r="84" fill="none" stroke="#FFD966" strokeWidth="5" />
      {Array.from({ length: 60 }, (_, i) => {
        const a = (i * 6 * Math.PI) / 180, big = i % 5 === 0
        return <line key={i} x1={100 + Math.sin(a) * (big ? 70 : 75)} y1={100 - Math.cos(a) * (big ? 70 : 75)} x2={100 + Math.sin(a) * 79} y2={100 - Math.cos(a) * 79} stroke="#2B3550" strokeWidth={big ? 3 : 1.2} strokeLinecap="round" />
      })}
      {Array.from({ length: 12 }, (_, i) => {
        const n = i + 1, a = (n * 30 * Math.PI) / 180
        return <text key={n} x={100 + Math.sin(a) * 56} y={100 - Math.cos(a) * 56 + 7} textAnchor="middle" fontSize="20" fontWeight="800" fill="#2B3550" fontFamily="inherit">{n}</text>
      })}
      <line x1="100" y1="100" x2={100 + Math.sin((ha * Math.PI) / 180) * 40} y2={100 - Math.cos((ha * Math.PI) / 180) * 40} stroke="#E2574C" strokeWidth="9" strokeLinecap="round" style={{ transition: 'all .6s' }} />
      <line x1="100" y1="100" x2={100 + Math.sin((ma * Math.PI) / 180) * 62} y2={100 - Math.cos((ma * Math.PI) / 180) * 62} stroke="#2B3550" strokeWidth="6" strokeLinecap="round" style={{ transition: 'all .6s' }} />
      <circle cx="100" cy="100" r="7" fill="#2B3550" />
    </svg>
  )
}

function ClockLearn() {
  const { settings, bumpProgress } = useStore()
  const reward = useReward()
  const [i, setI] = useState(() => new Date().getHours() % 12 * 2)
  const [quiz, setQuiz] = useState(false)
  const [q, setQ] = useState(() => Math.floor(Math.random() * 24))
  const t = EVERYDAY.clock[i]
  const qt = EVERYDAY.clock[q]
  const opts = useMemo(() => shuffle([q, ...shuffle(EVERYDAY.clock.map((_, k) => k).filter(k => k !== q)).slice(0, 2)]), [q])
  useEffect(() => { if (!quiz && t) { sayBi(t, settings.lang); bumpProgress('time:clock') } }, [i, quiz]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (quiz) sayBi(W.what_time, settings.lang) }, [q, quiz]) // eslint-disable-line react-hooks/exhaustive-deps
  if (!t) return null
  return (
    <div className="center" style={{ gap: 12 }}>
      <div className="row" style={{ justifyContent: 'center' }}>
        <button className={`pill ${!quiz ? 'on' : ''}`} onClick={() => { sfx('tap'); setQuiz(false) }}>Learn</button>
        <button className={`pill ${quiz ? 'on' : ''}`} onClick={() => { sfx('tap'); setQuiz(true) }}>What time is it?</button>
      </div>
      {!quiz ? (
        <>
          <Clock h={t.h} m={t.m} size={240} />
          <BiLabel en={t.en} ur={t.ur} size={30} />
          <div className="row" style={{ justifyContent: 'center' }}>
            <button className="btn white" onClick={() => { sfx('tap'); setI((i + 23) % 24) }}><Icon.back /></button>
            <button className="btn sky" onClick={() => sayBi(t, settings.lang)}><Icon.speaker /> Again</button>
            <button className="btn" onClick={() => { sfx('tap'); setI((i + 1) % 24) }}><Icon.next /></button>
          </div>
        </>
      ) : (
        <>
          <Clock h={qt.h} m={qt.m} size={240} />
          <BiLabel en={W.what_time.en} ur={W.what_time.ur} size={26} />
          <div className="row" style={{ justifyContent: 'center' }}>
            {opts.map(k => (
              <button key={k} className="btn white" style={{ fontSize: 26, minWidth: 110 }} onClick={() => {
                if (k === q) { reward.correct('time:quiz'); bumpProgress('time:quiz'); window.setTimeout(() => setQ(Math.floor(Math.random() * 24)), 1400) }
                else reward.tryAgain()
              }}>{EVERYDAY.clock[k].h}:{String(EVERYDAY.clock[k].m).padStart(2, '0')}</button>
            ))}
          </div>
        </>
      )}
    </div>
  )
}

const PASTEL = ['#FFD966', '#8FDCC2', '#7EC8F2', '#FFB3C7', '#C9B6F2', '#FFC48C', '#B5E48C']

export function TimeScreen() {
  const { settings } = useStore()
  const [tab, setTab] = useState<'clock' | 'days' | 'months' | 'parts'>('clock')
  const todayIdx = (new Date().getDay() + 6) % 7
  const day = EVERYDAY.days[todayIdx]
  return (
    <Page title="Time and Days" titleUr="وقت اور دن" bg="sky" back="/home">
      <Tabs tabs={[['clock', 'Clock', 'گھڑی'], ['days', 'Days', 'دن'], ['months', 'Months', 'مہینے'], ['parts', 'Morning to night', 'صبح سے رات']]} value={tab} onPick={setTab} />
      {tab === 'clock' && <ClockLearn />}
      {tab === 'days' && (
        <>
          {day && (
            <button className="card row" style={{ margin: '0 auto 14px', cursor: 'pointer', flexWrap: 'nowrap' }}
              onClick={() => sayBi({ en: `Today is ${day.en}`, ur: `آج ${day.ur} ہے` }, settings.lang)}>
              <Noor mood="talk" size={70} />
              <BiLabel en={`Today is ${day.en}`} ur={`آج ${day.ur} ہے`} size={24} />
            </button>
          )}
          <CardGrid items={EVERYDAY.days} group="time:day" colors={PASTEL} />
        </>
      )}
      {tab === 'months' && <CardGrid items={EVERYDAY.months.map(m => ({ ...m, art: null }))} group="time:month" colors={PASTEL} />}
      {tab === 'parts' && <CardGrid items={EVERYDAY.parts_of_day} group="time:part" colors={['#FFE7A8', '#FFD966', '#FFB38A', '#9DB4E8']} />}
    </Page>
  )
}

/* ---------------- Weather and seasons ---------------- */

export function WeatherScreen() {
  const [tab, setTab] = useState<'weather' | 'seasons'>('weather')
  return (
    <Page title="Weather and Seasons" titleUr="موسم" bg="sky" back="/home">
      <Tabs tabs={[['weather', 'Weather', 'موسم کا حال'], ['seasons', 'Seasons', 'موسم']]} value={tab} onPick={setTab} />
      {tab === 'weather' && <CardGrid items={EVERYDAY.weather} group="weather" colors={['#FFE7A8', '#DDE6F2', '#BFE3F7', '#D8F0E4', '#C9C3E6', '#F2F6FB']} />}
      {tab === 'seasons' && <CardGrid items={EVERYDAY.seasons} group="season" colors={['#C8F0B8', '#FFE7A8', '#BFE3F7', '#FFC48C', '#E4EEFA']} />}
    </Page>
  )
}

/* ---------------- Opposites ---------------- */

function fxStyle(fx: OppSide['fx']): CSSProperties {
  switch (fx) {
    case 'big': return { transform: 'scale(1.25)' }
    case 'small': return { transform: 'scale(.55)' }
    case 'high': return { transform: 'translateY(-26%)' }
    case 'low': return { transform: 'translateY(26%) scale(.9)' }
    case 'flip': return { transform: 'scaleX(-1)' }
    case 'dark': return { filter: 'brightness(.45) saturate(.6)' }
    case 'tilt': return { transform: 'rotate(28deg) translateY(10%)', filter: 'saturate(.5)' }
    default: return {}
  }
}
function Side({ s, size }: { s: OppSide; size: number }) {
  if (s.fx === 'many') {
    return <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, auto)', gap: 2, placeItems: 'center' }}>{[0, 1, 2, 3, 4].map(i => <Art key={i} id={s.art} size={size * 0.38} />)}</div>
  }
  return <div style={{ ...fxStyle(s.fx), transition: 'transform .4s' }}><Art id={s.art} size={size} /></div>
}
function PairView({ p, size = 150, onSide }: { p: Opposite; size?: number; onSide?: (s: OppSide) => void }) {
  return (
    <div className="row" style={{ justifyContent: 'center', gap: 18, flexWrap: 'nowrap' }}>
      {[p.a, p.b].map((s, i) => (
        <button key={i} className="tile" style={{ background: i ? '#C9E4F6' : '#FFE7A8', minWidth: size + 30, minHeight: size + 80, overflow: 'hidden' }}
          onClick={() => { sfx('pop'); onSide?.(s) }}>
          <div style={{ height: size + 10, display: 'grid', placeItems: 'center' }}><Side s={s} size={size} /></div>
          <BiLabel en={s.en} ur={s.ur} size={24} />
        </button>
      ))}
    </div>
  )
}

export function OppositesScreen() {
  const { settings, bumpProgress } = useStore()
  const [i, setI] = useState(0)
  const p = EVERYDAY.opposites[i]
  const n = EVERYDAY.opposites.length
  const speakPair = () => sayJoined([p.a, p.b], settings.lang)
  useEffect(() => { if (p) { speakPair(); bumpProgress(`opposite:${p.id}`) } }, [i]) // eslint-disable-line react-hooks/exhaustive-deps
  if (!p) return null
  return (
    <Page title="Opposites" titleUr="الٹ" bg="grass" back="/home">
      <div className="center" style={{ gap: 14 }}>
        <span style={{ fontWeight: 800, opacity: .7 }}>{i + 1} / {n}</span>
        <PairView p={p} size={Math.min(170, Math.round(window.innerWidth / 3.2))} onSide={s => sayBi(s, settings.lang)} />
        <div className="row" style={{ justifyContent: 'center' }}>
          <button className="btn white" onClick={() => { sfx('tap'); setI((i + n - 1) % n) }}><Icon.back /></button>
          <button className="btn sky" onClick={speakPair}><Icon.speaker /> Again</button>
          <button className="btn" onClick={() => { sfx('page'); setI((i + 1) % n) }}><Icon.next /></button>
        </div>
      </div>
    </Page>
  )
}

/* ---------------- Adding and taking away ---------------- */

const COUNTERS = ['apple', 'star', 'ball', 'fish', 'flower', 'balloon', 'banana', 'duck']

function Sum({ kind }: { kind: 'add' | 'take' }) {
  const { settings, bumpProgress } = useStore()
  const reward = useReward()
  const make = () => {
    if (kind === 'add') { const a = 1 + Math.floor(Math.random() * 5), b = 1 + Math.floor(Math.random() * 5); return { a, b, ans: a + b } }
    const a = 3 + Math.floor(Math.random() * 7), b = 1 + Math.floor(Math.random() * (a - 1)); return { a, b, ans: a - b }
  }
  const [q, setQ] = useState(make)
  const [art, setArt] = useState(() => COUNTERS[Math.floor(Math.random() * COUNTERS.length)])
  const [solved, setSolved] = useState(false)
  const opts = useMemo(() => choices(q.ans, 3, kind === 'add' ? 2 : 0), [q, kind])
  const op = kind === 'add' ? W.plus : W.minus
  const ask = () => sayJoined([num(q.a), op, num(q.b), kind === 'add' ? W.how_many_altogether : W.how_many_left], settings.lang)
  useEffect(() => { const t = window.setTimeout(ask, 300); return () => window.clearTimeout(t) }, [q]) // eslint-disable-line react-hooks/exhaustive-deps
  const next = () => { setSolved(false); setArt(COUNTERS[Math.floor(Math.random() * COUNTERS.length)]); setQ(make()) }
  const pick = (c: number) => {
    if (solved) return
    if (c === q.ans) {
      setSolved(true); reward.correct(`maths:${kind}`, { speak: false }); bumpProgress(`maths:${kind}`)
      sayJoined([num(q.a), op, num(q.b), W.equals, num(q.ans)], settings.lang)
      window.setTimeout(next, 3200)
    } else reward.tryAgain()
  }
  const sz = 54
  return (
    <div className="center" style={{ gap: 14 }}>
      <div className="card row" style={{ justifyContent: 'center', gap: 16, flexWrap: 'wrap', minHeight: 150 }}>
        {kind === 'add' ? (
          <>
            <div className="row" style={{ gap: 2, maxWidth: 200, justifyContent: 'center' }}>{Array.from({ length: q.a }, (_, k) => <Art key={k} id={art} size={sz} className="pop-in" />)}</div>
            <span style={{ fontSize: 50, fontWeight: 900 }}>+</span>
            <div className="row" style={{ gap: 2, maxWidth: 200, justifyContent: 'center' }}>{Array.from({ length: q.b }, (_, k) => <Art key={k} id={art} size={sz} className="pop-in" />)}</div>
          </>
        ) : (
          <div className="row" style={{ gap: 2, maxWidth: 420, justifyContent: 'center' }}>
            {Array.from({ length: q.a }, (_, k) => {
              const gone = k >= q.a - q.b
              return (
                <div key={k} style={{ position: 'relative', opacity: gone ? 0.3 : 1, transform: gone ? 'translateY(-8px)' : undefined, transition: 'all .5s' }}>
                  <Art id={art} size={sz} />
                  {gone && <svg viewBox="0 0 10 10" style={{ position: 'absolute', inset: 0 }}><path d="M1 1 L9 9 M9 1 L1 9" stroke="#E2574C" strokeWidth="1.4" strokeLinecap="round" /></svg>}
                </div>
              )
            })}
          </div>
        )}
      </div>
      <div style={{ fontSize: 54, fontWeight: 900, letterSpacing: 4 }}>{q.a} {kind === 'add' ? '+' : '−'} {q.b} = {solved ? q.ans : '?'}</div>
      <div className="row" style={{ justifyContent: 'center' }}>
        {opts.map(c => <button key={c} className="btn white" style={{ fontSize: 34, minWidth: 90 }} onClick={() => pick(c)}>{c}</button>)}
      </div>
      <button className="pill" onClick={ask}><Icon.speaker /> Again</button>
    </div>
  )
}

export function MathsScreen() {
  const [tab, setTab] = useState<'add' | 'take'>('add')
  return (
    <Page title="Adding and Taking Away" titleUr="جمع اور تفریق" bg="grass" back="/home">
      <Tabs tabs={[['add', 'Adding', 'جمع'], ['take', 'Taking away', 'تفریق']]} value={tab} onPick={setTab} />
      <Sum key={tab} kind={tab} />
    </Page>
  )
}

/* ---------------- Money ---------------- */

export function MoneyPic({ m, size = 120 }: { m: MoneyItem; size?: number }) {
  if (m.kind === 'coin') {
    return (
      <svg viewBox="0 0 100 100" width={size >= 1000 ? '100%' : size} height={size >= 1000 ? undefined : size} role="img" aria-label={m.label}>
        <circle cx="50" cy="52" r="44" fill="#00000018" />
        <circle cx="50" cy="48" r="44" fill={m.color} stroke="#2B3550" strokeWidth="3" />
        <circle cx="50" cy="48" r="36" fill="none" stroke="#2B3550" strokeWidth="1.5" strokeDasharray="3 3" opacity=".5" />
        <text x="50" y="56" textAnchor="middle" fontSize={m.label.length > 4 ? 20 : 24} fontWeight="900" fill="#2B3550" fontFamily="inherit">{m.label}</text>
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 180 100" width={size >= 1000 ? '100%' : size * 1.6} height={size >= 1000 ? undefined : size * 0.9} role="img" aria-label={m.label}>
      <rect x="6" y="12" width="168" height="80" rx="10" fill="#00000018" />
      <rect x="4" y="8" width="168" height="80" rx="10" fill={m.color} stroke="#2B3550" strokeWidth="3" />
      <rect x="14" y="18" width="148" height="60" rx="6" fill="none" stroke="#2B3550" strokeWidth="1.5" opacity=".4" />
      <circle cx="130" cy="48" r="20" fill="#FFFFFF66" stroke="#2B3550" strokeWidth="1.5" opacity=".7" />
      <text x="60" y="57" textAnchor="middle" fontSize={m.label.length > 5 ? 21 : 28} fontWeight="900" fill="#2B3550" fontFamily="inherit">{m.label}</text>
    </svg>
  )
}

/** Notes and coins one at a time, drawn large, moved left and right with the arrows or a swipe. */
function BigMoney({ list }: { list: MoneyItem[] }) {
  const { settings, bumpProgress } = useStore()
  const [i, setI] = useState(0)
  const touch = useRef<number | null>(null)
  const m = list[i]
  useEffect(() => { if (m) { sayBi(m, settings.lang); bumpProgress(`money:${m.kind}s`) } }, [i]) // eslint-disable-line react-hooks/exhaustive-deps
  if (!m) return null
  const go = (d: number) => { sfx('page'); setI((i + d + list.length) % list.length) }
  const big = m.kind === 'coin' ? 'min(62vw, 340px)' : 'min(74vw, 760px)'
  return (
    <div className="center" style={{ gap: 12 }}>
      <div className="row" style={{ justifyContent: 'center', alignItems: 'center', gap: 8, flexWrap: 'nowrap', width: '100%' }}>
        <button className="btn white" onClick={() => go(-1)} aria-label="Previous" style={{ flex: 'none', padding: '10px 12px' }}><Icon.back /></button>
        <div key={m.id} className="card pop-in center" style={{ flex: 1, minWidth: 0, maxWidth: 800, minHeight: 'min(50vw, 420px)', padding: 10 }}
          onTouchStart={e => { touch.current = e.touches[0].clientX }}
          onTouchEnd={e => { if (touch.current == null) return; const dx = e.changedTouches[0].clientX - touch.current; touch.current = null; if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1) }}>
          <div style={{ width: big }}><MoneyPic m={m} size={1000} /></div>
        </div>
        <button className="btn" onClick={() => go(1)} aria-label="Next" style={{ flex: 'none', padding: '10px 12px' }}><Icon.next /></button>
      </div>
      <BiLabel en={m.en} ur={m.ur} size={28} />
      <span style={{ fontWeight: 800, opacity: .6 }}>{i + 1} / {list.length}</span>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'center', maxWidth: 800 }}>
        {list.map((x, k) => (
          <button key={x.id} onClick={() => { sfx('tap', 0.4); setI(k) }} aria-label={x.en}
            style={{ padding: 3, borderRadius: 10, background: '#fff', border: `3px solid ${k === i ? '#1B2A4A' : '#fff'}`, boxShadow: '0 2px 0 rgba(0,0,0,.12)' }}>
            <MoneyPic m={x} size={x.kind === 'coin' ? 34 : 24} />
          </button>
        ))}
      </div>
    </div>
  )
}

function MoneyGame({ list }: { list: MoneyItem[] }) {
  const { settings, bumpProgress } = useStore()
  const reward = useReward()
  const gbp = list[0]?.id.startsWith('gbp')
  // small amounts only, so the total stays easy: rupees up to 100, pence below a pound
  const pool = list.filter(m => (gbp ? m.value <= 50 : m.value <= 50))
  const make = () => {
    for (;;) {
      const k = 2 + Math.floor(Math.random() * 2)
      const pick = Array.from({ length: k }, () => pool[Math.floor(Math.random() * pool.length)])
      const total = pick.reduce((a, m) => a + m.value, 0)
      if (total <= (gbp ? 99 : 100)) return { pick, total }
    }
  }
  const [q, setQ] = useState(make)
  const [solved, setSolved] = useState(false)
  const unit = gbp ? W.pence : W.rupees
  const fmt = (v: number) => (gbp ? `${v}p` : `Rs ${v}`)
  const opts = useMemo(() => choices(q.total, Math.max(3, Math.round(q.total / 3)), 1), [q])
  useEffect(() => { const t = window.setTimeout(() => sayBi(W.count_the_money, settings.lang), 300); return () => window.clearTimeout(t) }, [q]) // eslint-disable-line react-hooks/exhaustive-deps
  const choose = (v: number) => {
    if (solved) return
    if (v === q.total) {
      setSolved(true); reward.correct('money', { speak: false }); bumpProgress('money:game')
      sayJoined([num(q.total), unit], settings.lang)
      window.setTimeout(() => { setSolved(false); setQ(make()) }, 3000)
    } else reward.tryAgain()
  }
  return (
    <div className="center" style={{ gap: 14 }}>
      <BiLabel en={W.count_the_money.en} ur={W.count_the_money.ur} size={26} />
      <div className="card row" style={{ justifyContent: 'center', gap: 10, minHeight: 140 }}>
        {q.pick.map((m, k) => <div key={k} className="pop-in" style={{ animationDelay: `${k * 120}ms` }}><MoneyPic m={m} size={m.kind === 'coin' ? 96 : 80} /></div>)}
      </div>
      {solved && <div style={{ fontSize: 40, fontWeight: 900 }}>{fmt(q.total)}</div>}
      <div className="row" style={{ justifyContent: 'center' }}>
        {opts.map(v => <button key={v} className="btn white" style={{ fontSize: 28, minWidth: 110 }} onClick={() => choose(v)}>{fmt(v)}</button>)}
      </div>
    </div>
  )
}

export function MoneyScreen() {
  const { settings, setSettings, bumpProgress } = useStore()
  const [tab, setTab] = useState<'big' | 'learn' | 'count'>('big')
  const [open, setOpen] = useState<MoneyItem | null>(null)
  const list = EVERYDAY.money[settings.currency] ?? EVERYDAY.money.pkr
  return (
    <Page title="Money" titleUr="پیسے" bg="home" back="/home">
      <Tabs tabs={[['big', 'See them big', 'بڑے کر کے دیکھیں'], ['learn', 'Coins and notes', 'سکے اور نوٹ'], ['count', 'Count the money', 'پیسے گنو']]} value={tab} onPick={setTab} />
      <div className="row" style={{ justifyContent: 'center', marginBottom: 12, gap: 6 }}>
        {(['pkr', 'gbp'] as const).map(c => (
          <button key={c} className={`pill ${settings.currency === c ? 'on' : ''}`} style={{ fontSize: 15, padding: '4px 12px' }} onClick={() => { sfx('tap'); setSettings({ currency: c }) }}>
            {c === 'pkr' ? 'Rupees' : 'Pounds'}
          </button>
        ))}
      </div>
      {tab === 'big' && (hasBanknotes(settings.currency) ? <BanknoteViewer currency={settings.currency} /> : <BigMoney key={settings.currency} list={list} />)}
      {tab === 'learn' && (
        <div className="grid">
          {list.map(m => (
            <button key={m.id} className="tile" style={{ background: '#FFF8EC' }} onClick={() => { sfx('pop'); bumpProgress(`money:${m.kind}s`); setOpen(m) }}>
              <MoneyPic m={m} size={m.kind === 'coin' ? 92 : 70} />
              <BiLabel en={m.en} ur={m.ur} size={18} />
            </button>
          ))}
        </div>
      )}
      {tab === 'count' && <MoneyGame key={settings.currency} list={list} />}
      {open && <CardOverlay it={{ id: open.id, en: open.en, ur: open.ur }} onClose={() => setOpen(null)}><MoneyPic m={open} size={open.kind === 'coin' ? 200 : 150} /></CardOverlay>}
    </Page>
  )
}
