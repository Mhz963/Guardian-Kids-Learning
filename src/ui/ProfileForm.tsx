import { useRef, useState, type ChangeEvent } from 'react'
import Art from '../art'
import { BOY_AVATARS, GIRL_AVATARS } from '../art/kids'
import { sfx } from '../audio'
import Avatar, { CameraBox, fileToPhoto } from './Avatar'
import { bandForAge, BANDS, KID_COLORS, useStore, type Profile } from '../store'

export const ANIMAL_AVATARS = ['cat', 'rabbit', 'lion', 'elephant', 'owl', 'turtle', 'bear', 'giraffe', 'parrot', 'fox', 'dog', 'monkey']
const AGES = [2, 3, 4, 5, 6, 7, 8, 9]
type Set = 'boys' | 'girls' | 'animals'

const label = { display: 'grid', gap: 6, fontWeight: 800, fontSize: 18 } as const

/** Small profile for one child: name, boy or girl, age, favourite colour and avatar. Used to add and to edit. */
export default function ProfileForm({ initial, onDone, onCancel }: { initial?: Profile; onDone: () => void; onCancel?: () => void }) {
  const { addProfile, updateProfile, state } = useStore()
  const n = state.profiles.length
  const [name, setName] = useState(initial?.name ?? '')
  const [gender, setGender] = useState<'boy' | 'girl' | undefined>(initial?.gender)
  const [age, setAge] = useState<number | undefined>(initial?.age)
  const [band, setBand] = useState(initial?.band ?? 'explorer')
  const [color, setColor] = useState(initial?.color ?? KID_COLORS[n % KID_COLORS.length])
  const [avatar, setAvatar] = useState(initial?.avatar ?? BOY_AVATARS[n % BOY_AVATARS.length])
  const [photo, setPhoto] = useState<string | undefined>(initial?.photo)
  const [camera, setCamera] = useState(false)
  const [photoErr, setPhotoErr] = useState('')
  const chooseRef = useRef<HTMLInputElement>(null)
  const shootRef = useRef<HTMLInputElement>(null)
  const [set, setSet] = useState<Set>(
    initial ? (initial.avatar.startsWith('kid_girl') ? 'girls' : initial.avatar.startsWith('kid_boy') ? 'boys' : 'animals') : 'boys')
  const list = set === 'boys' ? BOY_AVATARS : set === 'girls' ? GIRL_AVATARS : ANIMAL_AVATARS

  const pickGender = (g: 'boy' | 'girl') => {
    sfx('tap'); setGender(g)
    const s: Set = g === 'boy' ? 'boys' : 'girls'
    setSet(s)
    if (!avatar.startsWith(g === 'boy' ? 'kid_boy' : 'kid_girl') && avatar.startsWith('kid_')) {
      setAvatar((g === 'boy' ? BOY_AVATARS : GIRL_AVATARS)[0])
    }
  }
  const onFile = (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    e.target.value = ''
    if (!f) return
    setPhotoErr('')
    fileToPhoto(f).then(ph => { sfx('pop'); setPhoto(ph) }).catch(() => setPhotoErr('That picture could not be opened. Please try another one.'))
  }
  const takePhoto = () => {
    sfx('tap')
    const phone = window.matchMedia('(pointer: coarse)').matches
    if (!phone && typeof navigator.mediaDevices?.getUserMedia === 'function') setCamera(true)
    else shootRef.current?.click()
  }
  const pickAge = (a: number) => { sfx('tap'); setAge(a); setBand(bandForAge(a)) }
  const save = () => {
    const p = { name: name.trim(), gender, age, band, color, avatar, photo }
    if (initial) updateProfile(initial.id, p)
    else addProfile(p)
    sfx('celebrate')
    onDone()
  }

  return (
    <div className="card pop-in" style={{ width: '100%', maxWidth: 680, display: 'grid', gap: 16, textAlign: 'start' }}>
      <div className="row" style={{ flexWrap: 'nowrap', gap: 14 }}>
        <div style={{ background: color, borderRadius: 28, border: '4px solid #2B3550', padding: 6, flexShrink: 0 }}>
          <Avatar p={{ avatar, photo }} size={96} />
        </div>
        <div>
          <div className="h2" style={{ margin: 0 }}>{initial ? 'Edit profile' : 'Add a child'}</div>
          <div style={{ fontSize: 22, fontWeight: 800, opacity: name ? 1 : .4 }}>{name || 'Your name'}{age ? `, ${age} years` : ''}</div>
        </div>
      </div>

      <label style={label}>
        Child's name
        <input value={name} onChange={e => setName(e.target.value.slice(0, 16))} placeholder="For example Sara"
          style={{ font: 'inherit', fontSize: 24, padding: '10px 16px', borderRadius: 18, border: '3px solid #2B3550' }} />
      </label>

      <div style={label}>
        Boy or girl
        <div className="row">
          <button className={`pill ${gender === 'boy' ? 'on' : ''}`} onClick={() => pickGender('boy')}><Art id={BOY_AVATARS[0]} size={34} /> Boy</button>
          <button className={`pill ${gender === 'girl' ? 'on' : ''}`} onClick={() => pickGender('girl')}><Art id={GIRL_AVATARS[0]} size={34} /> Girl</button>
        </div>
      </div>

      <div style={label}>
        Age (years)
        <div className="row" style={{ gap: 6 }}>
          {AGES.map(a => (
            <button key={a} className={`pill ${age === a ? 'on' : ''}`} style={{ minWidth: 52, justifyContent: 'center' }} onClick={() => pickAge(a)}>{a} years</button>
          ))}
        </div>
        <span style={{ fontSize: 15, fontWeight: 600, opacity: .7 }}>
          Activities are set for {BANDS.find(b => b.id === band)?.en} ({BANDS.find(b => b.id === band)?.ages}). Parents can change this later.
        </span>
      </div>

      <div style={label}>
        Favourite colour
        <div className="row" style={{ gap: 8 }}>
          {KID_COLORS.map(c => (
            <button key={c} aria-label="Pick colour" onClick={() => { sfx('pop'); setColor(c) }}
              style={{ width: 44, height: 44, borderRadius: '50%', background: c, border: `4px solid ${color === c ? '#1B2A4A' : '#fff'}`, boxShadow: '0 3px 0 rgba(0,0,0,.15)' }} />
          ))}
        </div>
      </div>

      <div style={label}>
        My photo
        <div className="row" style={{ gap: 8 }}>
          <button className="pill" onClick={() => { sfx('tap'); chooseRef.current?.click() }}>Choose a photo</button>
          <button className="pill" onClick={takePhoto}>Take a photo</button>
          {photo && <button className="pill" onClick={() => { sfx('tap'); setPhoto(undefined) }}>Remove photo</button>}
        </div>
        <input ref={chooseRef} type="file" accept="image/*" hidden onChange={onFile} />
        <input ref={shootRef} type="file" accept="image/*" capture="user" hidden onChange={onFile} />
        {photoErr && <span style={{ fontSize: 15, color: '#C0392B' }}>{photoErr}</span>}
        <span style={{ fontSize: 15, fontWeight: 600, opacity: .7 }}>The photo stays on this device only. It is never uploaded anywhere.</span>
      </div>

      <div style={label}>
        {photo ? 'Or pick an avatar instead' : 'Pick an avatar'}
        <div className="row" style={{ gap: 6 }}>
          {([['boys', 'Boys'], ['girls', 'Girls'], ['animals', 'Animal friends']] as const).map(([id, l]) => (
            <button key={id} className={`pill ${set === id ? 'on' : ''}`} onClick={() => { sfx('tap'); setSet(id) }}>{l}</button>
          ))}
        </div>
        <div className="avatar-grid">
          {list.map(a => (
            <button key={a} onClick={() => { sfx('pop'); setAvatar(a); setPhoto(undefined) }} aria-label={a} aria-pressed={!photo && avatar === a}
              style={{ borderRadius: 20, padding: 4, border: `4px solid ${!photo && avatar === a ? '#1B2A4A' : 'transparent'}`, background: !photo && avatar === a ? color : '#F4F4F8' }}>
              <Art id={a} size={64} />
            </button>
          ))}
        </div>
      </div>

      <div className="row" style={{ justifyContent: 'flex-end' }}>
        {onCancel && <button className="btn white" onClick={onCancel}>Cancel</button>}
        <button className="btn" disabled={!name.trim()} style={{ opacity: name.trim() ? 1 : .5 }} onClick={save}>
          {initial ? 'Save' : 'Start learning'}
        </button>
      </div>
      {camera && <CameraBox onClose={() => setCamera(false)} onShot={ph => { sfx('pop'); setPhoto(ph); setCamera(false) }} />}
      <style>{`.avatar-grid { display: grid; gap: 8px; grid-template-columns: repeat(auto-fill, minmax(78px, 1fr)); }`}</style>
    </div>
  )
}
