import { useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { onSpeaking, say, sfx, stopVoice, voiceOn, type Lang } from '../audio'
import { STORIES } from '../data'
import Noor from '../noor/Noor'
import { useStore } from '../store'
import { Icon } from '../ui/icons'
import { Page, useReward } from '../ui/kit'
import Stage from '../ui/Stage'

const wait = (ms: number) => new Promise(r => window.setTimeout(r, ms))
/** Rough reading time when the voice is switched off, so the story still moves on by itself. */
const readTime = (text: string) => Math.max(3000, text.split(/\s+/).length * 420)

/** Plays a whole story in one go: each page is read aloud, then the next page comes by itself. */
export default function StoryReader() {
  const { id = '' } = useParams()
  const story = STORIES.find(s => s.id === id)
  const nav = useNavigate()
  const reward = useReward()
  const { settings, bumpProgress } = useStore()
  const [page, setPage] = useState(0)
  const [playing, setPlaying] = useState(true)
  const [talking, setTalking] = useState(false)
  const run = useRef(0)
  const n = story?.pages.length ?? 0
  const end = page >= n
  const p = story?.pages[page]

  useEffect(() => onSpeaking(setTalking), [])
  useEffect(() => () => { run.current++; stopVoice() }, [])
  useEffect(() => {
    const onHide = () => setPlaying(false)
    window.addEventListener('gk-hidden', onHide)
    return () => window.removeEventListener('gk-hidden', onHide)
  }, [])

  const parts = (en: string, ur: string) => {
    const out: [string, Lang][] = []
    if (settings.lang !== 'ur') out.push([en, 'en'])
    if (settings.lang !== 'en') out.push([ur, 'ur'])
    return out
  }

  // The player: read this page, pause a moment, turn to the next one.
  useEffect(() => {
    if (!story) return
    const my = ++run.current
    const alive = () => my === run.current
    if (end) {
      bumpProgress(`story:${story.id}`)
      reward.finish('story')
      void (async () => { await wait(1600); if (alive()) await say(...parts(story.moral_en, story.moral_ur)) })()
      return
    }
    if (!playing || !p) return
    void (async () => {
      await wait(page === 0 ? 900 : 1100)
      if (!alive()) return
      const t0 = Date.now()
      const ok = await say(...parts(p.en, p.ur))
      if (!alive() || !ok) return
      if (!voiceOn()) await wait(Math.max(0, readTime(settings.lang === 'ur' ? p.ur : p.en) - (Date.now() - t0)))
      await wait(900)
      if (!alive()) return
      sfx('page', 0.4)
      setPage(x => x + 1)
    })()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, playing, story?.id])

  if (!story) return <Page title="Stories" back="/stories"><div className="card">Story not found.</div></Page>

  const toggle = () => {
    sfx('tap')
    if (playing) { run.current++; stopVoice(); setPlaying(false) } else setPlaying(true)
  }
  const restart = () => { sfx('whoosh'); run.current++; stopVoice(); setPage(0); setPlaying(true) }

  return (
    <Page title={story.title_en} titleUr={story.title_ur} bg={end ? 'night' : p?.bg ?? 'sky'} back="/stories">
      {!end && p ? (
        <div className="story">
          <Stage art={p.art} moves={p.moves} scene={page} talking={talking} noor={p.noor} />
          <div className="card story-text pop-in" key={page}>
            {settings.lang !== 'ur' && <p className="en-line">{p.en}</p>}
            {settings.lang !== 'en' && <p className="ur ur-line">{p.ur}</p>}
          </div>
          <div className="row" style={{ flexWrap: 'nowrap', gap: 12 }}>
            <button className={`btn ${playing ? 'white' : ''}`} onClick={toggle} aria-label={playing ? 'Pause' : 'Play'}>
              {playing ? <Icon.pause /> : <Icon.play />}
            </button>
            <div className="story-progress" style={{ flex: 1 }} aria-hidden>
              <div style={{ width: `${((page + 1) / n) * 100}%` }} />
            </div>
            <button className="btn sky" onClick={restart} aria-label="Start again"><Icon.replay /></button>
          </div>
        </div>
      ) : (
        <div className="center" style={{ gap: 12, paddingTop: 10 }}>
          <div className="enter-drop"><Noor mood="cheer" size={190} /></div>
          <div className="card center pop-in" style={{ gap: 6, maxWidth: 640 }}>
            <div className="h2">The End <span className="ur" style={{ fontSize: 22 }}>ختم شد</span></div>
            {settings.lang !== 'ur' && <p style={{ fontSize: 24, fontWeight: 700, margin: 0 }}>{story.moral_en}</p>}
            {settings.lang !== 'en' && <p className="ur" style={{ fontSize: 24, margin: 0 }}>{story.moral_ur}</p>}
            <div className="row" style={{ justifyContent: 'center', marginTop: 8 }}>
              <button className="btn" onClick={restart}><Icon.replay /> Watch again</button>
              <button className="btn mint" onClick={() => nav('/stories')}>More stories</button>
            </div>
            {story.source && <p style={{ fontSize: 12, opacity: .6, margin: '6px 0 0', maxWidth: 560, textAlign: 'center' }}>For parents: based on {story.source}. Waiting to be checked by a scholar.</p>}
          </div>
        </div>
      )}
      <style>{`
        .story { display: grid; gap: 14px; }
        .story-text { padding: 16px 24px; }
        .en-line { font-size: clamp(22px, 3.2vw, 30px); font-weight: 700; margin: 0; line-height: 1.35; }
        .ur-line { font-size: clamp(20px, 2.8vw, 28px); margin: 4px 0 0; }
      `}</style>
    </Page>
  )
}
