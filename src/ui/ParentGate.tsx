import { useMemo, useState } from 'react'
import { sfx } from '../audio'
import { Icon } from './icons'

/** Adult check before settings, links and profile changes: a multiplication typed on a keypad. */
export default function ParentGate({ onPass, onCancel }: { onPass: () => void; onCancel: () => void }) {
  const [a, b] = useMemo(() => [3 + Math.floor(Math.random() * 7), 4 + Math.floor(Math.random() * 6)], [])
  const [val, setVal] = useState('')
  const [wrong, setWrong] = useState(false)
  const press = (d: string) => {
    sfx('tap', 0.5)
    setWrong(false)
    const next = (val + d).slice(0, 3)
    setVal(next)
    if (next.length >= String(a * b).length) {
      if (Number(next) === a * b) onPass()
      else { setWrong(true); window.setTimeout(() => setVal(''), 500) }
    }
  }
  return (
    <div className="overlay" role="dialog" aria-modal="true" aria-label="Grown ups only">
      <div className="card center pop-in" style={{ gap: 12 }}>
        <div className="row" style={{ gap: 10 }}><span style={{ width: 40, display: 'inline-block' }}><Icon.lock /></span><span className="h2">Grown ups only</span></div>
        <div className="ur" style={{ fontSize: 18 }}>صرف والدین کے لیے</div>
        <p style={{ margin: 0, fontSize: 20 }}>To continue, type the answer:</p>
        <div style={{ fontSize: 40, fontWeight: 800 }}>{a} × {b} = <span className={wrong ? 'shake-soft' : ''} style={{ display: 'inline-block', minWidth: 70, borderBottom: '4px solid #1B2A4A', color: wrong ? '#C2414B' : undefined }}>{val || ' '}</span></div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 70px)', gap: 10 }}>
          {['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '<'].map((d, i) =>
            d === '' ? <span key={i} /> : (
              <button key={i} className="btn white" style={{ minHeight: 60, padding: 0, fontSize: 26 }}
                onClick={() => (d === '<' ? setVal(v => v.slice(0, -1)) : press(d))}>{d === '<' ? 'Del' : d}</button>
            ))}
        </div>
        <button className="btn mint" onClick={onCancel} style={{ marginTop: 6 }}>Back</button>
      </div>
    </div>
  )
}
