import { useEffect, useState } from 'react'
import { sayBi, stopMusic } from '../audio'
import { PHRASES } from '../data'
import Noor from '../noor/Noor'
import { useStore } from '../store'
import ParentGate from '../ui/ParentGate'
import Scene from '../ui/Scene'

/** Shown when today's screen-time limit is reached. A parent can add more time. */
export default function RestScreen() {
  const { settings, extendTime, selectProfile } = useStore()
  const [gate, setGate] = useState(false)
  useEffect(() => {
    stopMusic()
    sayBi(PHRASES.noor.rest ?? { en: 'Time to rest your eyes. See you soon!', ur: 'اب آنکھوں کو آرام دیں۔ پھر ملیں گے!' }, settings.lang)
  }, [settings.lang])
  return (
    <div className="page center" style={{ minHeight: '100dvh', gap: 16 }}>
      <Scene bg="night" />
      <div style={{ position: 'relative', zIndex: 1 }} className="center">
        <Noor mood="sleep" size={220} />
        <div className="card center" style={{ gap: 6, maxWidth: 520 }}>
          <div className="h2">Time to rest</div>
          <div className="ur" style={{ fontSize: 24 }}>اب آرام کا وقت ہے</div>
          <p style={{ fontSize: 20, margin: 0 }}>Great learning today! Noor is sleeping now. Come back tomorrow for more.</p>
          <div className="row" style={{ marginTop: 10, justifyContent: 'center' }}>
            <button className="btn white" onClick={() => selectProfile(null)}>Switch child</button>
            <button className="btn" onClick={() => setGate(true)}>Grown ups</button>
          </div>
        </div>
      </div>
      {gate && <ParentGate onCancel={() => setGate(false)} onPass={() => { setGate(false); extendTime(15) }} />}
    </div>
  )
}
