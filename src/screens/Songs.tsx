import { useNavigate } from 'react-router-dom'
import Art from '../art'
import { sfx } from '../audio'
import { SONGS } from '../data'
import { useStore } from '../store'
import { BiLabel, Page } from '../ui/kit'

export default function Songs() {
  const nav = useNavigate()
  const { settings } = useStore()
  const list = SONGS.filter(s => settings.lang === 'both' || s.lang === settings.lang)
  return (
    <Page title="Songs" titleUr="گیت" bg="sky" back="/home">
      {list.length === 0 && <div className="card center">Songs are on their way.</div>}
      <div className="grid big">
        {list.map((s, k) => (
          <button key={s.id} className="tile pop-in" style={{ background: s.color, minHeight: 210, animationDelay: `${k * 30}ms` }}
            onClick={() => { sfx('pop'); nav(`/songs/${s.id}`) }}>
            <div className="row" style={{ justifyContent: 'center', gap: 0 }}>
              {s.scene.art.slice(0, 2).map((a, i) => <Art key={a} id={a} size={i ? 70 : 96} className="float" style={{ animationDelay: `${i * .8}s` }} />)}
            </div>
            <BiLabel en={s.title_en} ur={s.title_ur} mode={s.lang === 'ur' ? (settings.lang === 'en' ? 'en' : 'ur') : settings.lang === 'ur' ? 'ur' : 'en'} size={22} />
            <span style={{ fontSize: 14, fontWeight: 700, opacity: .7 }}>{Math.round(s.duration)}s · {s.credit}</span>
          </button>
        ))}
      </div>
    </Page>
  )
}
