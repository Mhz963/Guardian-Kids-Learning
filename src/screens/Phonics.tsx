import { useNavigate } from 'react-router-dom'
import Art from '../art'
import { say, sfx } from '../audio'
import { PHONICS } from '../data'
import { useStore } from '../store'
import { Page } from '../ui/kit'

const TINTS = ['#FFD966', '#8FDCC2', '#7EC8F2', '#FFC9A8', '#C7B3F5', '#FF8A80', '#7ED67A']

export default function Phonics() {
  const nav = useNavigate()
  const { profile } = useStore()
  return (
    <Page title="ABC" titleUr="انگریزی حروف" bg="sky" back="/home">
      <div className="grid small">
        {PHONICS.map((p, i) => {
          const done = (profile?.progress[`abc:${p.letter}`] ?? 0) > 0
          return (
            <button key={p.letter} className="tile pop-in" style={{ background: TINTS[i % TINTS.length], minHeight: 140, animationDelay: `${i * 15}ms` }}
              onClick={() => { sfx('pop'); say([p.letter, 'en']); nav(`/abc/${p.letter}`) }}>
              <span style={{ fontSize: 50, fontWeight: 800, lineHeight: 1 }}>{p.upper}{p.lower}</span>
              <Art id={p.words[0]?.art} size={52} />
              {done && <span style={{ position: 'absolute', top: 6, insetInlineEnd: 8, width: 26 }}><StarMini /></span>}
            </button>
          )
        })}
      </div>
    </Page>
  )
}

export function StarMini() {
  return <svg viewBox="0 0 32 32"><path d="M16 3l3.9 8 8.7 1.1-6.4 6 1.7 8.7L16 22.6l-7.9 4.2 1.7-8.7-6.4-6 8.7-1.1z" fill="#FFD966" stroke="#C9A227" strokeWidth={2.2} /></svg>
}
