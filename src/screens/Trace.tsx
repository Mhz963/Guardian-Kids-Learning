import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { say, sfx } from '../audio'
import { NUMBERS, PHONICS, QAIDA } from '../data'
import Noor from '../noor/Noor'
import { useStore } from '../store'
import { Icon } from '../ui/icons'
import { Page, useReward } from '../ui/kit'

type Target = { glyph: string; font: string; spoken: [string, 'en' | 'ur'][] }

function targetsFor(script: string, idx: number): Target[] {
  if (script === 'en') {
    const p = PHONICS[idx]
    if (!p) return []
    return [
      { glyph: p.upper, font: '800 FONTSIZEpx "Baloo 2"', spoken: [[p.letter, 'en']] },
      { glyph: p.lower, font: '800 FONTSIZEpx "Baloo 2"', spoken: [[p.letter, 'en']] },
    ]
  }
  if (script === 'ur') {
    const q = QAIDA[idx]
    return q ? [{ glyph: q.ch, font: '700 FONTSIZEpx "Noto Nastaliq Urdu"', spoken: [[q.say_ur, 'ur']] }] : []
  }
  const n = NUMBERS[idx]
  const d = String(idx + 1)
  return [{ glyph: d, font: '800 FONTSIZEpx "Baloo 2"', spoken: n ? [[n.en, 'en'], [n.ur, 'ur']] : [] }]
}

const COLORS = ['#FF8A80', '#3FA3DD', '#2E9E5B', '#C9A227', '#8E6CE0', '#F07D3A']

export default function Trace() {
  const { script = 'en', idx = '0' } = useParams()
  const i = Number(idx)
  const nav = useNavigate()
  const reward = useReward()
  const { settings } = useStore()
  const targets = targetsFor(script, i)
  const [step, setStep] = useState(0)
  const [done, setDone] = useState(false)
  const [color, setColor] = useState(COLORS[0])
  const t = targets[step]

  const guideRef = useRef<HTMLCanvasElement>(null)
  const drawRef = useRef<HTMLCanvasElement>(null)
  const maskRef = useRef<Uint8Array | null>(null)
  const sizeRef = useRef(400)
  const drawing = useRef(false)
  const last = useRef<{ x: number; y: number } | null>(null)

  const setup = useCallback(async () => {
    if (!t) return
    const guide = guideRef.current!, draw = drawRef.current!
    const box = Math.min(window.innerWidth - 40, window.innerHeight - 260, 560)
    const S = Math.max(260, box)
    sizeRef.current = S
    const dpr = window.devicePixelRatio || 1
    for (const c of [guide, draw]) {
      c.width = S * dpr; c.height = S * dpr
      c.style.width = c.style.height = `${S}px`
      c.getContext('2d')!.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    const fontSize = script === 'ur' ? S * 0.5 : S * 0.78
    const font = t.font.replace('FONTSIZE', String(Math.round(fontSize)))
    try { await document.fonts.load(font, t.glyph) } catch { /* ignore */ }

    const paintGlyph = (ctx: CanvasRenderingContext2D, fill: string, stroke?: string) => {
      ctx.font = font
      ctx.textAlign = 'center'
      ctx.textBaseline = 'alphabetic'
      const m = ctx.measureText(t.glyph)
      const h = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent
      const y = S / 2 + h / 2 - m.actualBoundingBoxDescent
      const x = S / 2 + (m.actualBoundingBoxLeft - m.actualBoundingBoxRight) / 2
      ctx.fillStyle = fill
      ctx.fillText(t.glyph, x, y)
      if (stroke) {
        ctx.setLineDash([10, 10]); ctx.lineWidth = 4; ctx.strokeStyle = stroke
        ctx.strokeText(t.glyph, x, y); ctx.setLineDash([])
      }
    }
    const g = guide.getContext('2d')!
    g.clearRect(0, 0, S, S)
    paintGlyph(g, '#EEF3FA', '#9FB3CF')
    draw.getContext('2d')!.clearRect(0, 0, S, S)

    // Low resolution mask of the glyph for checking coverage.
    const N = 100
    const off = document.createElement('canvas')
    off.width = off.height = S
    const o = off.getContext('2d')!
    paintGlyph(o, '#000')
    const small = document.createElement('canvas')
    small.width = small.height = N
    const sc = small.getContext('2d')!
    sc.drawImage(off, 0, 0, N, N)
    const px = sc.getImageData(0, 0, N, N).data
    const mask = new Uint8Array(N * N)
    for (let k = 0; k < N * N; k++) mask[k] = px[k * 4 + 3] > 60 ? 1 : 0
    maskRef.current = mask
  }, [t, script])

  useEffect(() => { void setup(); setDone(false) }, [setup])
  useEffect(() => {
    if (t) say(...t.spoken)
    const onResize = () => void setup()
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, i, script])

  const pos = (e: React.PointerEvent) => {
    const r = drawRef.current!.getBoundingClientRect()
    return { x: e.clientX - r.left, y: e.clientY - r.top }
  }
  const line = (a: { x: number; y: number }, b: { x: number; y: number }) => {
    const ctx = drawRef.current!.getContext('2d')!
    ctx.strokeStyle = color
    ctx.lineWidth = sizeRef.current * (script === 'ur' ? 0.06 : 0.075)
    ctx.lineCap = 'round'; ctx.lineJoin = 'round'
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke()
  }

  const check = () => {
    const mask = maskRef.current
    if (!mask || done) return
    const N = 100
    const small = document.createElement('canvas')
    small.width = small.height = N
    const sc = small.getContext('2d')!
    sc.drawImage(drawRef.current!, 0, 0, N, N)
    const px = sc.getImageData(0, 0, N, N).data
    let glyph = 0, covered = 0, ink = 0, outside = 0
    for (let k = 0; k < N * N; k++) {
      const drawn = px[k * 4 + 3] > 40
      if (mask[k]) { glyph++; if (drawn) covered++ }
      if (drawn) { ink++; if (!near(mask, k, N)) outside++ }
    }
    const coverage = glyph ? covered / glyph : 0
    const stray = ink ? outside / ink : 1
    if (coverage > 0.62 && stray < 0.3) {
      setDone(true)
      const last = step === targets.length - 1
      reward.correct(`trace:${script}`, { big: last })
      window.setTimeout(() => {
        if (!last) { setStep(s => s + 1) }
      }, 1400)
    }
  }

  if (!t) return <Page title="Trace" back={-1}><div className="card">Nothing to trace here.</div></Page>
  const nextLetter = () => {
    const max = script === 'en' ? PHONICS.length : script === 'ur' ? QAIDA.length : 100
    sfx('whoosh'); setStep(0)
    nav(`/trace/${script}/${(i + 1) % max}`, { replace: true })
  }

  return (
    <Page title="Trace" titleUr="لکھیں" bg="school" back={-1}>
      <div className="center" style={{ gap: 12 }}>
        <div className="row" style={{ justifyContent: 'center', gap: 8 }}>
          {COLORS.map(c => (
            <button key={c} aria-label="Pick colour" onClick={() => { sfx('pop'); setColor(c) }}
              style={{ width: 46, height: 46, borderRadius: '50%', background: c, border: `4px solid ${color === c ? '#1B2A4A' : '#fff'}`, boxShadow: '0 3px 0 rgba(0,0,0,.15)' }} />
          ))}
        </div>
        <div style={{ position: 'relative', background: '#fff', borderRadius: 30, border: '5px solid #2B3550', boxShadow: '0 10px 0 rgba(27,42,74,.16)', touchAction: 'none' }}>
          <canvas ref={guideRef} style={{ display: 'block', borderRadius: 26 }} />
          <canvas ref={drawRef} style={{ position: 'absolute', inset: 0, borderRadius: 26 }}
            onPointerDown={e => { (e.target as HTMLElement).setPointerCapture(e.pointerId); drawing.current = true; last.current = pos(e); line(last.current, last.current) }}
            onPointerMove={e => { if (!drawing.current) return; const p = pos(e); line(last.current!, p); last.current = p }}
            onPointerUp={() => { drawing.current = false; check() }}
            onPointerCancel={() => { drawing.current = false }}
          />
          {done && <div style={{ position: 'absolute', right: -20, bottom: -30 }}><Noor mood="cheer" size={110} /></div>}
        </div>
        <div className="row" style={{ justifyContent: 'center' }}>
          <button className="btn white" onClick={() => { sfx('whoosh'); setDone(false); drawRef.current!.getContext('2d')!.clearRect(0, 0, sizeRef.current, sizeRef.current) }}><Icon.eraser /> Clear</button>
          <button className="btn sky" onClick={() => say(...t.spoken)}><Icon.speaker /></button>
          {done && step === targets.length - 1 && <button className="btn pop-in" onClick={nextLetter}>Next <Icon.next /></button>}
        </div>
        {settings.lang !== 'ur' && <p style={{ margin: 0, fontSize: 18, opacity: .75 }}>Follow the dotted line with your finger</p>}
      </div>
    </Page>
  )
}

function near(mask: Uint8Array, k: number, N: number) {
  const x = k % N, y = (k / N) | 0
  for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
    const xx = x + dx, yy = y + dy
    if (xx >= 0 && yy >= 0 && xx < N && yy < N && mask[yy * N + xx]) return true
  }
  return false
}
