import { useEffect, useRef, useState } from 'react'
import Art, { ART, hasArt } from '../art'
import { sfx } from '../audio'
import { useStore } from '../store'
import { Icon } from '../ui/icons'
import { Page, useReward } from '../ui/kit'

const PAGES = ['cat', 'elephant', 'lion', 'butterfly', 'fish', 'house', 'car', 'flower', 'apple', 'rocket', 'giraffe', 'owl', 'turtle', 'train', 'cake', 'rainbow',
  'parrot', 'bus', 'tree', 'icecream', 'peacock', 'whale', 'umbrella', 'balloon', 'sun', 'boat', 'strawberry', 'kite', 'mosque', 'rickshaw']
const PALETTE = ['#FF5A5F', '#FF8A80', '#FFA94D', '#FFD966', '#FFF3B0', '#7ED67A', '#2E9E5B', '#8FDCC2', '#7EC8F2', '#3F7FDD', '#C7B3F5', '#8E6CE0', '#F5A3C7', '#B07A4F', '#8A8FA3', '#FFFFFF']
const KEEP = new Set(['#2b3550', '#1b2a4a', 'none', '#ffffff', '#fff', 'transparent'])

export default function Colouring() {
  const [page, setPage] = useState<string | null>(null)
  const pages = PAGES.filter(hasArt)
  return (
    <Page title="Colouring" titleUr="رنگ بھریں" bg="candy" back={page ? -1 : '/home'}>
      {!page ? (
        <div className="grid">
          {pages.map(id => (
            <button key={id} className="tile pop-in" onClick={() => { sfx('pop'); setPage(id) }}>
              <Art id={id} size={100} style={{ filter: 'grayscale(1) brightness(1.5) contrast(.9)' }} />
            </button>
          ))}
        </div>
      ) : <Canvas id={page} onBack={() => setPage(null)} />}
    </Page>
  )
}

function Canvas({ id, onBack }: { id: string; onBack: () => void }) {
  const ref = useRef<SVGSVGElement>(null)
  const [color, setColor] = useState(PALETTE[3])
  const colorRef = useRef(color)
  colorRef.current = color
  const [filled, setFilled] = useState(0)
  const reward = useReward()
  const { bumpProgress } = useStore()
  const originals = useRef<Map<Element, string>>(new Map())

  useEffect(() => {
    const svg = ref.current
    if (!svg) return
    originals.current.clear()
    const els = svg.querySelectorAll('path, circle, ellipse, rect, polygon')
    const handlers: [Element, () => void][] = []
    els.forEach(el => {
      // Remember the true colour on the element, so a second effect run (StrictMode) still finds it.
      const f = el.getAttribute('data-orig') ?? (el.getAttribute('fill') ?? '').toLowerCase()
      if (!f || KEEP.has(f)) return
      el.setAttribute('data-orig', f)
      originals.current.set(el, f)
      el.setAttribute('fill', '#FFFFFF')
      ;(el as SVGElement).style.cursor = 'pointer'
      const h = () => { el.setAttribute('fill', colorRef.current); sfx('pop', 0.5); setFilled(n => n + 1) }
      el.addEventListener('click', h)
      handlers.push([el, h])
    })
    return () => handlers.forEach(([el, h]) => el.removeEventListener('click', h))
  }, [id])

  const magic = () => { originals.current.forEach((f, el) => el.setAttribute('fill', f)); sfx('star') }
  const clear = () => { originals.current.forEach((_, el) => el.setAttribute('fill', '#FFFFFF')); sfx('whoosh'); setFilled(0) }
  const done = () => { bumpProgress('colouring'); reward.finish('colouring'); onBack() }

  return (
    <div className="colour-wrap">
      <div className="card" style={{ padding: 10, display: 'grid', placeItems: 'center' }}>
        <svg ref={ref} viewBox="0 0 100 100" style={{ width: 'min(70vh, 88vw, 560px)', height: 'min(70vh, 88vw, 560px)' }} key={id}>
          {ART[id]?.()}
        </svg>
      </div>
      <div className="palette">
        {PALETTE.map(c => (
          <button key={c} aria-label="colour" onClick={() => { sfx('tap', 0.4); setColor(c) }}
            style={{ width: 52, height: 52, borderRadius: '50%', background: c, border: `4px solid ${color === c ? '#1B2A4A' : '#fff'}`, boxShadow: '0 3px 0 rgba(0,0,0,.15)', transform: color === c ? 'scale(1.15)' : undefined }} />
        ))}
        <div className="row" style={{ justifyContent: 'center', gap: 8, width: '100%', marginTop: 6 }}>
          <button className="btn white" onClick={clear}><Icon.eraser /></button>
          <button className="btn sky" onClick={magic} title="Show the real colours"><Icon.star /></button>
          <button className="btn" onClick={done} disabled={filled === 0} style={{ opacity: filled ? 1 : .5 }}><Icon.check /> Done</button>
        </div>
      </div>
      <style>{`
        .colour-wrap { display: grid; gap: 16px; grid-template-columns: 1fr; justify-items: center; }
        .palette { display: flex; flex-wrap: wrap; gap: 10px; justify-content: center; max-width: 560px; }
        @media (min-width: 980px) { .colour-wrap { grid-template-columns: auto 300px; align-items: center; justify-content: center; } }
      `}</style>
    </div>
  )
}
