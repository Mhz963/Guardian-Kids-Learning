import { useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import Art from '../art'
import { stopMusic, stopVoice } from '../audio'
import { SONGS } from '../data'
import Noor from '../noor/Noor'
import { useStore } from '../store'
import { Icon } from '../ui/icons'
import { Page, useReward } from '../ui/kit'

const BASE = import.meta.env.BASE_URL || './'
const SPOTS = [
  { left: '6%', top: '42%' }, { left: '72%', top: '38%' }, { left: '30%', top: '8%' },
  { left: '82%', top: '6%' }, { left: '4%', top: '6%' }, { left: '54%', top: '58%' },
]

export default function SongPlayer() {
  const { id = '' } = useParams()
  const song = SONGS.find(s => s.id === id)
  const nav = useNavigate()
  const reward = useReward()
  const { bumpProgress } = useStore()
  const audio = useRef<HTMLAudioElement | null>(null)
  const [t, setT] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [ended, setEnded] = useState(false)

  useEffect(() => {
    if (!song) return
    stopMusic(); stopVoice()
    const a = new Audio(BASE + song.file.replace(/^\//, ''))
    audio.current = a
    a.onplay = () => setPlaying(true)
    a.onpause = () => setPlaying(false)
    a.onended = () => { setPlaying(false); setEnded(true); bumpProgress(`song:${song.id}`); reward.finish('song') }
    void a.play().catch(() => setPlaying(false))
    const onHide = () => a.pause()
    window.addEventListener('gk-hidden', onHide)
    let raf = 0
    const loop = () => { setT(a.currentTime); raf = requestAnimationFrame(loop) }
    raf = requestAnimationFrame(loop)
    return () => { cancelAnimationFrame(raf); window.removeEventListener('gk-hidden', onHide); a.pause(); audio.current = null }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [song?.id])

  if (!song) return <Page title="Songs" back="/songs"><div className="card">Song not found.</div></Page>
  const beat = 60 / (song.bpm ?? 100)
  const li = song.lines.findIndex(l => t >= l.start - 0.15 && t < l.end + 0.4)
  const lineIdx = li >= 0 ? li : song.lines.findIndex(l => l.start > t) - 1
  const line = song.lines[Math.max(0, lineIdx)]
  const nextLine = song.lines[Math.max(0, lineIdx) + 1]
  const singing = !!line?.words.some(w => t >= w.start && t < w.end)
  const pulse = playing ? 1 + 0.06 * Math.max(0, Math.cos(((t % beat) / beat) * Math.PI * 2)) : 1
  const rtl = song.lang === 'ur'

  const toggle = () => { const a = audio.current; if (!a) return; if (a.paused) { setEnded(false); void a.play() } else a.pause() }
  const restart = () => { const a = audio.current; if (!a) return; a.currentTime = 0; setEnded(false); void a.play() }

  return (
    <Page title={song.lang === 'ur' ? '' : song.title_en} titleUr={song.lang === 'ur' ? song.title_ur : undefined} bg={song.scene.bg} back="/songs">
      <div className="stage-song">
        {song.scene.art.slice(0, 6).map((a, k) => (
          <div key={a + k} style={{ position: 'absolute', ...SPOTS[k], transform: `scale(${k % 2 ? 2 - pulse : pulse}) rotate(${playing ? Math.sin(t * 2 + k) * 6 : 0}deg)` }}>
            <Art id={a} size={k < 2 ? 'min(170px, 24vw)' : 'min(110px, 16vw)'} />
          </div>
        ))}
        <div style={{ position: 'absolute', left: '50%', top: '34%', transform: `translate(-50%, -50%) scale(${pulse})` }}>
          <Noor mood={ended ? 'cheer' : singing ? 'talk' : playing ? 'fly' : 'idle'} size={150} />
        </div>
      </div>

      <div className="card karaoke" dir={rtl ? 'rtl' : 'ltr'}>
        {line ? (
          <>
            <p className={`kline ${rtl ? 'ur' : ''}`}>
              {line.words.map((w, k) => {
                const on = t >= w.start && t < w.end
                const past = t >= w.end
                return <span key={k}><span className={`kw ${on ? 'on' : ''} ${past ? 'past' : ''}`}>{w.w}</span>{' '}</span>
              })}
            </p>
            {line.roman && <p className="roman" dir="ltr">{line.roman}</p>}
            {nextLine && <p className={`knext ${rtl ? 'ur' : ''}`}>{nextLine.text}</p>}
          </>
        ) : <p className="kline">{rtl ? song.title_ur : song.title_en}</p>}
      </div>

      <div className="row" style={{ justifyContent: 'center', marginTop: 12 }}>
        <button className="btn white" onClick={restart}><Icon.replay /></button>
        <button className="btn" onClick={toggle} style={{ minWidth: 130 }}>{playing ? <Icon.pause /> : <Icon.play />}</button>
        <button className="btn mint" onClick={() => { const i = SONGS.findIndex(s => s.id === song.id); nav(`/songs/${SONGS[(i + 1) % SONGS.length].id}`, { replace: true }); setEnded(false) }}><Icon.next /></button>
      </div>
      <div className="song-progress"><div style={{ width: `${Math.min(100, (t / song.duration) * 100)}%` }} /></div>
      <p style={{ textAlign: 'center', opacity: .7, fontSize: 14, margin: '6px 0 0', position: 'relative' }}>{song.credit}</p>
      <style>{`
        .stage-song { position: relative; height: min(40vh, 360px); }
        .karaoke { text-align: center; padding: 14px 20px; min-height: 140px; }
        .kline { font-size: clamp(26px, 4.2vw, 42px); font-weight: 800; margin: 0; line-height: 1.3; }
        .kline.ur { line-height: 2; font-weight: 400; }
        .kw { transition: color .1s, transform .1s; display: inline-block; color: #1B2A4A; }
        .kw.past { color: #3FA3DD; }
        .kw.on { color: #E0457B; transform: translateY(-6px) scale(1.12); }
        .roman { margin: 2px 0 0; font-size: 18px; opacity: .7; font-style: italic; }
        .knext { margin: 6px 0 0; font-size: clamp(18px, 2.6vw, 24px); opacity: .45; font-weight: 700; }
        .song-progress { position: relative; height: 12px; background: rgba(255,255,255,.7); border: 3px solid #2B3550; border-radius: 99px; overflow: hidden; max-width: 640px; margin: 14px auto 0; }
        .song-progress div { height: 100%; background: #FFD966; }
      `}</style>
    </Page>
  )
}
