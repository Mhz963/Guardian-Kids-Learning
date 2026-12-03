import { useEffect, useMemo, useRef, useState } from 'react'
import Art from '../art'
import { sayBi, sfx } from '../audio'
import { sample, shuffle, WORLD } from '../data'
import { useStore } from '../store'
import { BiLabel, useReward } from '../ui/kit'
import { GameShell } from './common'

/** Drag (or tap then tap a basket) each picture into the right group. */
export default function SortGame() {
  const { settings, profile } = useStore()
  const reward = useReward()
  const [seed, setSeed] = useState(0)
  const per = profile?.band === 'little' ? 2 : 3
  const cats = WORLD.filter(c => c.items.filter(i => i.art).length >= per)
  const setup = useMemo(() => {
    const two = sample(cats, 2)
    const items = shuffle(two.flatMap(c => sample(c.items.filter(i => i.art), per).map(i => ({ ...i, cat: c.id }))))
    return { two, items }
  }, [seed]) // eslint-disable-line react-hooks/exhaustive-deps
  const [placed, setPlaced] = useState<Record<string, string>>({})
  const [sel, setSel] = useState<string | null>(null)
  const [drag, setDrag] = useState<{ id: string; x: number; y: number } | null>(null)
  const [bad, setBad] = useState<string | null>(null)
  const baskets = useRef<Record<string, HTMLDivElement | null>>({})
  const total = setup.items.length
  const done = Object.keys(placed).length
  const finished = total > 0 && done === total

  useEffect(() => { setPlaced({}); setSel(null); sayBi({ en: 'Put each picture in its home', ur: 'ہر تصویر کو اس کے گھر میں رکھیں' }, settings.lang) }, [seed]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (finished) reward.finish('game:sort') }, [finished]) // eslint-disable-line react-hooks/exhaustive-deps

  const drop = (id: string, cat: string) => {
    const it = setup.items.find(i => i.id === id)
    if (!it) return
    if (it.cat === cat) {
      setPlaced(p => ({ ...p, [id]: cat }))
      sayBi(it, settings.lang)
      reward.correct('game:sort', { speak: false })
    } else {
      setBad(id); reward.tryAgain(false)
      window.setTimeout(() => setBad(null), 500)
    }
    setSel(null)
  }
  const basketAt = (x: number, y: number) => {
    for (const [cat, el] of Object.entries(baskets.current)) {
      const r = el?.getBoundingClientRect()
      if (r && x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) return cat
    }
    return null
  }

  if (cats.length < 2) return <GameShell title="Sort" titleUr="ترتیب" rounds={1} round={0} finished onRestart={() => setSeed(s => s + 1)}>{null}</GameShell>

  return (
    <GameShell title="Sort it" titleUr="ترتیب دیں" bg="grass" rounds={total} round={done} finished={finished} onRestart={() => setSeed(s => s + 1)}>
      <div className="center" style={{ gap: 18 }}>
        <div className="row" style={{ justifyContent: 'center', gap: 12, minHeight: 130 }}>
          {setup.items.filter(i => !placed[i.id]).map(i => (
            <div key={i.id} className={`tile ${bad === i.id ? 'shake-soft' : ''}`}
              style={{ width: 130, minHeight: 130, touchAction: 'none', cursor: 'grab', outline: sel === i.id ? '5px solid #3FA3DD' : undefined, opacity: drag?.id === i.id ? 0.3 : 1 }}
              onClick={() => { sfx('pop'); setSel(i.id); sayBi(i, settings.lang) }}
              onPointerDown={e => { (e.target as HTMLElement).setPointerCapture?.(e.pointerId); setDrag({ id: i.id, x: e.clientX, y: e.clientY }) }}
              onPointerMove={e => drag?.id === i.id && setDrag({ id: i.id, x: e.clientX, y: e.clientY })}
              onPointerUp={e => { if (drag?.id === i.id) { const cat = basketAt(e.clientX, e.clientY); setDrag(null); if (cat) drop(i.id, cat) } }}>
              <Art id={i.art} size={100} />
            </div>
          ))}
        </div>
        <div className="row" style={{ justifyContent: 'center', gap: 20, width: '100%' }}>
          {setup.two.map(c => (
            <div key={c.id} ref={el => { baskets.current[c.id] = el }} onClick={() => sel && drop(sel, c.id)}
              className="card center" style={{ flex: '1 1 260px', maxWidth: 420, minHeight: 230, background: c.color, gap: 6, cursor: sel ? 'pointer' : undefined }}>
              <BiLabel en={c.en} ur={c.ur} size={28} />
              <div className="row" style={{ justifyContent: 'center', gap: 4 }}>
                {setup.items.filter(i => placed[i.id] === c.id).map(i => <Art key={i.id} id={i.art} size={70} className="pop-in" />)}
              </div>
              <svg viewBox="0 0 200 60" width="200" height="60"><path d="M10 10 H190 L170 56 H30 Z" fill="#C98A4B" stroke="#2B3550" strokeWidth="4" strokeLinejoin="round" /><path d="M24 24 H176 M32 40 H168" stroke="#A86E36" strokeWidth="4" /></svg>
            </div>
          ))}
        </div>
      </div>
      {drag && (
        <div style={{ position: 'fixed', left: drag.x - 55, top: drag.y - 55, pointerEvents: 'none', zIndex: 90 }}>
          <Art id={setup.items.find(i => i.id === drag.id)?.art} size={110} />
        </div>
      )}
    </GameShell>
  )
}
