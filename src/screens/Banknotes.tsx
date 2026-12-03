import { useEffect, useRef, useState } from 'react'
import { sayBi, sfx } from '../audio'
import { load } from '../data'
import { useStore } from '../store'
import { Icon } from '../ui/icons'

/* Real money pictures, shown large with a SPECIMEN mark and moved left and right with arrows or a swipe.
 * Coins without a free photo are drawn in their real metal colour. Each picture says where it came from. */
export type Banknote = {
  file: string; draw?: boolean; kind: 'coin' | 'note' | 'old'; currency: string; country_en: string; country_ur?: string; value: number
  en: string; ur?: string; side?: 'front' | 'back'; author: string; licence: string; source: string
}
const NOTES = load<Banknote[]>('banknotes', [])
const IMAGES = import.meta.glob<string>('../banknotes/*.{jpg,jpeg,png,webp}', { eager: true, query: '?url', import: 'default' })
const imageFor = (file: string) => (file ? Object.entries(IMAGES).find(([p]) => p.endsWith('/' + file))?.[1] : undefined)
const READY = NOTES.filter(n => n.draw || imageFor(n.file))
const ORDER = { coin: 0, note: 1, old: 2 }

export const hasBanknotes = (currency: string) => READY.some(n => n.currency === currency)

/** A drawn coin in the real coin's colours, for coins with no free photo. */
function CoinDrawing({ value }: { value: number }) {
  const gold = value >= 5
  const [light, mid, dark] = gold ? ['#F4DC86', '#D9B24A', '#9C7A22'] : ['#F3F4F7', '#C9CDD5', '#8A909C']
  const id = `coin${value}`
  return (
    <svg viewBox="0 0 200 200" style={{ width: 'min(60vw, 340px)', height: 'auto' }} role="img" aria-label={`${value} rupee coin, drawing`}>
      <defs>
        <radialGradient id={id} cx="38%" cy="32%" r="75%"><stop offset="0" stopColor={light} /><stop offset=".65" stopColor={mid} /><stop offset="1" stopColor={dark} /></radialGradient>
      </defs>
      <circle cx="100" cy="104" r="92" fill="#00000022" />
      <circle cx="100" cy="100" r="92" fill={`url(#${id})`} stroke={dark} strokeWidth="3" />
      <circle cx="100" cy="100" r="80" fill="none" stroke={dark} strokeWidth="2" strokeDasharray="1.5 4.5" opacity=".8" />
      <circle cx="100" cy="100" r="72" fill="none" stroke={dark} strokeWidth="1.2" opacity=".5" />
      {/* crescent and star */}
      <path d="M86 46 a13 13 0 1 0 16 -10 a10 10 0 1 1 -16 10 Z" fill={dark} opacity=".75" />
      <path d="M114 38 l2.6 5.6 6 .7 -4.5 4.1 1.2 6 -5.3 -3 -5.3 3 1.2 -6 -4.5 -4.1 6 -.7 Z" fill={dark} opacity=".75" />
      <text x="100" y="128" textAnchor="middle" fontSize={value >= 10 ? 64 : 72} fontWeight="900" fill={dark} fontFamily="Georgia, serif">{value}</text>
      <text x="100" y="158" textAnchor="middle" fontSize="20" fill={dark} fontFamily="'Noto Nastaliq Urdu', serif">{value === 1 ? 'روپیہ' : 'روپے'}</text>
      <path d="M44 120 q-6 -22 6 -40 M156 120 q6 -22 -6 -40" fill="none" stroke={dark} strokeWidth="2.5" strokeLinecap="round" opacity=".6" />
      <path d="M46 104 l-7 -3 M47 94 l-7 -4 M156 104 l7 -3 M153 94 l7 -4" stroke={dark} strokeWidth="2.5" strokeLinecap="round" opacity=".6" />
    </svg>
  )
}

export function BanknoteViewer({ currency }: { currency: string }) {
  const { settings } = useStore()
  const list = READY.filter(n => n.currency === currency).sort((a, b) => ORDER[a.kind] - ORDER[b.kind] || a.value - b.value || (a.side === 'back' ? 1 : -1))
  const [i, setI] = useState(0)
  const n = list[Math.min(i, list.length - 1)]
  const touch = useRef<number | null>(null)
  useEffect(() => { setI(0) }, [currency])
  useEffect(() => { if (n) sayBi({ en: n.en, ur: n.ur ?? n.en }, settings.lang) }, [n?.en, n?.kind]) // eslint-disable-line react-hooks/exhaustive-deps
  if (!n) return null
  const go = (d: number) => { sfx('page'); setI((i + d + list.length) % list.length) }
  const img = imageFor(n.file)
  const name = n.kind === 'old' ? n.en : `${n.en} ${n.kind}`
  return (
    <div className="center" style={{ gap: 12 }}>
      <div className="row" style={{ justifyContent: 'center', alignItems: 'center', gap: 8, flexWrap: 'nowrap', width: '100%' }}>
        <button className="btn white" onClick={() => go(-1)} aria-label="Previous" style={{ flex: 'none', padding: '10px 12px' }}><Icon.back /></button>
        <div className="card pop-in" key={n.file || n.value}
          onTouchStart={e => { touch.current = e.touches[0].clientX }}
          onTouchEnd={e => { if (touch.current == null) return; const dx = e.changedTouches[0].clientX - touch.current; touch.current = null; if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1) }}
          style={{ position: 'relative', padding: 8, flex: 1, minWidth: 0, maxWidth: 860, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', minHeight: 'min(46vw, 380px)' }}>
          {img
            ? <img src={img} alt={name} draggable={false}
                style={{ width: n.kind === 'note' ? '100%' : n.kind === 'coin' ? 'min(60vw, 340px)' : 'min(100%, 420px)', maxHeight: '58vh', objectFit: 'contain', borderRadius: n.kind === 'coin' ? '50%' : 10, userSelect: 'none' }} />
            : <CoinDrawing value={n.value} />}
          {img && n.kind === 'note' && (
            <span aria-hidden style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%) rotate(-18deg)', fontSize: 'clamp(26px, 8vw, 80px)', fontWeight: 900, letterSpacing: '.12em', color: 'rgba(225, 29, 72, .5)', border: '5px solid rgba(225, 29, 72, .5)', borderRadius: 14, padding: '0 .3em', pointerEvents: 'none' }}>SPECIMEN</span>
          )}
        </div>
        <button className="btn" onClick={() => go(1)} aria-label="Next" style={{ flex: 'none', padding: '10px 12px' }}><Icon.next /></button>
      </div>
      <div className="center" style={{ gap: 2, textAlign: 'center' }}>
        <span style={{ fontSize: 'clamp(20px, 5vw, 26px)', fontWeight: 900 }}>{`${n.en[0].toUpperCase()}${n.en.slice(1)}`}</span>
        <span style={{ fontWeight: 800, opacity: .7 }}>{n.kind === 'coin' ? 'Coin' : n.kind === 'note' ? 'Note' : 'History'}{n.draw ? ' (drawing)' : ''}</span>
        {n.ur && <span className="ur" style={{ fontSize: 24 }}>{n.ur}</span>}
        <span style={{ fontWeight: 800, opacity: .6 }}>{list.indexOf(n) + 1} / {list.length}</span>
      </div>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'center', maxWidth: 860 }}>
        {list.map((x, k) => {
          const t = imageFor(x.file)
          return (
            <button key={k} onClick={() => { sfx('tap', 0.4); setI(k) }} aria-label={x.en}
              style={{ width: x.kind === 'note' ? 70 : 44, height: 40, padding: 2, borderRadius: 8, border: `3px solid ${x === n ? '#1B2A4A' : '#fff'}`, background: '#fff', boxShadow: '0 2px 0 rgba(0,0,0,.12)', display: 'grid', placeItems: 'center' }}>
              {t ? <img src={t} alt="" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                : <span style={{ width: 30, height: 30, borderRadius: '50%', background: x.value >= 5 ? '#E2C266' : '#D9DCE2', fontSize: 12, fontWeight: 900, display: 'grid', placeItems: 'center' }}>{x.value}</span>}
            </button>
          )
        })}
      </div>
      <p style={{ fontSize: 13, opacity: .75, textAlign: 'center', maxWidth: 760, margin: 0 }}>
        {n.draw ? 'A drawing of the coin made for this app.' : <>Picture: {n.author}, {n.licence}{n.source && <>, from Wikimedia Commons</>}.</>}
        {n.kind === 'note' && ' Marked SPECIMEN, shown only for learning.'}
      </p>
    </div>
  )
}
