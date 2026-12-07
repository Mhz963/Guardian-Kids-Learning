import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Art from '../art'
import { say, sfx } from '../audio'
import { POEMS } from '../data'
import { useStore } from '../store'
import { Page } from '../ui/kit'

/* Rhymes and poems: each one plays its original video, with the channel named. */
export default function Poems() {
  const nav = useNavigate()
  const { settings, profile } = useStore()
  const langs = (['en', 'ur'] as const).filter(l => POEMS.some(p => p.lang === l))
  const [lang, setLang] = useState<'en' | 'ur'>(settings.lang === 'ur' && langs.includes('ur') ? 'ur' : langs[0] ?? 'en')
  const list = POEMS.filter(p => p.lang === lang)
  return (
    <Page title="Rhymes" titleUr="نظمیں" bg="sky" back="/home">
      {langs.length > 1 && (
        <div className="row" style={{ justifyContent: 'center', marginBottom: 14 }}>
          <button className={`pill ${lang === 'en' ? 'on' : ''}`} onClick={() => { sfx('tap'); setLang('en') }}>English rhymes</button>
          <button className={`pill ${lang === 'ur' ? 'on' : ''}`} onClick={() => { sfx('tap'); setLang('ur') }}>Urdu poems <span className="ur" style={{ fontSize: 15 }}>اردو نظمیں</span></button>
        </div>
      )}
      {/* Urdu poems read from the right, like an Urdu book */}
      <div className="grid" dir={lang === 'ur' ? 'rtl' : 'ltr'}>
        {list.map((p, k) => {
          const heard = (profile?.progress[`poem:${p.id}`] ?? 0) > 0
          return (
            <button key={p.id} className="tile pop-in" style={{ background: p.color, minHeight: 190, animationDelay: `${Math.min(k, 12) * 30}ms`, position: 'relative' }}
              onClick={() => { sfx('page'); say(p.lang === 'ur' && p.title_ur ? [p.title_ur, 'ur'] : [p.title_en, 'en']); nav(`/poems/${p.id}`) }}>
              <Art id={p.art} size={84} className="mv-float" />
              {p.lang === 'ur' && p.title_ur
                ? <><span className="ur label" style={{ fontSize: 21, lineHeight: 1.7 }}>{p.title_ur}</span><span style={{ fontSize: 13, fontWeight: 700, opacity: .7 }}>{p.title_en}</span></>
                : <span className="label" style={{ fontSize: 18 }}>{p.title_en}</span>}
              {heard && <span style={{ position: 'absolute', top: 8, insetInlineEnd: 10, fontSize: 13, fontWeight: 800, opacity: .7 }}>watched</span>}
            </button>
          )
        })}
      </div>
      <p style={{ textAlign: 'center', fontSize: 14, opacity: .7, marginTop: 18 }}>
        Each rhyme plays the original video from its YouTube channel, named under the video. The videos need the internet.
      </p>
    </Page>
  )
}
