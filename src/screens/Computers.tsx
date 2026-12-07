import { useEffect, useRef, useState, type PointerEvent as RPointerEvent } from 'react'
import Art from '../art'
import { say, sayBi, sfx, type Lang } from '../audio'
import { TECH_CATS, type WorldItem } from '../data'
import Noor from '../noor/Noor'
import { useStore } from '../store'
import { Icon } from '../ui/icons'
import { BiLabel, Page, Tile, useReward } from '../ui/kit'

/** Computers and technology: devices, parts, how to use them and staying safe, plus a "Try it" practice. */
export default function Computers() {
  const { settings, bumpProgress } = useStore()
  const [cat, setCat] = useState<string | null>(null)
  const [open, setOpen] = useState<WorldItem | null>(null)
  const [practice, setPractice] = useState(false)
  const c = TECH_CATS.find(x => x.id === cat)

  const speak = (it: WorldItem) => {
    const parts: [string, Lang][] = []
    if (settings.lang !== 'ur') parts.push([it.en, 'en'])
    if (settings.lang !== 'en') parts.push([it.ur, 'ur'])
    if (it.use_en && settings.lang !== 'ur') parts.push([it.use_en, 'en'])
    if (it.use_ur && settings.lang !== 'en') parts.push([it.use_ur, 'ur'])
    say(...parts)
  }

  return (
    <Page title="Computers" titleUr="کمپیوٹر" bg="home" back="/home">
      {practice ? <TryIt onClose={() => setPractice(false)} />
        : !c ? (
          <>
            <div className="grid big">
              {TECH_CATS.map(g => (
                <Tile key={g.id} art={g.art} en={g.en} ur={g.ur} color={g.color} artSize={104}
                  onClick={() => { sfx('pop'); sayBi(g, settings.lang); setCat(g.id) }} />
              ))}
              <Tile art="it_click" en="Try it" ur="خود کر کے دیکھیں" color="#C9B6F2" artSize={104}
                onClick={() => { sfx('pop'); setPractice(true) }} />
            </div>
          </>
        ) : (
          <>
            <div className="row" style={{ justifyContent: 'center', marginBottom: 14 }}>
              <button className="pill" style={{ whiteSpace: 'nowrap' }} onClick={() => { sfx('tap'); setCat(null) }}><Icon.back /> All topics</button>
              <span className="pill on" style={{ background: c.color }}><BiLabel en={c.en} ur={c.ur} size={18} /></span>
            </div>
            <div className="grid">
              {c.items.map((it, k) => (
                <button key={it.id} className="tile pop-in" style={{ animationDelay: `${Math.min(k, 16) * 25}ms` }}
                  onClick={() => { sfx('pop'); speak(it); bumpProgress(`tech:${c.id}`); setOpen(it) }}>
                  <Art id={it.art} size={96} className="art" />
                  <BiLabel en={it.en} ur={it.ur} />
                </button>
              ))}
            </div>
          </>
        )}
      {open && (
        <div className="overlay" onClick={() => setOpen(null)}>
          <div className="card center pop-in" style={{ gap: 6 }} onClick={e => e.stopPropagation()}>
            <Art id={open.art} size={220} className="bob" />
            <BiLabel en={open.en} ur={open.ur} size={40} />
            {open.use_en && settings.lang !== 'ur' && <p style={{ fontSize: 24, fontWeight: 700, margin: '4px 0 0', maxWidth: 560, textAlign: 'center' }}>{open.use_en}</p>}
            {open.use_ur && settings.lang !== 'en' && <p className="ur" style={{ fontSize: 24, margin: 0, maxWidth: 560, textAlign: 'center' }}>{open.use_ur}</p>}
            <div className="row" style={{ justifyContent: 'center' }}>
              <button className="btn sky" onClick={() => speak(open)}><Icon.speaker /> Again</button>
              <button className="btn" onClick={() => setOpen(null)}>Done</button>
            </div>
            <div style={{ position: 'absolute', left: -30, bottom: -20 }}><Noor mood="cheer" size={90} /></div>
          </div>
        </div>
      )}
    </Page>
  )
}

/* ---------------- Try it: tap, double tap, drag and type ---------------- */

const TASKS = [
  { id: 'tap', en: 'Tap the star', ur: 'ستارے کو ٹیپ کریں' },
  { id: 'double', en: 'Double tap the balloon', ur: 'غبارے کو دو بار جلدی سے ٹیپ کریں' },
  { id: 'drag', en: 'Drag the apple into the basket', ur: 'سیب کو کھینچ کر ٹوکری میں ڈالیں' },
  { id: 'type', en: 'Type the word', ur: 'یہ لفظ ٹائپ کریں' },
]
const WORDS = ['CAT', 'SUN', 'HEN', 'CUP', 'BUS', 'DOG', 'PEN', 'HAT', 'BED', 'BOX', 'FOX', 'COW']
const SPOTS = [[20, 30], [70, 25], [45, 60], [15, 70], [78, 68], [50, 20]]

function TryIt({ onClose }: { onClose: () => void }) {
  const { settings } = useStore()
  const reward = useReward()
  const [t, setT] = useState(0)
  const task = TASKS[t]
  useEffect(() => { const id = window.setTimeout(() => sayBi(task, settings.lang), 350); return () => window.clearTimeout(id) }, [t]) // eslint-disable-line react-hooks/exhaustive-deps
  const done = () => {
    if (t + 1 < TASKS.length) { reward.correct('tech:try', { big: true }); window.setTimeout(() => setT(t + 1), 1600) }
    else { reward.finish('tech:try'); window.setTimeout(onClose, 1800) }
  }
  return (
    <div className="center" style={{ gap: 12 }}>
      <div className="row" style={{ justifyContent: 'center', gap: 8 }}>
        {TASKS.map((_, k) => <span key={k} style={{ width: 18, height: 18, borderRadius: '50%', border: '3px solid #2B3550', background: k <= t ? '#8FDCC2' : '#fff' }} />)}
      </div>
      <button className="card" style={{ padding: '8px 22px', cursor: 'pointer' }} onClick={() => sayBi(task, settings.lang)}>
        <BiLabel en={task.en} ur={task.ur} size={28} />
      </button>
      <div className="card" style={{ position: 'relative', width: 'min(92vw, 720px)', height: 'min(52vh, 440px)', padding: 0, overflow: 'hidden', touchAction: 'none', userSelect: 'none' }}>
        {task.id === 'tap' && <TapTask key={t} onDone={done} />}
        {task.id === 'double' && <DoubleTask key={t} onDone={done} />}
        {task.id === 'drag' && <DragTask key={t} onDone={done} />}
        {task.id === 'type' && <TypeTask key={t} onDone={done} />}
      </div>
      <button className="pill" style={{ whiteSpace: 'nowrap' }} onClick={() => { sfx('tap'); onClose() }}><Icon.back /> All topics</button>
    </div>
  )
}

/** Tap the star three times; it hops to a new spot after each tap. */
function TapTask({ onDone }: { onDone: () => void }) {
  const [n, setN] = useState(0)
  const [x, y] = SPOTS[n % SPOTS.length]
  return (
    <>
      <div style={{ position: 'absolute', top: 10, insetInlineEnd: 16, fontSize: 26, fontWeight: 800 }}>{n} / 3</div>
      {n < 3 && (
        <button key={n} className="pop-in" aria-label="star" onPointerDown={() => { sfx('pop'); const k = n + 1; setN(k); if (k === 3) onDone() }}
          style={{ position: 'absolute', left: `${x}%`, top: `${y}%`, transform: 'translate(-50%,-50%)', background: 'none', border: 0, cursor: 'pointer' }}>
          <Art id="star" size={110} className="bob" />
        </button>
      )}
    </>
  )
}

/** Two quick taps pop the balloon; a single tap only wiggles it. */
function DoubleTask({ onDone }: { onDone: () => void }) {
  const last = useRef(0)
  const [popped, setPopped] = useState(false)
  const [wig, setWig] = useState(0)
  const tap = () => {
    if (popped) return
    const now = Date.now()
    if (now - last.current < 450) { setPopped(true); sfx('pop'); onDone() }
    else { last.current = now; setWig(w => w + 1); sfx('tap') }
  }
  return (
    <div className="center" style={{ height: '100%' }}>
      {!popped
        ? <button key={wig} aria-label="balloon" className={wig ? 'mv-wiggle' : 'mv-float'} onPointerDown={tap} style={{ background: 'none', border: 0, cursor: 'pointer' }}><Art id="balloon" size={180} /></button>
        : <div className="pop-in"><Art id="star" size={120} /></div>}
    </div>
  )
}

/** Hold the apple and move it into the basket. */
function DragTask({ onDone }: { onDone: () => void }) {
  const box = useRef<HTMLDivElement>(null)
  const [pos, setPos] = useState({ x: 18, y: 50 })
  const [held, setHeld] = useState(false)
  const [inBasket, setIn] = useState(false)
  const move = (e: RPointerEvent) => {
    if (!held || !box.current) return
    const r = box.current.getBoundingClientRect()
    setPos({ x: Math.max(5, Math.min(95, ((e.clientX - r.left) / r.width) * 100)), y: Math.max(8, Math.min(92, ((e.clientY - r.top) / r.height) * 100)) })
  }
  const drop = () => {
    if (!held) return
    setHeld(false)
    if (pos.x > 64 && pos.y > 40) { setIn(true); setPos({ x: 78, y: 60 }); sfx('pop'); onDone() }
    else { sfx('try', 0.5); setPos({ x: 18, y: 50 }) }
  }
  return (
    <div ref={box} style={{ position: 'absolute', inset: 0 }} onPointerMove={move} onPointerUp={drop} onPointerCancel={drop}>
      <div style={{ position: 'absolute', left: '78%', top: '64%', transform: 'translate(-50%,-50%)' }}><Art id="basket" size={170} /></div>
      {!inBasket && (
        <div aria-label="apple" onPointerDown={e => { (e.currentTarget.parentElement as HTMLElement).setPointerCapture(e.pointerId); setHeld(true); sfx('tap') }}
          style={{ position: 'absolute', left: `${pos.x}%`, top: `${pos.y}%`, transform: `translate(-50%,-50%) scale(${held ? 1.15 : 1})`, cursor: held ? 'grabbing' : 'grab', transition: held ? 'none' : 'left .3s, top .3s' }}>
          <Art id="apple" size={100} className={held ? '' : 'mv-float'} />
        </div>
      )}
      {inBasket && <div className="pop-in" style={{ position: 'absolute', left: '78%', top: '46%', transform: 'translate(-50%,-50%)' }}><Art id="apple" size={80} /></div>}
      {!held && !inBasket && <svg viewBox="0 0 100 20" style={{ position: 'absolute', left: '32%', top: '46%', width: '28%' }}><path d="M2 10 H88 M78 2 L92 10 L78 18" fill="none" stroke="#2B3550" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="6 6" opacity={0.5} /></svg>}
    </div>
  )
}

/** Type a short word on the big on-screen keys (a real keyboard works too). */
function TypeTask({ onDone }: { onDone: () => void }) {
  const [word] = useState(() => WORDS[Math.floor(Math.random() * WORDS.length)])
  const [got, setGot] = useState('')
  const keys = useState(() => {
    const extra = 'ABCDEFGHIJKLMNOPRSTUW'.split('').filter(l => !word.includes(l)).sort(() => Math.random() - 0.5).slice(0, 9 - new Set(word).size)
    return [...new Set(word.split('')), ...extra].sort()
  })[0]
  const press = (l: string) => {
    if (got.length >= word.length) return
    if (l === word[got.length]) {
      sfx('pop'); say([l, 'en'])
      const g = got + l
      setGot(g)
      if (g === word) window.setTimeout(() => { say([word.toLowerCase(), 'en']); onDone() }, 400)
    } else sfx('try', 0.5)
  }
  const pressRef = useRef(press)
  pressRef.current = press
  useEffect(() => {
    const on = (e: KeyboardEvent) => { if (/^[a-z]$/i.test(e.key)) pressRef.current(e.key.toUpperCase()) }
    window.addEventListener('keydown', on)
    return () => window.removeEventListener('keydown', on)
  }, [])
  return (
    <div className="center" style={{ height: '100%', gap: 16, padding: 12 }}>
      <div className="row" style={{ gap: 10, justifyContent: 'center' }}>
        {word.split('').map((l, i) => (
          <span key={i} style={{ width: 64, height: 76, borderRadius: 14, border: '4px solid #2B3550', display: 'grid', placeItems: 'center', fontSize: 46, fontWeight: 900,
            background: i < got.length ? '#8FDCC2' : '#fff', color: i < got.length ? '#2B3550' : '#2B355055' }}>{l}</span>
        ))}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 8, width: 'min(100%, 460px)' }}>
        {keys.map(l => (
          <button key={l} className="btn" style={{ fontSize: 30, fontWeight: 900, padding: '10px 0', minWidth: 0, justifyContent: 'center' }}
            onClick={() => press(l)}>{l}</button>
        ))}
      </div>
    </div>
  )
}
