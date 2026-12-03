import { useEffect, useState } from 'react'
import { preload, sfx, stopMusic } from '../audio'
import Noor from '../noor/Noor'
import { Page } from '../ui/kit'

const NOTES = [
  { n: 'C4', c: '#FF5A5F', l: 'Do' }, { n: 'D4', c: '#FFA94D', l: 'Re' }, { n: 'E4', c: '#FFD966', l: 'Mi' }, { n: 'F4', c: '#7ED67A', l: 'Fa' },
  { n: 'G4', c: '#3FA3DD', l: 'Sol' }, { n: 'A4', c: '#3F7FDD', l: 'La' }, { n: 'B4', c: '#8E6CE0', l: 'Ti' }, { n: 'C5', c: '#F5A3C7', l: 'Do' },
]
const DRUMS = [
  { id: 'kick', en: 'Boom', c: '#FF8A80' }, { id: 'snare', en: 'Tak', c: '#FFD966' }, { id: 'hat', en: 'Tss', c: '#8FDCC2' },
  { id: 'clap', en: 'Clap', c: '#7EC8F2' }, { id: 'tom', en: 'Dum', c: '#C7B3F5' }, { id: 'tabla', en: 'Tabla', c: '#FFC9A8' },
]
// Twinkle Twinkle on the xylophone, for "play along".
const TWINKLE = [0, 0, 4, 4, 5, 5, 4, -1, 3, 3, 2, 2, 1, 1, 0]

export default function Music() {
  const [tab, setTab] = useState<'xylo' | 'drums'>('xylo')
  const [hit, setHit] = useState<string | null>(null)
  const [guide, setGuide] = useState<number | null>(null)
  const [dancing, setDancing] = useState(false)

  useEffect(() => {
    stopMusic()
    preload([...NOTES.map(n => `sfx/xylo-${n.n}.mp3`), ...DRUMS.map(d => `sfx/drum-${d.id}.mp3`)])
  }, [])

  const play = (key: string, file: string) => {
    sfx(file, 0.9)
    setHit(key); setDancing(true)
    window.setTimeout(() => setHit(h => (h === key ? null : h)), 160)
    window.clearTimeout((window as unknown as { _d?: number })._d)
    ;(window as unknown as { _d?: number })._d = window.setTimeout(() => setDancing(false), 900)
  }
  const playAlong = () => {
    let i = 0
    const step = () => {
      const n = TWINKLE[i]
      setGuide(n >= 0 ? n : null)
      if (n >= 0) play(NOTES[n].n, `sfx/xylo-${NOTES[n].n}.mp3`)
      i++
      if (i < TWINKLE.length) window.setTimeout(step, 520)
      else window.setTimeout(() => setGuide(null), 600)
    }
    step()
  }

  return (
    <Page title="Music" titleUr="موسیقی" bg="candy" back="/home">
      <div className="row" style={{ justifyContent: 'center', marginBottom: 14 }}>
        <button className={`pill ${tab === 'xylo' ? 'on' : ''}`} onClick={() => setTab('xylo')}>Xylophone</button>
        <button className={`pill ${tab === 'drums' ? 'on' : ''}`} onClick={() => setTab('drums')}>Drums</button>
        {tab === 'xylo' && <button className="btn mint" onClick={playAlong}>Play Twinkle</button>}
      </div>
      <div className="center" style={{ marginBottom: 10 }}><Noor mood={dancing ? 'cheer' : 'idle'} size={120} /></div>
      {tab === 'xylo' ? (
        <div className="xylo">
          {NOTES.map((n, k) => (
            <button key={n.n} className={`bar ${hit === n.n ? 'hit' : ''} ${guide === k ? 'guide' : ''}`}
              style={{ background: n.c, height: `${300 - k * 22}px` }}
              onPointerDown={() => play(n.n, `sfx/xylo-${n.n}.mp3`)}>
              <span>{n.l}</span>
            </button>
          ))}
        </div>
      ) : (
        <div className="drums">
          {DRUMS.map(d => (
            <button key={d.id} className={`pad ${hit === d.id ? 'hit' : ''}`} style={{ background: d.c }} onPointerDown={() => play(d.id, `sfx/drum-${d.id}.mp3`)}>
              <svg viewBox="0 0 100 70" width="90"><ellipse cx="50" cy="22" rx="40" ry="14" fill="#fff" stroke="#2B3550" strokeWidth="4" /><path d="M10 22 V48 C10 70 90 70 90 48 V22" fill="rgba(255,255,255,.4)" stroke="#2B3550" strokeWidth="4" /></svg>
              <span>{d.en}</span>
            </button>
          ))}
        </div>
      )}
      <style>{`
        .xylo { display: flex; justify-content: center; align-items: center; gap: 10px; }
        .bar { width: min(10vw, 86px); border-radius: 22px; border: 4px solid #2B3550; box-shadow: 0 8px 0 rgba(27,42,74,.2); display: flex; align-items: flex-end; justify-content: center; padding-bottom: 12px; font-weight: 800; font-size: 20px; color: #1B2A4A; transition: transform .08s; position: relative; }
        .bar::before, .bar::after { content: ''; position: absolute; left: 50%; width: 14px; height: 14px; margin-left: -7px; border-radius: 50%; background: #fff; border: 3px solid #2B3550; }
        .bar::before { top: 14px; } .bar::after { bottom: 46px; }
        .bar.hit { transform: translateY(6px) scale(.97); box-shadow: 0 2px 0 rgba(27,42,74,.2); }
        .bar.guide { outline: 6px solid #fff; outline-offset: 3px; }
        .drums { display: grid; grid-template-columns: repeat(3, minmax(0, 220px)); gap: 16px; justify-content: center; }
        .pad { aspect-ratio: 1; border-radius: 32px; border: 4px solid #2B3550; box-shadow: 0 8px 0 rgba(27,42,74,.2); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; font-weight: 800; font-size: 24px; transition: transform .08s; }
        .pad.hit { transform: scale(.94); }
        @media (max-width: 560px) { .drums { grid-template-columns: repeat(2, 1fr); } .bar { width: 10vw; } }
      `}</style>
    </Page>
  )
}
