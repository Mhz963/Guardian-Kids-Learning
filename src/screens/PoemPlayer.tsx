import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { sfx, stopVoice } from '../audio'
import { POEMS } from '../data'
import Noor from '../noor/Noor'
import { useStore } from '../store'
import { Icon } from '../ui/icons'
import { Page } from '../ui/kit'

/** Plays a rhyme's original video (privacy-enhanced YouTube player) and credits its channel. */
export default function PoemPlayer() {
  const { id = '' } = useParams()
  const nav = useNavigate()
  const { bumpProgress } = useStore()
  const p = POEMS.find(x => x.id === id)
  const [online, setOnline] = useState(navigator.onLine)
  useEffect(() => {
    const on = () => setOnline(true), off = () => setOnline(false)
    window.addEventListener('online', on); window.addEventListener('offline', off)
    return () => { window.removeEventListener('online', on); window.removeEventListener('offline', off) }
  }, [])
  useEffect(() => { stopVoice(); if (p) bumpProgress(`poem:${p.id}`) }, [id]) // eslint-disable-line react-hooks/exhaustive-deps
  if (!p) return <Page title="Rhymes" back="/poems"><p>Not found</p></Page>
  const list = POEMS.filter(x => x.lang === p.lang)
  const i = list.findIndex(x => x.id === p.id)
  const go = (d: number) => { sfx('page'); nav(`/poems/${list[(i + d + list.length) % list.length].id}`, { replace: true }) }
  return (
    <Page title="Rhymes" titleUr="نظمیں" bg="sky" back="/poems">
      <div className="center" style={{ gap: 12 }}>
        <div className="center" style={{ gap: 2, textAlign: 'center' }}>
          {p.title_ur && <span className="ur" style={{ fontSize: 'clamp(24px, 6vw, 34px)', lineHeight: 1.8 }}>{p.title_ur}</span>}
          <span style={{ fontSize: p.title_ur ? 17 : 'clamp(22px, 5vw, 30px)', fontWeight: 800, opacity: p.title_ur ? .75 : 1 }}>{p.title_en}</span>
        </div>
        <div className="card" style={{ width: 'min(96vw, 900px)', padding: 8 }}>
          {online && p.embed === false ? (
            // the channel only lets this video play on YouTube itself
            <div className="center" style={{ aspectRatio: '16 / 9', gap: 10, padding: 16 }}>
              <Noor mood="wave" size={130} />
              <span style={{ fontSize: 20, fontWeight: 800, textAlign: 'center' }}>This video plays on YouTube</span>
              <span className="ur" style={{ fontSize: 21 }}>یہ ویڈیو یوٹیوب پر چلے گی</span>
              <a className="btn" href={`https://www.youtube.com/watch?v=${p.video_id}`} target="_blank" rel="noopener noreferrer" onClick={() => sfx('tap')}>
                Watch on YouTube <span className="ur" style={{ fontSize: 17 }}>یوٹیوب پر دیکھیں</span>
              </a>
            </div>
          ) : online ? (
            <div style={{ position: 'relative', width: '100%', aspectRatio: '16 / 9', borderRadius: 14, overflow: 'hidden', background: '#000' }}>
              <iframe key={p.video_id} title={p.video_title}
                src={`https://www.youtube-nocookie.com/embed/${p.video_id}?rel=0&modestbranding=1&playsinline=1&autoplay=1`}
                allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin"
                style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', border: 0 }} />
            </div>
          ) : (
            <div className="center" style={{ aspectRatio: '16 / 9', gap: 10, padding: 16 }}>
              <Noor mood="think" size={140} />
              <span style={{ fontSize: 22, fontWeight: 800, textAlign: 'center' }}>This rhyme needs the internet</span>
              <span className="ur" style={{ fontSize: 22 }}>اس نظم کے لیے انٹرنیٹ چاہیے</span>
            </div>
          )}
        </div>
        <div style={{ fontSize: 14, fontWeight: 700, opacity: .8, textAlign: 'center', maxWidth: 900, padding: '0 10px' }}>
          Video: “{p.video_title}” by {p.channel}, played from YouTube. All rights belong to the channel.
        </div>
        <div className="row" style={{ justifyContent: 'center' }}>
          <button className="btn white" onClick={() => go(-1)} aria-label="Previous"><Icon.back /></button>
          <span style={{ fontWeight: 800, opacity: .7 }}>{i + 1} / {list.length}</span>
          <button className="btn" onClick={() => go(1)} aria-label="Next"><Icon.next /></button>
        </div>
      </div>
    </Page>
  )
}
