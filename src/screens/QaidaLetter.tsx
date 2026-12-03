import { useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import Art from '../art'
import { say, sfx } from '../audio'
import { QAIDA } from '../data'
import Noor from '../noor/Noor'
import { useStore } from '../store'
import { Icon } from '../ui/icons'
import { Page } from '../ui/kit'

// Letters that never join to the following letter.
const NON_JOINING = new Set(['ا', 'آ', 'د', 'ڈ', 'ذ', 'ر', 'ڑ', 'ز', 'ژ', 'و', 'ے', 'ء'])
const T = 'ـ' // tatweel, shows the joined shapes

export default function QaidaLetter() {
  const { idx = '0' } = useParams()
  const i = Number(idx)
  const q = QAIDA[i]
  const nav = useNavigate()
  const { bumpProgress, settings } = useStore()

  const speak = () => {
    if (!q) return
    const parts: [string, 'en' | 'ur'][] = [[q.say_ur, 'ur'], [q.word.ur, 'ur']]
    if (settings.lang !== 'ur') parts.push([q.word.en, 'en'])
    say(...parts)
  }
  useEffect(() => {
    if (!q) return
    bumpProgress(`qaida:${i}`)
    const t = window.setTimeout(speak, 300)
    return () => window.clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [i])

  if (!q) return <Page title="Urdu Qaida" back="/qaida"><div className="card">Loading.</div></Page>
  const go = (d: number) => { sfx('whoosh'); nav(`/qaida/${(i + d + QAIDA.length) % QAIDA.length}`, { replace: true }) }
  const joins = !NON_JOINING.has(q.ch) && !['ھ', 'ء'].includes(q.ch)
  const forms = [
    { label: 'Alone', ur: 'الگ', s: q.ch },
    ...(joins ? [{ label: 'Start', ur: 'شروع', s: q.ch + T }, { label: 'Middle', ur: 'درمیان', s: T + q.ch + T }] : []),
    { label: 'End', ur: 'آخر', s: T + q.ch },
  ]

  return (
    <Page title={q.name_en} titleUr={q.say_ur} bg="grass" back="/qaida">
      <div style={{ display: 'grid', gap: 18 }}>
        <div className="card center" style={{ gap: 4 }}>
          <button onClick={speak} className="pop-in" key={i} aria-label="Listen">
            <span className="ur" style={{ fontSize: 'clamp(110px, 20vw, 180px)', lineHeight: 1.25, display: 'block', paddingTop: 10, paddingBottom: '0.55em', color: '#2E8B6A' }}>{q.ch}</span>
          </button>
          <div className="row" style={{ justifyContent: 'center' }}>
            <button className="btn sky" onClick={speak}><Icon.speaker /> سنیں</button>
            <button className="btn mint" onClick={() => nav(`/trace/ur/${i}`)}><Icon.pencil /> لکھیں</button>
          </div>
        </div>

        <div className="row" style={{ alignItems: 'stretch', justifyContent: 'center' }}>
          <button className="tile pop-in" style={{ minWidth: 240 }} onClick={() => say([q.word.ur, 'ur'], [q.word.en, 'en'])}>
            <Art id={q.word.art} size={120} />
            <span className="ur" style={{ fontSize: 34 }}>{q.word.ur}</span>
            <span style={{ fontSize: 18, opacity: .75 }}>{q.word.roman} · {q.word.en}</span>
          </button>
          <div className="card" style={{ flex: 1, minWidth: 260 }}>
            <div className="h2" style={{ marginBottom: 6 }}>Letter shapes <span className="ur" style={{ fontSize: 18 }}>حرف کی شکلیں</span></div>
            <div className="row" style={{ justifyContent: 'space-around', direction: 'rtl' }}>
              {forms.map(f => (
                <div key={f.label} className="center" style={{ gap: 0 }}>
                  <span className="ur" style={{ fontSize: 54, lineHeight: 1.4, paddingBottom: '0.6em', display: 'block', color: '#1B2A4A' }}>{f.s}</span>
                  <span style={{ fontSize: 15, fontWeight: 700, opacity: .7 }}>{f.label}</span>
                </div>
              ))}
            </div>
            {q.note_en && <p style={{ margin: '8px 0 0', fontSize: 16, opacity: .8 }}>{q.note_en}</p>}
          </div>
        </div>

        <div className="row" style={{ justifyContent: 'space-between' }}>
          <button className="btn white" onClick={() => go(-1)}><Icon.back /></button>
          <Noor mood="idle" size={90} onClick={speak} />
          <button className="btn white" onClick={() => go(1)}><Icon.next /></button>
        </div>
      </div>
    </Page>
  )
}
