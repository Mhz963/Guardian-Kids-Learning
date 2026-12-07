import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Avatar from '../ui/Avatar'
import Credits from '../ui/Credits'
import { sfx } from '../audio'
import { BANDS, today, useStore, type LangMode, type Profile } from '../store'
import { Icon } from '../ui/icons'
import ParentGate from '../ui/ParentGate'
import Scene from '../ui/Scene'

const AREAS: [string, string][] = [
  ['abc', 'English letters'], ['qaida', 'Urdu letters'], ['trace', 'Tracing'], ['song', 'Songs'], ['story', 'Stories'],
  ['game', 'Games'], ['world', 'My World'], ['habit', 'Good habits'], ['life', 'Life skills'], ['dua', 'Duas'], ['colouring', 'Colouring'],
]

export default function Parents() {
  const [ok, setOk] = useState(false)
  const nav = useNavigate()
  if (!ok) return <><Scene bg="sky" /><ParentGate onPass={() => setOk(true)} onCancel={() => nav(-1)} /></>
  return <Dashboard />
}

function Dashboard() {
  const nav = useNavigate()
  const { state, settings, setSettings, updateProfile, removeProfile, resetAll } = useStore()
  const [confirmReset, setConfirmReset] = useState(false)
  const set = (p: Parameters<typeof setSettings>[0]) => { sfx('tap', 0.4); setSettings(p) }

  return (
    <div className="page parents" style={{ paddingTop: 24 }}>
      <Scene bg="sky" />
      <main className="page-inner" style={{ display: 'grid', gap: 18, maxWidth: 900 }}>
        <div className="row">
          <button className="round-btn" onClick={() => nav(-1)} aria-label="Back"><Icon.back /></button>
          <h1 className="h1" style={{ fontSize: 34 }}>Parents</h1>
          <span className="spacer" />
          <button className="btn white" onClick={() => nav('/')}>Done</button>
        </div>

        <section className="card">
          <h2 className="h2">Your children</h2>
          {state.profiles.length === 0 && <p>No profiles yet. Add one from the welcome screen.</p>}
          <div style={{ display: 'grid', gap: 14, marginTop: 10 }}>
            {state.profiles.map(p => <ChildCard key={p.id} p={p} onChange={x => updateProfile(p.id, x)} onRemove={() => removeProfile(p.id)} />)}
          </div>
        </section>

        <section className="card" style={{ display: 'grid', gap: 14 }}>
          <h2 className="h2">Settings</h2>
          <Field label="Language">
            {([['both', 'English and Urdu'], ['en', 'English only'], ['ur', 'Urdu only']] as [LangMode, string][]).map(([v, l]) =>
              <button key={v} className={`pill ${settings.lang === v ? 'on' : ''}`} onClick={() => set({ lang: v })}>{l}</button>)}
          </Field>
          <Field label="Daily screen time">
            {[0, 15, 30, 45, 60, 90].map(m =>
              <button key={m} className={`pill ${settings.limitMin === m ? 'on' : ''}`} onClick={() => set({ limitMin: m })}>{m ? `${m} min` : 'No limit'}</button>)}
          </Field>
          <Field label="Daily goal (stars a day)">
            {[3, 5, 10, 15, 20].map(g =>
              <button key={g} className={`pill ${settings.dailyGoal === g ? 'on' : ''}`} onClick={() => set({ dailyGoal: g })}>{g} stars</button>)}
          </Field>
          <Field label="Money lessons use">
            {([['pkr', 'Pakistani rupee'], ['gbp', 'British pound']] as const).map(([v, l]) =>
              <button key={v} className={`pill ${settings.currency === v ? 'on' : ''}`} onClick={() => set({ currency: v })}>{l}</button>)}
          </Field>
          <Field label="Islamic content (duas, kalimas, Islamic months)">
            <Toggle on={settings.islamic} onClick={() => set({ islamic: !settings.islamic })} />
          </Field>
          <Field label="Background music"><Toggle on={settings.music} onClick={() => set({ music: !settings.music })} /></Field>
          {settings.music && <Field label="Music loudness">
            {([[0.1, 'Quiet'], [0.22, 'Medium'], [0.4, 'Loud']] as const).map(([v, l]) =>
              <button key={l} className={`pill ${Math.abs((settings.musicVol ?? 0.22) - v) < 0.01 ? 'on' : ''}`} onClick={() => set({ musicVol: v })}>{l}</button>)}
          </Field>}
          <Field label="Calm mode (fewer moving animations)"><Toggle on={!!settings.calm} onClick={() => set({ calm: !settings.calm })} /></Field>
          <Field label="Sound effects"><Toggle on={settings.sound} onClick={() => set({ sound: !settings.sound })} /></Field>
          <Field label="Noor's voice"><Toggle on={settings.voice} onClick={() => set({ voice: !settings.voice })} /></Field>
          <Field label="Voice speed">
            {[[0.85, 'Slow'], [1, 'Normal'], [1.15, 'Fast']].map(([v, l]) =>
              <button key={l} className={`pill ${settings.speechRate === v ? 'on' : ''}`} onClick={() => set({ speechRate: v as number })}>{l}</button>)}
          </Field>
        </section>

        <section className="card" style={{ display: 'grid', gap: 8 }}>
          <h2 className="h2">About and privacy</h2>
          <p style={{ margin: 0, fontSize: 18 }}>
            Guardian Kids Learning is free, has no ads and no accounts, and works without internet. Profiles and progress are saved only on this device.
            Nothing is collected or sent anywhere.
          </p>
          <p style={{ margin: 0, fontSize: 18 }}>Made by Guardian Angel, the team behind cssguardianangel.com.</p>
          <p style={{ margin: 0, fontSize: 16, opacity: .75 }}>
            Rhymes and poems play the original videos from their YouTube channels, which are named under each video, and need the internet. Animal sounds come from Wikimedia Commons under free licences. Money pictures are shown only for learning; their sources are listed in Credits. Recitation is by Sheikh Mahmoud Khalil Al-Husary from EveryAyah.com. All other music, art and songs are Guardian Kids originals.
          </p>
          <div className="row"><button className="btn white" onClick={() => nav('/privacy')}>Privacy policy</button></div>
          <Credits />
          <div className="row">
            {!confirmReset
              ? <button className="btn white" onClick={() => setConfirmReset(true)}>Reset all data</button>
              : <><span style={{ fontWeight: 800 }}>Delete all profiles and progress on this device?</span>
                <button className="btn coral" onClick={() => { resetAll(); nav('/') }}>Yes, delete</button>
                <button className="btn white" onClick={() => setConfirmReset(false)}>Cancel</button></>}
          </div>
        </section>
      </main>
    </div>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={{ display: 'grid', gap: 6 }}>
      <div style={{ fontWeight: 800, fontSize: 18 }}>{label}</div>
      <div className="row" style={{ gap: 8 }}>{children}</div>
    </div>
  )
}

function Toggle({ on, onClick }: { on: boolean; onClick: () => void }) {
  return (
    <button onClick={onClick} aria-pressed={on} style={{ width: 76, height: 42, borderRadius: 99, border: '3px solid #2B3550', background: on ? '#8FDCC2' : '#E4E7EE', position: 'relative' }}>
      <span style={{ position: 'absolute', top: 3, left: on ? 37 : 3, width: 30, height: 30, borderRadius: '50%', background: '#fff', border: '3px solid #2B3550', transition: 'left .2s' }} />
    </button>
  )
}

function ChildCard({ p, onChange, onRemove }: { p: Profile; onChange: (x: Partial<Profile>) => void; onRemove: () => void }) {
  const [confirm, setConfirm] = useState(false)
  const days = Array.from({ length: 7 }, (_, k) => {
    const d = new Date(Date.now() - (6 - k) * 86400000).toISOString().slice(0, 10)
    return { d, m: p.minutes[d] ?? 0 }
  })
  const maxM = Math.max(10, ...days.map(x => x.m))
  const count = (prefix: string) => Object.entries(p.progress).filter(([k]) => k === prefix || k.startsWith(prefix + ':')).reduce((a, [, v]) => a + v, 0)
  return (
    <div style={{ border: '3px solid #2B3550', borderRadius: 22, padding: 16, background: p.color + '55', display: 'grid', gap: 10 }}>
      <div className="row">
        <Avatar p={p} size={60} />
        <div style={{ fontSize: 24, fontWeight: 800 }}>{p.name}</div>
        <span className="pill" style={{ fontSize: 16, padding: '4px 12px' }}><span style={{ width: 22 }}><Icon.star /></span>{p.stars}</span>
        <span className="pill" style={{ fontSize: 16, padding: '4px 12px' }}>{p.stickers.length} stickers</span>
        <span className="pill" style={{ fontSize: 16, padding: '4px 12px' }}>{p.minutes[today()] ?? 0} min today</span>
      </div>
      <div className="row" style={{ gap: 6 }}>
        {BANDS.map(b => <button key={b.id} className={`pill ${p.band === b.id ? 'on' : ''}`} style={{ fontSize: 16, padding: '6px 14px' }} onClick={() => onChange({ band: b.id })}>{b.en} ({b.ages})</button>)}
      </div>
      <div>
        <div style={{ fontWeight: 800, marginBottom: 4 }}>Minutes in the last 7 days</div>
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8, height: 90 }}>
          {days.map(x => (
            <div key={x.d} style={{ flex: 1, display: 'grid', justifyItems: 'center', gap: 2 }}>
              <span style={{ fontSize: 12, fontWeight: 700 }}>{x.m}</span>
              <div style={{ width: '100%', maxWidth: 40, height: `${(x.m / maxM) * 60}px`, minHeight: 3, background: '#3FA3DD', borderRadius: 6 }} />
              <span style={{ fontSize: 11, opacity: .7 }}>{new Date(x.d).toLocaleDateString(undefined, { weekday: 'short' })}</span>
            </div>
          ))}
        </div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: 6 }}>
        {AREAS.map(([k, l]) => <div key={k} style={{ background: '#fff', borderRadius: 12, padding: '6px 10px', border: '2px solid #2B355033' }}><b>{count(k)}</b> {l}</div>)}
      </div>
      <div className="row">
        {!confirm ? <button className="btn white" style={{ minHeight: 46, fontSize: 18 }} onClick={() => setConfirm(true)}>Remove profile</button>
          : <><span>Remove {p.name} and all progress?</span><button className="btn coral" style={{ minHeight: 46, fontSize: 18 }} onClick={onRemove}>Remove</button><button className="btn white" style={{ minHeight: 46, fontSize: 18 }} onClick={() => setConfirm(false)}>Cancel</button></>}
      </div>
    </div>
  )
}
