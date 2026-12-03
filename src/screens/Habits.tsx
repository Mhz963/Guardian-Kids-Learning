import { useEffect, useState } from 'react'
import Art from '../art'
import { sayBi, sfx } from '../audio'
import { HABIT_CATS, HABITS, type Habit } from '../data'
import Noor from '../noor/Noor'
import { useStore } from '../store'
import { Icon } from '../ui/icons'
import { BiLabel, Page, Tile, useReward } from '../ui/kit'

export default function Habits() {
  const { settings } = useStore()
  const [open, setOpen] = useState<Habit | null>(null)
  const [cat, setCat] = useState<string | null>(null)
  const cats = HABIT_CATS.filter(c => c.id !== 'deen' || settings.islamic)
  const c = cats.find(x => x.id === cat)
  return (
    <Page title="Good Habits" titleUr="اچھی عادتیں" bg="home" back="/home">
      {open ? <HabitSteps h={open} onClose={() => setOpen(null)} />
        : !c ? (
          <div className="grid big">
            {cats.map(g => (
              <Tile key={g.id} art={g.art} en={g.en} ur={g.ur} color={g.color} artSize={104}
                onClick={() => { sfx('pop'); sayBi(g, settings.lang); setCat(g.id) }} />
            ))}
          </div>
        ) : (
          <>
            <div className="row" style={{ justifyContent: 'center', marginBottom: 14 }}>
              <button className="pill" style={{ whiteSpace: 'nowrap' }} onClick={() => { sfx('tap'); setCat(null) }}><Icon.back /> All habits</button>
              <span className="pill on" style={{ background: c.color }}><BiLabel en={c.en} ur={c.ur} size={18} /></span>
            </div>
            <div className="grid big">
              {HABITS.filter(h => h.cat === c.id).map(h => (
                <Tile key={h.id} art={h.art ?? h.steps[0]?.art} en={h.en} ur={h.ur} color={h.color} artSize={104}
                  onClick={() => { sayBi(h, settings.lang); setOpen(h) }} />
              ))}
            </div>
          </>
        )}
    </Page>
  )
}

function HabitSteps({ h, onClose }: { h: Habit; onClose: () => void }) {
  const { settings } = useStore()
  const reward = useReward()
  const [i, setI] = useState(0)
  const s = h.steps[i]
  useEffect(() => { if (s) { const t = window.setTimeout(() => sayBi(s, settings.lang), 300); return () => window.clearTimeout(t) } }, [i]) // eslint-disable-line react-hooks/exhaustive-deps
  const next = () => {
    sfx('page')
    if (i + 1 < h.steps.length) setI(i + 1)
    else { reward.finish(`habit:${h.id}`); onClose() }
  }
  return (
    <div className="center" style={{ gap: 14 }}>
      <BiLabel en={h.en} ur={h.ur} size={30} />
      <div className="row" style={{ justifyContent: 'center', gap: 8 }}>
        {h.steps.map((_, k) => <span key={k} style={{ width: 18, height: 18, borderRadius: '50%', border: '3px solid #2B3550', background: k <= i ? '#8FDCC2' : '#fff' }} />)}
      </div>
      <div className="card center pop-in" key={i} style={{ gap: 8, maxWidth: 640, width: '100%', background: h.color }}>
        <div style={{ fontSize: 64, fontWeight: 800, lineHeight: 1, color: '#fff', textShadow: '0 3px 0 #2B3550' }}>{i + 1}</div>
        <Art id={s?.art ?? h.art} size={170} className="bob" />
        {settings.lang !== 'ur' && <p style={{ fontSize: 26, fontWeight: 800, margin: 0 }}>{s?.en}</p>}
        {settings.lang !== 'en' && <p className="ur" style={{ fontSize: 24, margin: 0 }}>{s?.ur}</p>}
      </div>
      <div className="row" style={{ justifyContent: 'center' }}>
        <button className="btn white" onClick={onClose}><Icon.back /></button>
        <button className="btn sky" onClick={() => s && sayBi(s, settings.lang)}><Icon.speaker /></button>
        <button className="btn" onClick={next}>{i + 1 < h.steps.length ? <>Next <Icon.next /></> : <>I can do it! <Icon.check /></>}</button>
      </div>
      <Noor mood="idle" size={100} />
    </div>
  )
}
