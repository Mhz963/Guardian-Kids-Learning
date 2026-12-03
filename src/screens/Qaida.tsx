import { useNavigate } from 'react-router-dom'
import Art from '../art'
import { say, sfx } from '../audio'
import { QAIDA } from '../data'
import { useStore } from '../store'
import { Page } from '../ui/kit'
import { StarMini } from './Phonics'

const TINTS = ['#8FDCC2', '#FFD966', '#FFC9A8', '#7EC8F2', '#C7B3F5', '#7ED67A', '#FF8A80']

export default function Qaida() {
  const nav = useNavigate()
  const { profile } = useStore()
  return (
    <Page title="Urdu Qaida" titleUr="اردو قاعدہ" bg="grass" back="/home">
      <div className="grid small" style={{ direction: 'rtl' }}>
        {QAIDA.map((q, i) => {
          const done = (profile?.progress[`qaida:${i}`] ?? 0) > 0
          return (
            <button key={q.ch + i} className="tile pop-in" style={{ background: TINTS[i % TINTS.length], minHeight: 150, animationDelay: `${i * 12}ms` }}
              onClick={() => { sfx('pop'); say([q.say_ur, 'ur']); nav(`/qaida/${i}`) }}>
              <span className="ur" style={{ fontSize: 52, lineHeight: 1.6 }}>{q.ch}</span>
              <Art id={q.word.art} size={46} />
              {done && <span style={{ position: 'absolute', top: 6, left: 8, width: 26 }}><StarMini /></span>}
            </button>
          )
        })}
      </div>
    </Page>
  )
}
