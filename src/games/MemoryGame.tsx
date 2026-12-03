import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import Art from '../art'
import { sayBi, sfx } from '../audio'
import { allItems, sample, shuffle, WORLD } from '../data'
import Noor from '../noor/Noor'
import { useStore } from '../store'
import { useReward } from '../ui/kit'
import { GameShell } from './common'

export default function MemoryGame() {
  const [sp] = useSearchParams()
  const cat = sp.get('cat')
  const { profile, settings } = useStore()
  const reward = useReward()
  const pairs = profile?.band === 'little' ? 3 : profile?.band === 'explorer' ? 4 : 6
  const [seed, setSeed] = useState(0)
  const pool = (cat ? WORLD.find(c => c.id === cat)?.items.filter(i => i.art) : null) ?? allItems()
  const cards = useMemo(() => shuffle(sample(pool, pairs).flatMap(it => [{ key: it.id + 'a', it }, { key: it.id + 'b', it }])), [seed, pairs]) // eslint-disable-line react-hooks/exhaustive-deps
  const [open, setOpen] = useState<string[]>([])
  const [found, setFound] = useState<string[]>([])
  const finished = found.length === pairs && pairs > 0

  useEffect(() => { setOpen([]); setFound([]) }, [seed])
  useEffect(() => { if (finished) window.setTimeout(() => reward.finish('game:memory'), 500) }, [finished]) // eslint-disable-line react-hooks/exhaustive-deps

  const flip = (key: string) => {
    if (open.length === 2 || open.includes(key)) return
    const c = cards.find(x => x.key === key)!
    if (found.includes(c.it.id)) return
    sfx('pop')
    const next = [...open, key]
    setOpen(next)
    if (next.length === 2) {
      const [a, b] = next.map(k => cards.find(x => x.key === k)!)
      if (a.it.id === b.it.id) {
        window.setTimeout(() => { setFound(f => [...f, a.it.id]); setOpen([]); sayBi(a.it, settings.lang); reward.correct('game:memory', { speak: false }) }, 450)
      } else {
        window.setTimeout(() => { setOpen([]); sfx('try', 0.4) }, 1000)
      }
    }
  }
  const cols = pairs <= 3 ? 3 : 4
  return (
    <GameShell title="Memory" titleUr="یادداشت" bg="candy" rounds={pairs} round={found.length} finished={finished} onRestart={() => setSeed(s => s + 1)}>
      <div className="center" style={{ gap: 12 }}>
        <div style={{ display: 'grid', gridTemplateColumns: `repeat(${cols}, minmax(0, 150px))`, gap: 12, width: '100%', justifyContent: 'center' }}>
          {cards.map(c => {
            const up = open.includes(c.key) || found.includes(c.it.id)
            return (
              <button key={c.key} onClick={() => flip(c.key)} className="mem-card" aria-label="Card">
                <div className={`mem-inner ${up ? 'up' : ''}`}>
                  <div className="mem-face mem-back"><Noor size={70} mood="idle" /></div>
                  <div className="mem-face mem-front" style={{ background: found.includes(c.it.id) ? '#C9F2D9' : '#fff' }}><Art id={c.it.art} size={96} /></div>
                </div>
              </button>
            )
          })}
        </div>
      </div>
      <style>{`
        .mem-card { aspect-ratio: 1; perspective: 800px; }
        .mem-inner { position: relative; width: 100%; height: 100%; transition: transform .45s; transform-style: preserve-3d; }
        .mem-inner.up { transform: rotateY(180deg); }
        .mem-face { position: absolute; inset: 0; border-radius: 22px; border: 4px solid #2B3550; display: grid; place-items: center; backface-visibility: hidden; box-shadow: 0 6px 0 rgba(27,42,74,.16); }
        .mem-back { background: repeating-linear-gradient(45deg, #7EC8F2 0 14px, #A9DDF7 14px 28px); }
        .mem-front { transform: rotateY(180deg); }
        .mem-face svg { max-width: 80%; max-height: 80%; }
      `}</style>
    </GameShell>
  )
}
