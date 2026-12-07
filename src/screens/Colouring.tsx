import { useEffect, useRef, useState, type PointerEvent as RPointerEvent } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import Art, { ART, hasArt } from '../art'
import { sayBi, sfx } from '../audio'
import { blobImage, canvasBlob, getItem, keepLibrary, newId, putItem, type LibraryItem } from '../library'
import { useStore } from '../store'
import { Icon } from '../ui/icons'
import { Page, useReward } from '../ui/kit'

/* Colouring with the finger like a pencil or crayon: strokes are painted on a canvas under the picture's outline,
 * so the lines always stay on top. Children can also mix their own colours. */

const PAGES = ['blank', 'cat', 'elephant', 'lion', 'butterfly', 'fish', 'house', 'car', 'flower', 'apple', 'rocket', 'giraffe', 'owl', 'turtle', 'train', 'cake', 'rainbow',
  'parrot', 'bus', 'tree', 'icecream', 'peacock', 'whale', 'umbrella', 'balloon', 'sun', 'boat', 'strawberry', 'kite', 'mosque', 'rickshaw']
const PALETTE = ['#FF3B30', '#FF8A80', '#FF9500', '#FFD60A', '#FFF3B0', '#34C759', '#1E8E4E', '#8FDCC2', '#5AC8FA', '#007AFF', '#C7B3F5', '#7B4BD6', '#FF6FB5', '#A0522D', '#8A8FA3', '#1B2A4A', '#FFFFFF']
const KEEP_DARK = new Set(['#2b3550', '#1b2a4a', '#55607a'])
type Tool = 'pencil' | 'crayon' | 'marker' | 'rainbow' | 'eraser'
const TOOLS: [Tool, string][] = [['pencil', 'Pencil'], ['crayon', 'Crayon'], ['marker', 'Marker'], ['rainbow', 'Rainbow'], ['eraser', 'Eraser']]
const SIZES = [4, 10, 20]
const MY_KEY = 'gk-my-colours'

export default function Colouring() {
  const { itemId } = useParams()
  const nav = useNavigate()
  const [page, setPage] = useState<string | null>(null)
  const [item, setItem] = useState<LibraryItem | null>(null)
  const [missing, setMissing] = useState(false)
  const pages = PAGES.filter(p => p === 'blank' || hasArt(p))
  // opened from My Library: carry on with the saved picture
  useEffect(() => {
    if (!itemId) return
    getItem(itemId).then(it => { if (it) { setItem(it); setPage(it.page) } else setMissing(true) }).catch(() => setMissing(true))
  }, [itemId])
  if (itemId && !page) {
    return <Page title="Colouring" titleUr="رنگ بھریں" bg="candy" back="/library"><div className="card center">{missing ? 'This picture is not in My Library any more' : 'Opening your picture'}</div></Page>
  }
  return (
    <Page title="Colouring" titleUr="رنگ بھریں" bg="candy" back={itemId ? '/library' : page ? -1 : '/home'}>
      {!page ? (
        <>
        <div className="row" style={{ justifyContent: 'center', marginBottom: 12 }}>
          <button className="btn sky" onClick={() => { sfx('pop'); nav('/library') }}><Icon.star /> My Library</button>
        </div>
        <div className="grid">
          {pages.map(id => (
            <button key={id} className="tile pop-in" onClick={() => { sfx('pop'); setPage(id) }}>
              {id === 'blank'
                ? <><Icon.pencil /><span style={{ fontWeight: 800 }}>Scribble page</span></>
                : <Art id={id} size={100} style={{ filter: 'grayscale(1) brightness(1.5) contrast(.9)' }} />}
            </button>
          ))}
        </div>
        </>
      ) : <Canvas id={page} item={item} onBack={() => (itemId ? nav('/library') : setPage(null))} />}
    </Page>
  )
}

/* ---------------- colour mixing like paint (red, yellow, blue) ---------------- */
type V3 = [number, number, number]
const hexToRgb = (h: string): V3 => { const n = parseInt(h.slice(1, 7), 16); return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255] }
const rgbToHex = (r: number, g: number, b: number) => '#' + [r, g, b].map(v => Math.round(Math.max(0, Math.min(1, v)) * 255).toString(16).padStart(2, '0')).join('').toUpperCase()
// Paint mixing on the painter's colour wheel (red, yellow, blue), so blue and yellow make green and red and blue make purple.
const RGB_H = [0, 30, 60, 120, 240, 300, 360], RYB_H = [0, 60, 120, 180, 240, 300, 360]
const remap = (h: number, from: number[], to: number[]) => { for (let i = 1; i < from.length; i++) if (h <= from[i]) return to[i - 1] + (to[i] - to[i - 1]) * (h - from[i - 1]) / (from[i] - from[i - 1]); return h }
function mix(a: string, b: string, t = 0.5) {
  const [ha, sa, la] = toHsl(hexToRgb(a)), [hb, sb, lb] = toHsl(hexToRgb(b))
  const ra = remap(ha, RGB_H, RYB_H), rb = remap(hb, RGB_H, RYB_H)
  // a white or grey paint has no hue of its own: it only makes the other lighter or darker
  let h: number
  if (sa < 0.08) h = rb
  else if (sb < 0.08) h = ra
  else { let d = rb - ra; if (d > 180) d -= 360; if (d < -180) d += 360; h = (ra + d * t + 360) % 360 }
  const greyA = sa < 0.08, greyB = sb < 0.08
  const s = greyA && greyB ? 0 : greyA ? sb * (0.4 + 0.6 * t) : greyB ? sa * (1 - 0.6 * t) : sa + (sb - sa) * t
  return fromHsl(remap(h, RYB_H, RGB_H), s, la + (lb - la) * t)
}
function toHsl([r, g, b]: V3): V3 {
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn
  if (!d) return [0, 0, l]
  const s = d / (1 - Math.abs(2 * l - 1))
  const h = mx === r ? ((g - b) / d + 6) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4
  return [h * 60, s, l]
}
function fromHsl(h: number, s: number, l: number) {
  const k = (n: number) => (n + h / 30) % 12, a = s * Math.min(l, 1 - l)
  const f = (n: number) => l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1))
  return rgbToHex(f(0), f(8), f(4))
}
const hslHex = (h: number) => fromHsl(h, .9, .55)
const shade = (c: string, d: number) => { const [r, g, b] = hexToRgb(c); return d > 0 ? rgbToHex(r + (1 - r) * d, g + (1 - g) * d, b + (1 - b) * d) : rgbToHex(r * (1 + d), g * (1 + d), b * (1 + d)) }

function loadMine(): string[] { try { const v = JSON.parse(localStorage.getItem(MY_KEY) ?? '[]'); return Array.isArray(v) ? v.filter(x => typeof x === 'string' && /^#[0-9A-F]{6}$/i.test(x)) : [] } catch { return [] } }

function Mixer({ onPick, onClose }: { onPick: (c: string) => void; onClose: () => void }) {
  const [a, setA] = useState('#FFD60A')
  const [b, setB] = useState('#007AFF')
  const [t, setT] = useState(0.5)
  const [slot, setSlot] = useState<'a' | 'b'>('a')
  const result = mix(a, b, t)
  const put = (c: string) => { sfx('tap', 0.4); if (slot === 'a') setA(c); else setB(c) }
  const pot = (c: string, on: boolean, onClick: () => void, label: string) => (
    <button onClick={onClick} aria-label={label} style={{ width: 70, height: 70, borderRadius: '50%', background: c, border: `5px solid ${on ? '#1B2A4A' : '#fff'}`, boxShadow: '0 4px 0 rgba(0,0,0,.15)', flex: 'none' }} />
  )
  return (
    <div className="overlay" onClick={onClose}>
      <div className="card center pop-in" style={{ gap: 12, maxWidth: 560, width: 'min(94vw, 560px)', maxHeight: '92vh', overflowY: 'auto' }} onClick={e => e.stopPropagation()}>
        <div className="h2" style={{ margin: 0, textAlign: 'center' }}>Make my colour <span className="ur" style={{ fontSize: 20 }}>اپنا رنگ بنائیں</span></div>
        <div className="row" style={{ justifyContent: 'center', gap: 10, flexWrap: 'nowrap', alignItems: 'center' }}>
          {pot(a, slot === 'a', () => setSlot('a'), 'first paint')}
          <span style={{ fontSize: 34, fontWeight: 900 }}>+</span>
          {pot(b, slot === 'b', () => setSlot('b'), 'second paint')}
          <span style={{ fontSize: 34, fontWeight: 900 }}>=</span>
          <div key={result} className="pop-in" style={{ width: 92, height: 92, borderRadius: '50%', background: result, border: '5px solid #1B2A4A', boxShadow: '0 5px 0 rgba(0,0,0,.18)', flex: 'none' }} />
        </div>
        <span style={{ fontSize: 15, fontWeight: 700, opacity: .7 }}>Tap a pot, then pick a paint for it</span>
        <div className="row" style={{ justifyContent: 'center', gap: 6 }}>
          {PALETTE.map(c => <button key={c} aria-label="paint" onClick={() => put(c)}
            style={{ width: 38, height: 38, borderRadius: '50%', background: c, border: '3px solid #fff', boxShadow: '0 2px 0 rgba(0,0,0,.2)' }} />)}
        </div>
        <div style={{ display: 'flex', width: '100%', height: 40, borderRadius: 14, overflow: 'hidden', border: '3px solid #2B3550' }}>
          {Array.from({ length: 24 }, (_, i) => <button key={i} aria-label="rainbow colour" onClick={() => put(hslHex(i * 15))} style={{ flex: 1, background: hslHex(i * 15), border: 0, padding: 0 }} />)}
        </div>
        <label style={{ display: 'grid', gap: 4, width: '100%', fontWeight: 800, textAlign: 'center' }}>
          More of this one or more of that one
          <input type="range" min={0} max={1} step={0.05} value={t} onChange={e => setT(+e.target.value)} />
        </label>
        <div className="row" style={{ justifyContent: 'center', gap: 8 }}>
          <button className="btn white" onClick={() => { sfx('tap'); if (slot === 'a') setA(shade(a, 0.3)); else setB(shade(b, 0.3)) }}>Lighter</button>
          <button className="btn white" onClick={() => { sfx('tap'); if (slot === 'a') setA(shade(a, -0.3)); else setB(shade(b, -0.3)) }}>Darker</button>
          <button className="btn" onClick={() => { sfx('star'); onPick(result) }}><Icon.check /> Use my colour</button>
        </div>
      </div>
    </div>
  )
}

/* ---------------- the drawing canvas ---------------- */
type P = { x: number; y: number }
function Canvas({ id, item, onBack }: { id: string; item: LibraryItem | null; onBack: () => void }) {
  const cv = useRef<HTMLCanvasElement>(null)
  const box = useRef<HTMLDivElement>(null)
  const saved = useRef<LibraryItem | null>(item)
  const [changed, setChanged] = useState(false)
  const [note, setNote] = useState('')
  const [color, setColor] = useState(PALETTE[3])
  const [tool, setTool] = useState<Tool>('crayon')
  const [size, setSize] = useState(1)
  const [mine, setMine] = useState<string[]>(loadMine)
  const [mixer, setMixer] = useState(false)
  const [drawn, setDrawn] = useState(false)
  const reward = useReward()
  const { bumpProgress, settings, profile } = useStore()
  const last = useRef<P | null>(null)
  const hue = useRef(0)
  const undo = useRef<ImageData[]>([])

  // Size the canvas to how big it is shown, at screen sharpness; keep the drawing when the screen turns.
  useEffect(() => {
    const c = cv.current!
    const fit = () => {
      const r = c.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1)
      const w = Math.round(r.width * dpr)
      if (!w || c.width === w) return
      let tmp: HTMLCanvasElement | null = null
      if (c.width > 1) { tmp = document.createElement('canvas'); tmp.width = c.width; tmp.height = c.height; tmp.getContext('2d')!.drawImage(c, 0, 0) }
      c.width = w; c.height = w
      const g = c.getContext('2d')!
      g.fillStyle = '#fff'; g.fillRect(0, 0, w, w)
      if (tmp) g.drawImage(tmp, 0, 0, w, w)
      undo.current = []
    }
    fit()
    // a picture from My Library: paint it back so the child can carry on
    if (item) blobImage(item.paint).then(img => { c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height); setDrawn(true) }).catch(() => undefined)
    const ro = new ResizeObserver(fit); ro.observe(c)
    return () => ro.disconnect()
  }, [id]) // eslint-disable-line react-hooks/exhaustive-deps

  const pos = (e: { clientX: number; clientY: number }): P => {
    const r = cv.current!.getBoundingClientRect(), k = cv.current!.width / r.width
    return { x: (e.clientX - r.left) * k, y: (e.clientY - r.top) * k }
  }
  const width = () => SIZES[size] * (cv.current!.width / 400) * (tool === 'marker' ? 1.8 : tool === 'pencil' ? 0.6 : 1)

  const segment = (a: P, b: P) => {
    const g = cv.current!.getContext('2d')!
    const w = width()
    g.save()
    g.lineCap = 'round'; g.lineJoin = 'round'
    if (tool === 'crayon') {
      // waxy crayon: many small specks along the line
      const d = Math.hypot(b.x - a.x, b.y - a.y), steps = Math.max(1, Math.ceil(d / (w * 0.25)))
      g.fillStyle = color
      for (let i = 0; i <= steps; i++) {
        const x = a.x + ((b.x - a.x) * i) / steps, y = a.y + ((b.y - a.y) * i) / steps
        for (let k = 0; k < 6; k++) {
          g.globalAlpha = 0.3 + Math.random() * 0.4
          const ang = Math.random() * Math.PI * 2, rr = Math.random() * w * 0.55
          g.beginPath(); g.arc(x + Math.cos(ang) * rr, y + Math.sin(ang) * rr, Math.max(1, w * 0.14), 0, Math.PI * 2); g.fill()
        }
      }
    } else {
      g.strokeStyle = tool === 'eraser' ? '#fff' : tool === 'rainbow' ? `hsl(${(hue.current += 4) % 360} 90% 55%)` : color
      g.globalAlpha = tool === 'marker' ? 0.85 : 1
      g.lineWidth = tool === 'eraser' ? w * 1.6 : w
      g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke()
    }
    g.restore()
  }

  const down = (e: RPointerEvent<HTMLCanvasElement>) => {
    e.preventDefault()
    const c = cv.current!
    c.setPointerCapture(e.pointerId)
    undo.current.push(c.getContext('2d')!.getImageData(0, 0, c.width, c.height))
    if (undo.current.length > 12) undo.current.shift()
    const p = pos(e)
    last.current = p
    segment(p, { x: p.x + 0.1, y: p.y + 0.1 })
    setDrawn(true); setChanged(true)
  }
  const move = (e: RPointerEvent<HTMLCanvasElement>) => {
    if (!last.current) return
    const ne = e.nativeEvent as PointerEvent
    const evs = typeof ne.getCoalescedEvents === 'function' ? ne.getCoalescedEvents() : []
    for (const ev of evs.length ? evs : [ne]) { const p = pos(ev); segment(last.current, p); last.current = p }
  }
  const up = () => { last.current = null }

  const doUndo = () => { const img = undo.current.pop(); if (img) { cv.current!.getContext('2d')!.putImageData(img, 0, 0); setChanged(true); sfx('whoosh', 0.5) } }
  const clear = () => {
    const c = cv.current!, g = c.getContext('2d')!
    undo.current.push(g.getImageData(0, 0, c.width, c.height))
    g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); setChanged(true); sfx('whoosh')
  }

  /* Keep the picture in My Library: the paint layer to carry on later, and the finished look with its lines. */
  const save = async (quiet = false) => {
    const c = cv.current!
    try {
      const paint = await canvasBlob(c)
      const out = document.createElement('canvas'); out.width = out.height = Math.min(1024, c.width)
      const g = out.getContext('2d')!
      g.drawImage(c, 0, 0, out.width, out.height)
      const svg = box.current?.querySelector('svg')
      if (svg) {
        const xml = new XMLSerializer().serializeToString(svg).replace('<svg', svg.getAttribute('xmlns') ? '<svg' : '<svg xmlns="http://www.w3.org/2000/svg"')
        g.drawImage(await blobImage(new Blob([xml], { type: 'image/svg+xml' })), 0, 0, out.width, out.height)
      }
      const picture = await canvasBlob(out)
      const now = Date.now()
      saved.current = await putItem(saved.current
        ? { ...saved.current, paint, picture, updated: now }
        : { id: newId(), kind: 'colouring', page: id, profileId: profile?.id ?? null, created: now, updated: now, paint, picture })
      keepLibrary()
      setChanged(false)
      if (!quiet) { sfx('pop'); setNote('Saved in My Library'); sayBi({ en: 'Saved in My Library', ur: 'میری لائبریری میں محفوظ ہو گیا' }, settings.lang); setTimeout(() => setNote(''), 2500) }
      return true
    } catch {
      setNote('Sorry, this picture could not be saved on this device'); setTimeout(() => setNote(''), 4000)
      return false
    }
  }
  const done = async () => { if (changed || !saved.current) await save(true); bumpProgress('colouring'); reward.finish('colouring'); onBack() }
  const addMine = (c: string) => {
    const next = [c, ...mine.filter(x => x !== c)].slice(0, 10)
    setMine(next); localStorage.setItem(MY_KEY, JSON.stringify(next)); setColor(c); setMixer(false)
    if (tool === 'eraser' || tool === 'rainbow') setTool('crayon')
  }
  const pick = (c: string) => { sfx('tap', 0.4); setColor(c); if (tool === 'eraser' || tool === 'rainbow') setTool('crayon') }
  const showSel = tool !== 'eraser' && tool !== 'rainbow'

  const S = 'min(62vh, 92vw, 560px)'
  return (
    <div className="colour-wrap">
      <div className="card" style={{ padding: 8, display: 'grid', placeItems: 'center' }}>
        <div ref={box} style={{ position: 'relative', width: S, height: S, touchAction: 'none' }}>
          <canvas ref={cv} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', borderRadius: 12, touchAction: 'none', cursor: 'crosshair' }}
            onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} />
          {id !== 'blank' && <Outline id={id} />}
        </div>
      </div>
      <div className="palette">
        <div className="row" style={{ justifyContent: 'center', gap: 6, width: '100%' }}>
          {TOOLS.map(([t, l]) => (
            <button key={t} className={`pill ${tool === t ? 'on' : ''}`} style={{ fontSize: 15, padding: '6px 12px' }} onClick={() => { sfx('tap'); setTool(t) }}>{l}</button>
          ))}
        </div>
        <div className="row" style={{ justifyContent: 'center', gap: 10, width: '100%' }}>
          {SIZES.map((s, i) => (
            <button key={s} aria-label={['thin', 'medium', 'thick'][i]} onClick={() => { sfx('tap', 0.4); setSize(i) }}
              style={{ width: 46, height: 46, borderRadius: '50%', display: 'grid', placeItems: 'center', background: size === i ? '#FFE7A8' : '#fff', border: `3px solid ${size === i ? '#1B2A4A' : '#DDD'}` }}>
              <span style={{ width: 6 + i * 9, height: 6 + i * 9, borderRadius: '50%', background: tool === 'eraser' ? '#ccc' : tool === 'rainbow' ? 'linear-gradient(90deg,#f33,#fd0,#3c6,#39f)' : color }} />
            </button>
          ))}
        </div>
        {PALETTE.map(c => (
          <button key={c} aria-label="colour" onClick={() => pick(c)}
            style={{ width: 42, height: 42, borderRadius: '50%', background: c, border: `4px solid ${color === c && showSel ? '#1B2A4A' : '#fff'}`, boxShadow: '0 3px 0 rgba(0,0,0,.15)', transform: color === c && showSel ? 'scale(1.15)' : undefined }} />
        ))}
        <div className="row" style={{ justifyContent: 'center', gap: 8, width: '100%' }}>
          {mine.length > 0 && <span style={{ fontWeight: 800, fontSize: 15 }}>My colours</span>}
          {mine.map(c => (
            <button key={c} aria-label="my colour" onClick={() => pick(c)}
              style={{ width: 38, height: 38, borderRadius: 12, background: c, border: `4px solid ${color === c && showSel ? '#1B2A4A' : '#fff'}`, boxShadow: '0 3px 0 rgba(0,0,0,.15)' }} />
          ))}
          <button className="btn mint" style={{ padding: '6px 14px', fontSize: 15 }} onClick={() => { sfx('pop'); setMixer(true) }}>+ Make my colour</button>
        </div>
        <div className="row" style={{ justifyContent: 'center', gap: 8, width: '100%', marginTop: 6 }}>
          <button className="btn white" onClick={doUndo} aria-label="Undo"><Icon.replay /> Undo</button>
          <button className="btn white" onClick={clear} aria-label="Clear"><Icon.eraser /> Clear</button>
          <button className="btn sky" onClick={() => save()} disabled={!drawn} style={{ opacity: drawn ? 1 : .5 }}><Icon.star /> {saved.current && !changed ? 'Saved' : 'Save'}</button>
          <button className="btn" onClick={done} disabled={!drawn} style={{ opacity: drawn ? 1 : .5 }}><Icon.check /> Done</button>
        </div>
      </div>
      {note && <div className="pill on pop-in" role="status" style={{ position: 'fixed', bottom: 'calc(24px + var(--sab))', left: '50%', transform: 'translateX(-50%)', zIndex: 50 }}>{note}</div>}
      {mixer && <Mixer onPick={addMine} onClose={() => setMixer(false)} />}
      <style>{`
        .colour-wrap { display: grid; gap: 14px; grid-template-columns: 1fr; justify-items: center; }
        .palette { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; max-width: 560px; }
        @media (min-width: 980px) { .colour-wrap { grid-template-columns: auto 360px; align-items: center; justify-content: center; } }
      `}</style>
    </div>
  )
}

/** The picture's lines only, drawn over the colouring so they always stay crisp. Touches pass through to the canvas. */
function Outline({ id }: { id: string }) {
  const ref = useRef<SVGSVGElement>(null)
  useEffect(() => {
    ref.current?.querySelectorAll('path, circle, ellipse, rect, polygon, line, polyline').forEach(el => {
      const f = (el.getAttribute('fill') ?? '').toLowerCase()
      if (!KEEP_DARK.has(f)) el.setAttribute('fill', 'none')
    })
  }, [id])
  return (
    <svg ref={ref} key={id} viewBox="0 0 100 100" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
      {ART[id]?.()}
    </svg>
  )
}
