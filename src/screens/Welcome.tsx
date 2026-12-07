import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Avatar from '../ui/Avatar'
import { sayBi, sfx } from '../audio'
import { PHRASES } from '../data'
import Noor from '../noor/Noor'
import { useStore } from '../store'
import { Icon } from '../ui/icons'
import ParentGate from '../ui/ParentGate'
import ProfileForm from '../ui/ProfileForm'
import Scene from '../ui/Scene'

export default function Welcome() {
  const nav = useNavigate()
  const { state, selectProfile, settings } = useStore()
  const [adding, setAdding] = useState(state.profiles.length === 0)
  const [gate, setGate] = useState<null | string>(null)
  const [editing, setEditing] = useState<string | null>(null)
  const editProfile = state.profiles.find(p => p.id === editing)

  const choose = (id: string) => {
    sfx('pop')
    selectProfile(id)
    sayBi(PHRASES.noor.lets_play ?? { en: "Let's play!", ur: 'آؤ کھیلیں!' }, settings.lang)
    nav('/home')
  }

  return (
    <div className="page" style={{ paddingTop: 30 }}>
      <Scene bg="sky" />
      <main className="page-inner center" style={{ gap: 14 }}>
        <button onClick={() => sayBi(PHRASES.noor.hello ?? { en: 'Hello! I am Noor.', ur: 'السلام علیکم! میں نور ہوں۔' }, settings.lang)} aria-label="Noor says hello">
          <Noor mood="wave" size={170} />
        </button>
        <h1 className="h1" style={{ textShadow: '0 3px 0 #fff' }}>Guardian Kids Learning</h1>
        <div className="ur" style={{ fontSize: 24, marginTop: -8 }}>گارڈین کڈز لرننگ</div>

        {!adding && !editProfile && state.profiles.length > 0 && (
          <>
            <div className="h2" style={{ marginTop: 6 }}>Who is learning today?</div>
            <div className="grid" style={{ width: '100%', maxWidth: 760, gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))' }}>
              {state.profiles.map(p => (
                <div key={p.id} style={{ position: 'relative', display: 'grid' }}>
                  <button className="tile" style={{ background: p.color }} onClick={() => choose(p.id)}>
                    <Avatar p={p} size={96} />
                    <span className="label">{p.name}</span>
                    {p.age && <span style={{ fontSize: 15, fontWeight: 700, opacity: .7, marginTop: -6 }}>{p.age} years old</span>}
                    <span className="row" style={{ gap: 4, fontWeight: 800 }}><span style={{ width: 26 }}><Icon.star /></span>{p.stars}</span>
                  </button>
                  <button aria-label={`Edit ${p.name}`} onClick={() => setGate(`edit:${p.id}`)}
                    style={{ position: 'absolute', top: 8, right: 8, width: 40, height: 40, borderRadius: '50%', background: '#fff', border: '3px solid #2B3550', padding: 7 }}>
                    <Icon.pencil />
                  </button>
                </div>
              ))}
              <button className="tile" onClick={() => setGate('add')} aria-label="Add a child">
                <span style={{ fontSize: 64, fontWeight: 800, lineHeight: 1 }}>+</span>
                <span className="label">Add child</span>
              </button>
            </div>
          </>
        )}

        {adding && <ProfileForm onDone={() => { setAdding(false); nav('/home') }} onCancel={state.profiles.length ? () => setAdding(false) : undefined} />}
        {editProfile && <ProfileForm key={editProfile.id} initial={editProfile} onDone={() => setEditing(null)} onCancel={() => setEditing(null)} />}

        <div className="row" style={{ marginTop: 10, justifyContent: 'center', gap: 10 }}>
          <button className="pill" onClick={() => setGate('parents')}>
            <span style={{ width: 26 }}><Icon.lock /></span> Parents
          </button>
          <button className="pill" onClick={() => nav('/privacy')}>Privacy policy <span className="ur" style={{ fontSize: 15 }}>رازداری</span></button>
        </div>
        <p style={{ margin: 0, opacity: .75, fontSize: 16 }}>Free, no ads, works offline. By Guardian Angel.</p>
      </main>
      {gate && (
        <ParentGate
          onCancel={() => setGate(null)}
          onPass={() => { const g = gate; setGate(null); if (g === 'add') setAdding(true); else if (g.startsWith('edit:')) setEditing(g.slice(5)); else nav('/parents') }}
        />
      )}
    </div>
  )
}
