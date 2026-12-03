import { useNavigate } from 'react-router-dom'
import Art from '../art'
import { say, sfx } from '../audio'
import { POEMS, type Poem } from '../data'
import { useStore } from '../store'
import { BiLabel, Page } from '../ui/kit'

export default function Poems() {
  const nav = useNavigate()
  const { settings, profile } = useStore()
  const groups: [string, string, Poem[]][] = [
    ['English poems', 'انگریزی نظمیں', POEMS.filter(p => p.lang === 'en')],
    ['Urdu poems', 'اردو نظمیں', POEMS.filter(p => p.lang === 'ur')],
  ].filter(([, , list], i) => (list as Poem[]).length && (settings.lang === 'both' || settings.lang === (i === 0 ? 'en' : 'ur'))) as [string, string, Poem[]][]
  return (
    <Page title="Poems" titleUr="نظمیں" bg="sky" back="/home">
      {groups.map(([en, ur, list]) => (
        <section key={en} style={{ marginBottom: 22 }}>
          {groups.length > 1 && <div style={{ marginBottom: 10 }}><BiLabel en={en} ur={ur} size={24} /></div>}
          <div className="grid big">
            {list.map((p, k) => {
              const done = (profile?.progress[`poem:${p.id}`] ?? 0) > 0
              return (
                <button key={p.id} className="tile pop-in" style={{ background: p.color, minHeight: 210, animationDelay: `${Math.min(k, 12) * 35}ms` }}
                  onClick={() => { sfx('page'); say([p.lang === 'ur' ? p.title_ur : p.title_en, p.lang]); nav(`/poems/${p.id}`) }}>
                  <Art id={p.art[0]} size={100} className="mv-float" />
                  {p.lang === 'ur'
                    ? <span className="ur label" style={{ fontSize: 24 }}>{p.title_ur}</span>
                    : <span className="label" style={{ fontSize: 22 }}>{p.title_en}</span>}
                  <span style={{ fontSize: 14, fontWeight: 700, opacity: .7 }}>{p.lang === 'ur' ? p.title_en : ''}{done ? (p.lang === 'ur' ? ' · ' : '') + 'heard' : ''}</span>
                </button>
              )
            })}
          </div>
        </section>
      ))}
    </Page>
  )
}
