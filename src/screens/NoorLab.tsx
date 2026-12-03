import Noor, { type NoorMood } from '../noor/Noor'

const MOODS: NoorMood[] = ['idle', 'wave', 'talk', 'cheer', 'think', 'fly', 'sleep']

/** Dev preview of every Noor mood. */
export default function NoorLab() {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, padding: 20, background: '#BFE6FA', minHeight: '100vh' }}>
      {MOODS.map(m => (
        <div key={m} style={{ textAlign: 'center', fontWeight: 800 }}>
          <Noor mood={m} size={240} />
          {m}
        </div>
      ))}
    </div>
  )
}
