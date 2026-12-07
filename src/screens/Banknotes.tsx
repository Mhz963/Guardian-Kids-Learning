import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { sayBi, sfx } from '../audio'
import { load } from '../data'
import { useStore } from '../store'
import { Icon } from '../ui/icons'

/* Real money pictures in their original quality, shown large and moved left and right with arrows or a swipe.
 * Tapping a picture opens it full screen. Each picture says where it came from. */
export type Banknote = {
  file: string; kind: 'coin' | 'note' | 'old'; currency: string; country_en: string; country_ur?: string; value: number
  en: string; ur?: string; side?: 'front' | 'back'; author: string; licence: string; source: string
}
const NOTES = load<Banknote[]>('banknotes', [])
const IMAGES = import.meta.glob<string>('../banknotes/*.{jpg,jpeg,png,webp}', { eager: true, query: '?url', import: 'default' })
const imageFor = (file: string) => (file ? Object.entries(IMAGES).find(([p]) => p.endsWith('/' + file))?.[1] : undefined)
const READY = NOTES.filter(n => imageFor(n.file))
const ORDER = { coin: 0, note: 1, old: 2 }

export const hasBanknotes = (currency: string) => READY.some(n => n.currency === currency)

const swipe = (go: (d: number) => void) => {
  let x: number | null = null
  return {
    onTouchStart: (e: React.TouchEvent) => { x = e.touches[0].clientX },
    onTouchEnd: (e: React.TouchEvent) => { if (x == null) return; const dx = e.changedTouches[0].clientX - x; x = null; if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1) },
  }
}

export function BanknoteViewer({ currency }: { currency: string }) {
  const { settings } = useStore()
  const list = READY.filter(n => n.currency === currency).sort((a, b) => ORDER[a.kind] - ORDER[b.kind] || a.value - b.value || (a.side === 'back' ? 1 : -1))
  const [i, setI] = useState(0)
  const [full, setFull] = useState(false)
  const n = list[Math.min(i, list.length - 1)]
  const sw = useRef(swipe(d => go(d))).current
  useEffect(() => { setI(0) }, [currency])
  useEffect(() => { if (n) sayBi({ en: n.en, ur: n.ur ?? n.en }, settings.lang) }, [n?.file]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!full) return
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') setFull(false); if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1) }
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k)
  })
  if (!n) return null
  function go(d: number) { sfx('page'); setI(v => (v + d + list.length) % list.length) }
  const img = imageFor(n.file)!
  const turn = full && n.kind === 'note' && window.innerHeight > window.innerWidth * 1.2
  const title = `${n.en[0].toUpperCase()}${n.en.slice(1)}`
  return (
    <div className="center" style={{ gap: 12 }}>
      <div className="row" style={{ justifyContent: 'center', alignItems: 'center', gap: 8, flexWrap: 'nowrap', width: '100%' }}>
        <button className="btn white" onClick={() => go(-1)} aria-label="Previous" style={{ flex: 'none', padding: '10px 12px' }}><Icon.back /></button>
        <button className="card pop-in" key={n.file} {...sw} onClick={() => { sfx('pop'); setFull(true) }} aria-label={`${title}, tap to see it bigger`}
          style={{ padding: 8, flex: 1, minWidth: 0, maxWidth: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 'min(46vw, 400px)', cursor: 'zoom-in', border: 0 }}>
          <img src={img} alt={title} draggable={false} decoding="async"
            style={{ width: n.kind === 'note' ? '100%' : n.kind === 'coin' ? 'min(72vw, 440px)' : 'auto', maxWidth: '100%', maxHeight: '62vh', objectFit: 'contain', borderRadius: n.kind === 'coin' ? '50%' : 8, userSelect: 'none', imageRendering: 'auto' }} />
        </button>
        <button className="btn" onClick={() => go(1)} aria-label="Next" style={{ flex: 'none', padding: '10px 12px' }}><Icon.next /></button>
      </div>
      <div className="center" style={{ gap: 2, textAlign: 'center' }}>
        <span style={{ fontSize: 'clamp(20px, 5vw, 26px)', fontWeight: 900 }}>{title}</span>
        <span style={{ fontWeight: 800, opacity: .7 }}>{n.kind === 'coin' ? 'Coin' : n.kind === 'note' ? 'Note' : 'History'} · tap the picture to see it bigger</span>
        {n.ur && <span className="ur" style={{ fontSize: 24 }}>{n.ur}</span>}
        <span style={{ fontWeight: 800, opacity: .6 }}>{list.indexOf(n) + 1} / {list.length}</span>
      </div>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'center', maxWidth: 900 }}>
        {list.map((x, k) => (
          <button key={x.file} onClick={() => { sfx('tap', 0.4); setI(k) }} aria-label={x.en}
            style={{ width: x.kind === 'note' ? 72 : 46, height: 42, padding: 2, borderRadius: 8, border: `3px solid ${x === n ? '#1B2A4A' : '#fff'}`, background: '#fff', boxShadow: '0 2px 0 rgba(0,0,0,.12)' }}>
            <img src={imageFor(x.file)} alt="" loading="lazy" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
          </button>
        ))}
      </div>
      <p style={{ fontSize: 13, opacity: .75, textAlign: 'center', maxWidth: 760, margin: 0 }}>
        Picture: {n.author}, {n.licence}{n.source && <>, from Wikimedia Commons</>}.
      </p>

      {full && createPortal((
        <div role="dialog" aria-label={title} {...sw} onClick={() => setFull(false)}
          style={{ position: 'fixed', inset: 0, zIndex: 1000, background: 'rgba(10, 16, 32, .94)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 'calc(56px + var(--sat)) 8px calc(70px + var(--sab))' }}>
          <img src={img} alt={title} onClick={e => e.stopPropagation()} draggable={false}
            style={turn
              // a note on an upright phone: turn it sideways so it fills the screen
              ? { width: 'calc(100vh - 150px)', maxWidth: 'none', maxHeight: '94vw', objectFit: 'contain', borderRadius: 10, transform: 'rotate(90deg)' }
              : { maxWidth: '100%', maxHeight: '100%', width: n.kind === 'note' ? '100%' : 'auto', height: n.kind === 'note' ? 'auto' : 'min(86vw, 80vh)', objectFit: 'contain', borderRadius: n.kind === 'coin' ? '50%' : 10, touchAction: 'pinch-zoom' }} />
          <button className="btn white" onClick={e => { e.stopPropagation(); setFull(false) }} aria-label="Close" style={{ position: 'absolute', top: 10, insetInlineEnd: 10, padding: '8px 16px' }}>Close</button>
          <button className="btn white" onClick={e => { e.stopPropagation(); go(-1) }} aria-label="Previous" style={{ position: 'absolute', insetInlineStart: 10, bottom: 12, padding: '10px 14px' }}><Icon.back /></button>
          <span style={{ position: 'absolute', bottom: 22, left: 0, right: 0, textAlign: 'center', color: '#fff', fontWeight: 900, fontSize: 20, pointerEvents: 'none' }}>{title}</span>
          <button className="btn" onClick={e => { e.stopPropagation(); go(1) }} aria-label="Next" style={{ position: 'absolute', insetInlineEnd: 10, bottom: 12, padding: '10px 14px' }}><Icon.next /></button>
        </div>
      ), document.body)}
    </div>
  )
}
