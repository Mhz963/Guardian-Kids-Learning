import { sfx } from '../audio'
import { useStore, type Settings } from '../store'

/* Sound and comfort settings a child (or parent) can change from the profile card. */
export default function SettingsPanel() {
  const { settings, setSettings } = useStore()
  const set = (s: Partial<Settings>) => { setSettings(s); sfx('tap') }
  const row = (en: string, ur: string, children: React.ReactNode) => (
    <div style={{ display: 'grid', gap: 6, padding: '8px 0', borderTop: '2px dashed #E3E6EE' }}>
      <div style={{ fontWeight: 800, fontSize: 17, display: 'flex', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
        <span>{en}</span><span className="ur" style={{ fontSize: 16, fontWeight: 400 }}>{ur}</span>
      </div>
      <div className="row" style={{ gap: 6 }}>{children}</div>
    </div>
  )
  const onOff = (on: boolean, flip: () => void) => (
    <>
      <button className={`pill ${on ? 'on' : ''}`} onClick={() => !on && flip()}>On</button>
      <button className={`pill ${!on ? 'on' : ''}`} onClick={() => on && flip()}>Off</button>
    </>
  )
  const vol = settings.musicVol ?? 0.22
  return (
    <div style={{ width: '100%', textAlign: 'start' }}>
      {row('Background music', 'پس منظر کی دھن', onOff(settings.music, () => set({ music: !settings.music })))}
      {settings.music && row('Music loudness', 'دھن کی آواز', ([[0.1, 'Quiet'], [0.22, 'Medium'], [0.4, 'Loud']] as const).map(([v, l]) =>
        <button key={l} className={`pill ${Math.abs(vol - v) < 0.01 ? 'on' : ''}`} onClick={() => set({ musicVol: v })}>{l}</button>))}
      {row('Sound effects', 'آوازیں', onOff(settings.sound, () => set({ sound: !settings.sound })))}
      {row("Noor's voice", 'نور کی آواز', onOff(settings.voice, () => set({ voice: !settings.voice })))}
      {settings.voice && row('Voice speed', 'بولنے کی رفتار', ([[0.85, 'Slow'], [1, 'Normal'], [1.15, 'Fast']] as const).map(([v, l]) =>
        <button key={l} className={`pill ${settings.speechRate === v ? 'on' : ''}`} onClick={() => set({ speechRate: v })}>{l}</button>))}
      {row('Language', 'زبان', ([['en', 'English'], ['ur', 'اردو'], ['both', 'Both']] as const).map(([v, l]) =>
        <button key={v} className={`pill ${settings.lang === v ? 'on' : ''}`} onClick={() => set({ lang: v })}>{l}</button>))}
      {row('Calm mode (less moving pictures)', 'پرسکون انداز', onOff(!!settings.calm, () => set({ calm: !settings.calm })))}
    </div>
  )
}
