import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import Art from '../art'
import { say, sfx } from '../audio'
import { PHONICS, shuffle } from '../data'
import Noor from '../noor/Noor'
import { useStore } from '../store'
import { Icon } from '../ui/icons'
import { Page, useReward } from '../ui/kit'

export default function Letter() {
  const { letter = 'A' } = useParams()
  const nav = useNavigate()
  const { bumpProgress } = useStore()
  const idx = Math.max(0, PHONICS.findIndex(p => p.letter === letter))
  const p = PHONICS[idx]
  const [quiz, setQuiz] = useState(false)

  useEffect(() => {
    if (!p) return
    bumpProgress(`abc:${p.letter}`)
    const t = window.setTimeout(() => say([p.say_en, 'en']), 300)
    return () => window.clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [p?.letter])

  if (!p) return <Page title="ABC" back="/abc"><div className="card">Letters are loading.</div></Page>
  const go = (d: number) => { const n = PHONICS[(idx + d + PHONICS.length) % PHONICS.length]; sfx('whoosh'); nav(`/abc/${n.letter}`, { replace: true }); setQuiz(false) }

  return (
    <Page title={`Letter ${p.upper}`} bg="sky" back="/abc">
      <div className="letter-layout">
        <div className="card center" style={{ gap: 4, position: 'relative' }}>
          <button onClick={() => say([p.say_en, 'en'])} className="pop-in" key={p.letter} aria-label={`Say ${p.letter}`}>
            <span className="big-letter">{p.upper}<span style={{ color: '#3FA3DD' }}>{p.lower}</span></span>
          </button>
          <div className="row" style={{ justifyContent: 'center' }}>
            <button className="btn sky" onClick={() => say([p.say_en, 'en'])}><Icon.speaker /> Listen</button>
            <button className="btn mint" onClick={() => nav(`/trace/en/${idx}`)}><Icon.pencil /> Trace</button>
            <button className="btn" onClick={() => setQuiz(true)}><Icon.star /> Play</button>
          </div>
        </div>

        {!quiz ? (
          <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))' }}>
            {p.words.map(w => (
              <button key={w.en} className="tile pop-in" onClick={() => { sfx('pop'); say([w.en, 'en']) }}>
                <Art id={w.art} size={100} className="art" />
                <span className="label"><b style={{ color: '#C2414B' }}>{w.en.slice(0, 1)}</b>{w.en.slice(1)}</span>
              </button>
            ))}
          </div>
        ) : (
          <LetterQuiz letter={p.letter} onDone={() => setQuiz(false)} />
        )}

        <div className="row" style={{ justifyContent: 'space-between' }}>
          <button className="btn white" onClick={() => go(-1)}><Icon.back /> {PHONICS[(idx - 1 + PHONICS.length) % PHONICS.length].upper}</button>
          <Noor mood="idle" size={90} onClick={() => say([p.say_en, 'en'])} />
          <button className="btn white" onClick={() => go(1)}>{PHONICS[(idx + 1) % PHONICS.length].upper} <Icon.next /></button>
        </div>
      </div>
      <style>{`
        .letter-layout { display: grid; gap: 18px; }
        .big-letter { font-size: clamp(120px, 22vw, 200px); font-weight: 800; line-height: 1; color: #C2414B; text-shadow: 0 6px 0 rgba(27,42,74,.15); }
      `}</style>
    </Page>
  )
}

/** Which picture starts with this letter? 3 rounds. */
function LetterQuiz({ letter, onDone }: { letter: string; onDone: () => void }) {
  const reward = useReward()
  const [round, setRound] = useState(0)
  const [wrong, setWrong] = useState<string | null>(null)
  const [opts] = useState(() => {
    const me = PHONICS.find(p => p.letter === letter)!
    const others = PHONICS.filter(p => p.letter !== letter)
    return shuffle(me.words.filter(w => w.art)).slice(0, 3).map(w => {
      const distract = shuffle(others).slice(0, 2).map(o => o.words.find(x => x.art) ?? o.words[0])
      return { answer: w, choices: shuffle([w, ...distract]) }
    })
  })
  const cur = opts[round]
  useEffect(() => { if (cur) say([`Which one starts with ${letter}?`, 'en']) }, [round, cur, letter])
  if (!cur) return null
  return (
    <div className="card center" style={{ gap: 10 }}>
      <div className="h2">Which one starts with {letter}?</div>
      <div className="row" style={{ justifyContent: 'center', gap: 16 }}>
        {cur.choices.map(c => (
          <button key={c.en} className={`tile ${wrong === c.en ? 'shake-soft' : ''}`} style={{ width: 160 }}
            onClick={() => {
              if (c.en === cur.answer.en) {
                reward.correct(`abcquiz:${letter}`, { big: round === opts.length - 1 })
                say([c.en, 'en'])
                window.setTimeout(() => (round + 1 < opts.length ? setRound(r => r + 1) : onDone()), 1300)
              } else { setWrong(c.en); reward.tryAgain(false); say([c.en, 'en']); window.setTimeout(() => setWrong(null), 500) }
            }}>
            <Art id={c.art} size={100} />
          </button>
        ))}
      </div>
    </div>
  )
}
