import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Art from '../art'
import { say, sfx, stopVoice } from '../audio'
import { NUMBERS } from '../data'
import { useStore } from '../store'
import { Icon } from '../ui/icons'
import { Page } from '../ui/kit'

export const urDigits = (n: number) => String(n).replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[Number(d)])
const COUNT_ART = ['apple', 'star', 'balloon', 'fish', 'butterfly', 'banana', 'duck', 'flower', 'strawberry', 'car']
const TINTS = ['#FFD966', '#8FDCC2', '#7EC8F2', '#FFC9A8', '#C7B3F5', '#FF8A80', '#7ED67A']

export default function Numbers() {
  const nav = useNavigate()
  const { settings } = useStore()
  const max = 100
  const [sel, setSel] = useState<number | null>(null)
  const list = NUMBERS.length ? NUMBERS.slice(0, max) : Array.from({ length: max }, (_, k) => ({ n: k + 1, en: String(k + 1), ur: '', roman: '' }))

  return (
    <Page title="Numbers" titleUr="گنتی" bg="sky" back="/home">
      <div className="row num-actions" style={{ justifyContent: 'center', marginBottom: 16 }}>
        <button className="btn mint" onClick={() => nav('/games/count')}><Icon.star /> Count game</button>
        <button className="btn" onClick={() => nav('/trace/num/0')}><Icon.pencil /> Trace numbers</button>
        <button className="btn sky" onClick={() => nav('/songs')}><Icon.play /> Counting songs</button>
      </div>
      {sel !== null && <CountView n={sel} max={max} onChange={setSel} onClose={() => setSel(null)} />}
      <div className="grid small num-grid">
        {list.map((x, k) => (
          <button key={x.n} className="tile pop-in num-tile" style={{ background: TINTS[k % TINTS.length], animationDelay: `${Math.min(k, 30) * 12}ms` }}
            onClick={() => { sfx('pop'); setSel(x.n) }}>
            <span className="num-big">{x.n}</span>
            {settings.lang !== 'en' && <span className="ur num-ur">{urDigits(x.n)}</span>}
          </button>
        ))}
      </div>
      <style>{`
        .grid.small.num-grid { grid-template-columns: repeat(auto-fill, minmax(96px, 1fr)); }
        .num-tile { min-height: 110px; }
        .num-big { font-size: 44px; font-weight: 800; line-height: 1; }
        .num-ur { font-size: 22px; line-height: 1.6; }
        .count-n { font-size: 110px; }
        .count-ur { font-size: 80px; }
        @media (max-width: 600px) {
          .num-actions { gap: 8px; flex-wrap: wrap; }
          .num-actions .btn { font-size: 15px; padding: 8px 14px; min-height: 0; }
          .num-actions .btn svg { width: 20px; height: 20px; }
          .grid.small.num-grid { grid-template-columns: repeat(auto-fill, minmax(62px, 1fr)); gap: 8px; }
          .tile.num-tile { min-height: 72px; padding: 4px; border-radius: 18px; }
          .num-big { font-size: 30px; }
          .num-ur { font-size: 16px; line-height: 1.4; }
          .count-n { font-size: 72px; }
          .count-ur { font-size: 54px; }
          .count-card .btn { padding: 8px 14px; font-size: 16px; }
        }
      `}</style>
    </Page>
  )
}

function CountView({ n, max, onChange, onClose }: { n: number; max: number; onChange: (n: number) => void; onClose: () => void }) {
  const { settings } = useStore()
  const [shown, setShown] = useState(0)
  const art = COUNT_ART[(n - 1) % COUNT_ART.length]
  const item = NUMBERS.find(x => x.n === n)
  const timer = useRef<number | undefined>(undefined)

  useEffect(() => {
    setShown(0)
    if (n > 20) {
      setShown(n)
      if (item) say(...(settings.lang !== 'ur' ? [[item.en, 'en'] as [string, 'en']] : []), ...(settings.lang !== 'en' ? [[item.ur, 'ur'] as [string, 'ur']] : []))
      return
    }
    let k = 0
    const tick = () => {
      k++
      setShown(k)
      sfx('pop', 0.5)
      const w = NUMBERS.find(x => x.n === k)
      if (w) say(settings.lang === 'ur' ? [w.ur, 'ur'] : [w.en, 'en'])
      if (k < n) timer.current = window.setTimeout(tick, 850)
      else if (item && settings.lang === 'both') timer.current = window.setTimeout(() => say([item.ur, 'ur']), 1000)
    }
    timer.current = window.setTimeout(tick, 300)
    return () => { window.clearTimeout(timer.current); stopVoice() }
  }, [n, settings.lang, item])

  return (
    <div className="overlay" onClick={onClose}>
      <div className="card center pop-in count-card" style={{ maxWidth: 720, gap: 8 }} onClick={e => e.stopPropagation()}>
        <div className="row" style={{ justifyContent: 'center', gap: 24 }}>
          <span className="count-n" style={{ fontWeight: 800, lineHeight: 1, color: '#3FA3DD' }}>{n}</span>
          {settings.lang !== 'en' && <span className="ur count-ur" style={{ lineHeight: 1.5, color: '#2E8B6A' }}>{urDigits(n)}</span>}
        </div>
        {item && (
          <div className="row" style={{ justifyContent: 'center', fontSize: 26, fontWeight: 800 }}>
            {settings.lang !== 'ur' && <span>{item.en}</span>}
            {settings.lang !== 'en' && <span className="ur">{item.ur}</span>}
          </div>
        )}
        {n <= 20 ? (
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 6, minHeight: 80 }}>
            {Array.from({ length: shown }, (_, k) => <Art key={k} id={art} size={n > 10 ? 48 : 64} className="pop-in" />)}
          </div>
        ) : (
          // Bigger numbers: dots in rows of ten, each full row of ten in its own colour.
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(10, 1fr)', gap: 5, width: 'min(100%, 380px)' }}>
            {Array.from({ length: n }, (_, k) => (
              <span key={k} className="pop-in" style={{
                aspectRatio: '1', borderRadius: '50%', border: '2px solid #2B3550',
                background: ['#FF8A80', '#FFD966', '#7ED67A', '#7EC8F2', '#C7B3F5', '#FFC9A8', '#8FDCC2', '#F5A3C7', '#FFA94D', '#3FA3DD'][Math.floor(k / 10)],
                animationDelay: `${Math.min(k, 99) * 8}ms`,
              }} />
            ))}
          </div>
        )}
        <div className="row" style={{ justifyContent: 'center', flexWrap: 'nowrap' }}>
          <button className="btn white" aria-label="Previous number" disabled={n <= 1} style={{ opacity: n <= 1 ? .4 : 1 }}
            onClick={() => { sfx('whoosh'); onChange(Math.max(1, n - 1)) }}><Icon.back /> {n > 1 ? n - 1 : ''}</button>
          <button className="btn" onClick={onClose}>Done</button>
          <button className="btn white" aria-label="Next number" disabled={n >= max} style={{ opacity: n >= max ? .4 : 1 }}
            onClick={() => { sfx('whoosh'); onChange(Math.min(max, n + 1)) }}>{n < max ? n + 1 : ''} <Icon.next /></button>
        </div>
      </div>
    </div>
  )
}
