import { useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { onSpeaking, say, sfx, stopVoice, voiceOn } from '../audio'
import { POEMS } from '../data'
import Noor from '../noor/Noor'
import { useStore } from '../store'
import { Icon } from '../ui/icons'
import { Page, useReward } from '../ui/kit'
import Stage from '../ui/Stage'

const wait = (ms: number) => new Promise(r => window.setTimeout(r, ms))

/** Recites a poem in one go, line by line, lighting up each line and its picture. */
export default function PoemPlayer() {
  const { id = '' } = useParams()
  const poem = POEMS.find(p => p.id === id)
  const nav = useNavigate()
  const reward = useReward()
  const { bumpProgress } = useStore()
  const [line, setLine] = useState(0)
  const [playing, setPlaying] = useState(true)
  const [talking, setTalking] = useState(false)
  const run = useRef(0)
  const box = useRef<HTMLDivElement>(null)
  const n = poem?.lines.length ?? 0
  const end = line >= n

  useEffect(() => onSpeaking(setTalking), [])
  useEffect(() => () => { run.current++; stopVoice() }, [])
  useEffect(() => {
    const onHide = () => setPlaying(false)
    window.addEventListener('gk-hidden', onHide)
    return () => window.removeEventListener('gk-hidden', onHide)
  }, [])
  useEffect(() => {
    box.current?.querySelector('.on')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
  }, [line])

  useEffect(() => {
    if (!poem) return
    const my = ++run.current
    const alive = () => my === run.current
    if (end) { bumpProgress(`poem:${poem.id}`); reward.finish('poem'); return }
    if (!playing) return
    void (async () => {
      await wait(line === 0 ? 1000 : 250)
      if (!alive()) return
      const t0 = Date.now()
      const ok = await say([poem.lines[line].text, poem.lang])
      if (!alive() || !ok) return
      if (!voiceOn()) await wait(Math.max(0, 2600 - (Date.now() - t0)))
      await wait(line % 2 === 1 ? 650 : 300)
      if (alive()) setLine(x => x + 1)
    })()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [line, playing, poem?.id])

  if (!poem) return <Page title="Poems" back="/poems"><div className="card">Poem not found.</div></Page>
  const ur = poem.lang === 'ur'
  const art = [...new Set([...poem.art, ...poem.lines.map(l => l.art).filter((a): a is string => !!a)])].slice(0, 5)
  const toggle = () => { sfx('tap'); if (playing) { run.current++; stopVoice(); setPlaying(false) } else setPlaying(true) }
  const restart = () => { sfx('whoosh'); run.current++; stopVoice(); setLine(0); setPlaying(true) }

  return (
    <Page title={poem.title_en} titleUr={poem.title_ur} bg={poem.bg} back="/poems">
      <div style={{ display: 'grid', gap: 14 }}>
        <Stage art={art} scene={0} talking={talking} focus={end ? undefined : poem.lines[line]?.art} height="min(36vh, 330px)" maxVh={17} />
        <div ref={box} className="card poem-box">
          {poem.lines.map((l, k) => (
            <p key={k} className={`${ur ? 'ur ' : ''}poem-line ${k === line ? 'on' : ''} ${k < line ? 'done' : ''}`}>{l.text}</p>
          ))}
        </div>
        {!end ? (
          <div className="row" style={{ flexWrap: 'nowrap', gap: 12 }}>
            <button className={`btn ${playing ? 'white' : ''}`} onClick={toggle} aria-label={playing ? 'Pause' : 'Play'}>{playing ? <Icon.pause /> : <Icon.play />}</button>
            <div className="story-progress" style={{ flex: 1 }} aria-hidden><div style={{ width: `${((line + 1) / n) * 100}%` }} /></div>
            <button className="btn sky" onClick={restart} aria-label="Start again"><Icon.replay /></button>
          </div>
        ) : (
          <div className="row pop-in" style={{ justifyContent: 'center', alignItems: 'center' }}>
            <Noor mood="cheer" size={110} />
            <button className="btn" onClick={restart}><Icon.replay /> Again</button>
            <button className="btn mint" onClick={() => nav('/poems')}>More poems</button>
          </div>
        )}
      </div>
      <style>{`
        .poem-box { max-height: 34vh; overflow-y: auto; padding: 14px 22px; text-align: center; }
        .poem-line { margin: 4px 0; font-size: clamp(20px, 2.8vw, 28px); font-weight: 700; opacity: .45; transition: opacity .3s, transform .3s, color .3s; }
        .poem-line.ur { font-weight: 400; line-height: 2; }
        .poem-line.done { opacity: .75; }
        .poem-line.on { opacity: 1; color: #1E6B52; transform: scale(1.06); }
      `}</style>
    </Page>
  )
}
