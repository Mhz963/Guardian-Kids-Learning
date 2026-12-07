import { useEffect, useRef, useState } from 'react'
import { say, sfx, type Lang } from '../audio'
import { NUMBERS, PHONICS, QAIDA, sample } from '../data'
import { useStore } from '../store'
import { useReward } from '../ui/kit'
import { GameShell } from './common'

type Bubble = { id: number; label: string; x: number; dur: number; color: string; born: number }
const COLORS = ['#7EC8F2', '#8FDCC2', '#FFC9A8', '#FFD966', '#C7B3F5', '#FF8A80']
const ROUNDS = 6

/** Bubbles float up; pop the one Noor asks for. Letters, Urdu letters or numbers by age. */
export default function BubbleGame() {
  const { profile, settings } = useStore()
  const reward = useReward()
  const mode: 'en' | 'ur' | 'num' = settings.lang === 'ur' ? 'ur' : profile?.band === 'little' ? 'num' : Math.random() < 0.5 || settings.lang === 'en' ? 'en' : 'ur'
  const [modeLocked] = useState(mode)
  const pool: { label: string; spoken: [string, Lang] }[] =
    modeLocked === 'num' ? NUMBERS.slice(0, 10).map(n => ({ label: String(n.n), spoken: [n.en, 'en'] }))
      : modeLocked === 'ur' ? QAIDA.slice(0, 20).map(q => ({ label: q.ch, spoken: [q.say_ur, 'ur'] }))
        : PHONICS.map(p => ({ label: p.upper, spoken: [p.letter, 'en'] }))
  const [round, setRound] = useState(0)
  const [seed, setSeed] = useState(0)
  const [target, setTarget] = useState(() => pool[0])
  const [bubbles, setBubbles] = useState<Bubble[]>([])
  const [popped, setPopped] = useState<number[]>([])
  const idRef = useRef(0)
  const finished = round >= ROUNDS

  useEffect(() => {
    if (finished || !pool.length) return
    const tgt = sample(pool, 1)[0]
    setTarget(tgt)
    const t = window.setTimeout(() => say(...(modeLocked === 'ur' ? [['تلاش کریں', 'ur'] as [string, Lang]] : [['Pop the', 'en'] as [string, Lang]]), tgt.spoken), 300)
    return () => window.clearTimeout(t)
  }, [round, seed]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (finished || !pool.length) return
    const spawn = () => {
      const others = sample(pool.filter(p => p.label !== target.label), 3)
      const label = Math.random() < 0.38 ? target.label : others[Math.floor(Math.random() * others.length)]?.label ?? target.label
      const b: Bubble = { id: idRef.current++, label, x: 6 + Math.random() * 80, dur: 7 + Math.random() * 3, color: COLORS[Math.floor(Math.random() * COLORS.length)], born: Date.now() }
      setBubbles(bs => [...bs.filter(x => Date.now() - x.born < x.dur * 1000), b])
    }
    spawn()
    const iv = window.setInterval(spawn, 900)
    return () => window.clearInterval(iv)
  }, [target, finished]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (finished) { setBubbles([]); reward.finish('game:bubbles') } }, [finished]) // eslint-disable-line react-hooks/exhaustive-deps

  const pop = (b: Bubble) => {
    if (popped.includes(b.id)) return
    setPopped(p => [...p, b.id])
    sfx('pop')
    if (b.label === target.label) {
      reward.correct('game:bubbles', { speak: false })
      setBubbles([])
      window.setTimeout(() => setRound(r => r + 1), 700)
    } else {
      sfx('try', 0.35)
    }
  }

  return (
    <GameShell title="Bubble pop" titleUr="بلبلے پھوڑیں" bg="sea" rounds={ROUNDS} round={round} finished={finished} onRestart={() => { setRound(0); setSeed(s => s + 1) }}>
      <div className="center" style={{ gap: 10 }}>
        <button className="card row" onClick={() => say(target.spoken)} style={{ padding: '8px 24px', gap: 12 }}>
          <span style={{ fontSize: 26, fontWeight: 800 }}>Pop</span>
          <span className={modeLocked === 'ur' ? 'ur' : ''} style={{ fontSize: 54, fontWeight: 800, lineHeight: modeLocked === 'ur' ? 1.6 : 1 }}>{target.label}</span>
        </button>
      </div>
      <div style={{ position: 'fixed', inset: 'calc(170px + var(--sat)) 0 0 0', zIndex: 2, overflow: 'hidden' }}>
        {bubbles.map(b => (
          <button key={b.id} onPointerDown={() => pop(b)} className="bubble" style={{ left: `${b.x}%`, animationDuration: `${b.dur}s` }}>
            <span className={`bubble-skin ${popped.includes(b.id) ? 'popped' : ''}`} style={{ background: `radial-gradient(circle at 30% 30%, #ffffffcc, ${b.color}cc 60%, ${b.color})` }}>
              <span className={modeLocked === 'ur' ? 'ur' : ''} style={{ lineHeight: modeLocked === 'ur' ? 1.6 : 1 }}>{b.label}</span>
            </span>
          </button>
        ))}
      </div>
      <style>{`
        .bubble { position: absolute; bottom: -130px; width: 110px; height: 110px; animation: rise linear forwards; }
        .bubble-skin { width: 100%; height: 100%; border-radius: 50%; border: 4px solid rgba(255,255,255,.9); display: grid; place-items: center;
          box-shadow: inset -8px -10px 0 rgba(0,0,0,.06), 0 6px 18px rgba(27,42,74,.15); font-size: 46px; font-weight: 800; color: #1B2A4A; }
        .bubble-skin.popped { animation: popbub .25s ease-out forwards !important; }
        @keyframes rise { from { transform: translateY(0) translateX(0); } 50% { transform: translateY(-50vh) translateX(18px); } to { transform: translateY(-105vh) translateX(-10px); } }
        @keyframes popbub { to { transform: scale(1.6); opacity: 0; } }
      `}</style>
    </GameShell>
  )
}

