import { useEffect, useRef, useState } from 'react'
import { sayBi, sfx } from '../audio'
import { load } from '../data'
import { Icon } from '../ui/icons'

/* Real banknote pictures (free-licence images from Wikimedia Commons), shown large with a SPECIMEN mark,
 * moved left and right with arrows or a swipe. Each picture names its author and licence. */
export type Banknote = {
  file: string; currency: string; country_en: string; country_ur?: string; value: number
  en: string; ur?: string; side?: 'front' | 'back'; author: string; licence: string; source: string
}
const NOTES = load<Banknote[]>('banknotes', [])
const IMAGES = import.meta.glob<string>('../banknotes/*.{jpg,jpeg,png,webp}', { eager: true, query: '?url', import: 'default' })
const imageFor = (file: string) => Object.entries(IMAGES).find(([p]) => p.endsWith('/' + file))?.[1]
const READY = NOTES.filter(n => imageFor(n.file))

export const hasBanknotes = READY.length > 0

export function BanknoteViewer({ prefer }: { prefer?: string }) {
  const currencies = [...new Set(READY.map(n => n.currency))]
  const [cur, setCur] = useState(prefer && currencies.includes(prefer) ? prefer : currencies[0])
  const list = READY.filter(n => n.currency === cur).sort((a, b) => a.value - b.value || (a.side === 'back' ? 1 : -1))
  const [i, setI] = useState(0)
  const n = list[Math.min(i, list.length - 1)]
  const touch = useRef<number | null>(null)
  useEffect(() => { setI(0) }, [cur])
  useEffect(() => { if (n) sayBi({ en: n.en, ur: n.ur ?? n.en }, 'both') }, [n?.file]) // eslint-disable-line react-hooks/exhaustive-deps
  if (!n) return null
  const go = (d: number) => { sfx('page'); setI((i + d + list.length) % list.length) }
  return (
    <div className="center" style={{ gap: 12 }}>
      {currencies.length > 1 && (
        <div className="row" style={{ justifyContent: 'center', gap: 6 }}>
          {currencies.map(c => {
            const s = READY.find(x => x.currency === c)!
            return <button key={c} className={`pill ${c === cur ? 'on' : ''}`} style={{ fontSize: 15, padding: '4px 12px' }} onClick={() => { sfx('tap'); setCur(c) }}>{s.country_en}</button>
          })}
        </div>
      )}
      <div className="row" style={{ justifyContent: 'center', alignItems: 'center', gap: 8, flexWrap: 'nowrap', width: '100%' }}>
        <button className="btn white" onClick={() => go(-1)} aria-label="Previous note" style={{ flex: 'none', padding: '10px 12px' }}><Icon.back /></button>
        <div className="card pop-in" key={n.file}
          onTouchStart={e => { touch.current = e.touches[0].clientX }}
          onTouchEnd={e => { if (touch.current == null) return; const dx = e.changedTouches[0].clientX - touch.current; touch.current = null; if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1) }}
          style={{ position: 'relative', padding: 8, flex: 1, minWidth: 0, maxWidth: 860, display: 'grid', placeItems: 'center', overflow: 'hidden' }}>
          <img src={imageFor(n.file)} alt={`${n.en}, ${n.side ?? 'front'}`} draggable={false}
            style={{ width: '100%', maxHeight: '58vh', objectFit: 'contain', borderRadius: 10, userSelect: 'none' }} />
          <span aria-hidden style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%) rotate(-18deg)', fontSize: 'clamp(28px, 9vw, 84px)', fontWeight: 900, letterSpacing: '.12em', color: 'rgba(225, 29, 72, .55)', border: '6px solid rgba(225, 29, 72, .55)', borderRadius: 14, padding: '0 .3em', pointerEvents: 'none' }}>SPECIMEN</span>
        </div>
        <button className="btn" onClick={() => go(1)} aria-label="Next note" style={{ flex: 'none', padding: '10px 12px' }}><Icon.next /></button>
      </div>
      <div className="center" style={{ gap: 2 }}>
        <span style={{ fontSize: 26, fontWeight: 900 }}>{n.en}{n.side ? ` (${n.side})` : ''}</span>
        {n.ur && <span className="ur" style={{ fontSize: 24 }}>{n.ur}</span>}
        <span style={{ fontWeight: 800, opacity: .6 }}>{list.indexOf(n) + 1} / {list.length}</span>
      </div>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'center', maxWidth: 860 }}>
        {list.map((x, k) => (
          <button key={x.file} onClick={() => { sfx('tap', 0.4); setI(k) }} aria-label={x.en}
            style={{ width: 70, height: 40, padding: 2, borderRadius: 8, border: `3px solid ${x === n ? '#1B2A4A' : '#fff'}`, background: '#fff', boxShadow: '0 2px 0 rgba(0,0,0,.12)' }}>
            <img src={imageFor(x.file)} alt="" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
          </button>
        ))}
      </div>
      <p style={{ fontSize: 13, opacity: .75, textAlign: 'center', maxWidth: 760, margin: 0 }}>
        Picture: {n.author}, {n.licence}, from Wikimedia Commons ({n.source.replace(/^https?:\/\//, '')}). Shown only for learning, marked SPECIMEN.
      </p>
    </div>
  )
}
