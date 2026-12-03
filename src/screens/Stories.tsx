import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Art from '../art'
import { sayBi, sfx } from '../audio'
import { STORIES } from '../data'
import { useStore } from '../store'
import { BiLabel, Page } from '../ui/kit'

export default function Stories() {
  const nav = useNavigate()
  const { settings, profile } = useStore()
  const [group, setGroup] = useState<'all' | 'prophets'>(() => (sessionStorage.getItem('storyGroup') === 'prophets' ? 'prophets' : 'all'))
  const pick = (g: 'all' | 'prophets') => { sfx('tap'); setGroup(g); sessionStorage.setItem('storyGroup', g) }
  const show = group === 'prophets' && settings.islamic ? STORIES.filter(s => s.cat === 'prophets') : STORIES.filter(s => s.cat !== 'prophets')
  return (
    <Page title="Stories" titleUr="کہانیاں" bg="night" back="/home">
      {settings.islamic && (
        <div className="row" style={{ justifyContent: 'center', marginBottom: 14 }}>
          <button className={`pill ${group === 'all' ? 'on' : ''}`} onClick={() => pick('all')}>Stories <span className="ur" style={{ fontSize: 15 }}>کہانیاں</span></button>
          <button className={`pill ${group === 'prophets' ? 'on' : ''}`} onClick={() => pick('prophets')}>Prophet stories <span className="ur" style={{ fontSize: 15 }}>انبیاء کے قصے</span></button>
        </div>
      )}
      <div className="grid big">
        {show.map((s, k) => {
          const read = (profile?.progress[`story:${s.id}`] ?? 0) > 0
          return (
            <button key={s.id} className="tile pop-in" style={{ background: s.color, minHeight: 230, animationDelay: `${k * 40}ms` }}
              onClick={() => { sfx('page'); sayBi({ en: s.title_en, ur: s.title_ur }, settings.lang); nav(`/stories/${s.id}`) }}>
              <Art id={s.cover_art ?? s.pages[0]?.art[0]} size={110} className="float" />
              <BiLabel en={s.title_en} ur={s.title_ur} size={22} />
              <span style={{ fontSize: 14, fontWeight: 700, opacity: .7 }}>Ages {s.age.replace('-', ' to ')}{read ? ' · read' : ''}</span>
            </button>
          )
        })}
      </div>
    </Page>
  )
}
