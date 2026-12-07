import { useEffect, useState } from 'react'
import Art from '../art'
import { say, sayBi, sfx, stopVoice, type Lang } from '../audio'
import { URDU_READING } from '../data'
import { useStore } from '../store'
import { Icon } from '../ui/icons'
import { BiLabel, Page } from '../ui/kit'

/* Early Urdu reading: separate letters slide together into a word, then short sentences. */

export default function UrduReading() {
  const { settings } = useStore()
  const [tab, setTab] = useState<'words' | 'sentences'>('words')
  useEffect(() => () => stopVoice(), [])
  return (
    <Page title="Urdu Reading" titleUr="اردو پڑھنا" bg="school" back="/home">
      <div className="row" style={{ justifyContent: 'center', marginBottom: 14 }}>
        {([['words', 'Join the letters', 'حروف جوڑیں'], ['sentences', 'Read sentences', 'جملے پڑھیں']] as const).map(([id, en, ur]) => (
          <button key={id} className={`pill ${tab === id ? 'on' : ''}`} onClick={() => { sfx('tap'); setTab(id); sayBi({ en, ur }, settings.lang) }}>
            {settings.lang !== 'ur' && en} {settings.lang !== 'en' && <span className="ur" style={{ fontSize: settings.lang === 'ur' ? 19 : 15 }}>{ur}</span>}
          </button>
        ))}
      </div>
      {tab === 'words' ? <JoinWords /> : <Sentences />}
    </Page>
  )
}

function JoinWords() {
  const { settings, bumpProgress } = useStore()
  const list = URDU_READING.words
  const [i, setI] = useState(0)
  const [joined, setJoined] = useState(false)
  const w = list[i]
  const speakWord = () => {
    const parts: [string, Lang][] = [[w.ur, 'ur']]
    if (settings.lang !== 'ur') parts.push([w.en, 'en'])
    say(...parts)
  }
  const join = () => { sfx('pop'); setJoined(true); bumpProgress(`uread:${w.id}`); window.setTimeout(speakWord, 450) }
  const go = (d: number) => { sfx('page'); setJoined(false); setI((i + d + list.length) % list.length) }
  if (!w) return null
  return (
    <div className="center" style={{ gap: 14 }}>
      <span style={{ fontWeight: 800, opacity: .7 }}>{i + 1} / {list.length}</span>
      <div className="card center" style={{ minWidth: 'min(92vw, 560px)', minHeight: 300, gap: 10 }}>
        {w.art && <Art id={w.art} size={120} className={joined ? 'bob' : ''} style={{ opacity: joined ? 1 : 0.25, transition: 'opacity .4s' }} />}
        <div dir="rtl" className="ur" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 130, fontSize: 'clamp(54px, 12vw, 84px)', lineHeight: 1.6 }}>
          {joined
            ? <span className="pop-in" style={{ color: '#1E6B52' }}>{w.ur}</span>
            : w.letters.map((l, k) => (
              <span key={k} style={{ margin: '0 .18em', padding: '0 .12em', borderRadius: 14, background: ['#FFE7A8', '#C9E4F6', '#F5C3E0', '#BFE8C8'][k % 4], border: '3px solid #2B3550', lineHeight: 2.3, display: 'inline-block', minWidth: '.9em', textAlign: 'center' }}>{l}</span>
            ))}
        </div>
        {joined && settings.lang !== 'ur' && <span style={{ fontSize: 22, fontWeight: 800, marginTop: 22 }}>{w.en}</span>}
      </div>
      <div className="row" style={{ justifyContent: 'center' }}>
        <button className="btn white" onClick={() => go(-1)}><Icon.back /></button>
        {!joined
          ? <button className="btn" onClick={join}>Join <span className="ur" style={{ fontSize: 18 }}>جوڑیں</span></button>
          : <button className="btn sky" onClick={speakWord}><Icon.speaker /> Again</button>}
        <button className="btn" onClick={() => go(1)}><Icon.next /></button>
      </div>
    </div>
  )
}

function Sentences() {
  const { settings, bumpProgress } = useStore()
  const list = URDU_READING.sentences
  const [i, setI] = useState(0)
  const s = list[i]
  const speak = () => {
    const parts: [string, Lang][] = [[s.ur, 'ur']]
    if (settings.lang !== 'ur') parts.push([s.en, 'en'])
    say(...parts)
  }
  useEffect(() => { if (s) { bumpProgress(`usent:${s.id}`); const t = window.setTimeout(speak, 300); return () => window.clearTimeout(t) } }, [i]) // eslint-disable-line react-hooks/exhaustive-deps
  if (!s) return null
  return (
    <div className="center" style={{ gap: 14 }}>
      <span style={{ fontWeight: 800, opacity: .7 }}>{i + 1} / {list.length}</span>
      <div className="card center pop-in" key={s.id} style={{ minWidth: 'min(92vw, 620px)', minHeight: 280, gap: 10 }}>
        {s.art && <Art id={s.art} size={130} className="bob" />}
        <span className="ur" dir="rtl" style={{ fontSize: 'clamp(40px, 8vw, 60px)', lineHeight: 1.8, color: '#1E6B52', textAlign: 'center' }}>{s.ur}</span>
        {settings.lang !== 'ur' && <BiLabel en={s.en} size={22} />}
      </div>
      <div className="row" style={{ justifyContent: 'center' }}>
        <button className="btn white" onClick={() => { sfx('page'); setI((i + list.length - 1) % list.length) }}><Icon.back /></button>
        <button className="btn sky" onClick={speak}><Icon.speaker /> Again</button>
        <button className="btn" onClick={() => { sfx('page'); setI((i + 1) % list.length) }}><Icon.next /></button>
      </div>
    </div>
  )
}
