import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { sayBi, sfx } from '../audio'
import LIFE from '../data/lifeskills.json'
import CrossRoad from '../life/CrossRoad'
import DriveSim, { type Mode } from '../life/drive/DriveSim'
import type { Kind } from '../life/drive/model'
import { LACE_TRACKS, ShoeScene, TIE_TRACKS, TieScene } from '../life/ropes'
import StepPractice from '../life/StepPractice'
import Swim from '../life/Swim'
import { useStore } from '../store'
import { BiLabel, Page, Tile } from '../ui/kit'

/* Life Skills, set out the same way for every activity:
 *   1 Watch      a real video showing how it is done (needs the internet)
 *   2 Learn      a guided practice, one step at a time, with Noor's voice
 *   3 Drive      (vehicles) drive to school on a real road with lights, a zebra crossing and a speed breaker
 *   4 Race       (vehicles) race three others once the basics are learned */
type Act = (typeof LIFE.activities)[number]
type Tab = 'watch' | 'learn' | 'drive' | 'race'
const VEHICLE: Record<string, Kind | 'bike'> = { cycle: 'cycle', motorbike: 'bike', car_manual: 'manual', car_auto: 'auto' }

export default function LifeSkills() {
  const { id } = useParams()
  const nav = useNavigate()
  const { settings, profile } = useStore()
  const act = LIFE.activities.find(a => a.id === id)
  if (!act) {
    return (
      <Page title={LIFE.title.en} titleUr={LIFE.title.ur} bg="home" back="/home">
        {LIFE.groups.map(g => (
          <section key={g.id} className="life-group">
            <h2><BiLabel en={g.en} ur={g.ur} size={22} /></h2>
            <div className="grid big">
              {g.items.map(gid => LIFE.activities.find(a => a.id === gid)!).map(a => (
                <Tile key={a.id} art={a.art} en={a.en} ur={a.ur} color={a.color} artSize={104}
                  onClick={() => { sayBi(a, settings.lang); nav(`/life-skills/${a.id}`) }}>
                  {(profile?.progress[`life:${a.id}`] ?? 0) > 0 && <span className="life-done" aria-label="Done">&#10003;</span>}
                </Tile>
              ))}
            </div>
          </section>
        ))}
        <div className="card" style={{ padding: '8px 14px', background: '#FFF4D6', maxWidth: 680, margin: '0 auto', textAlign: 'center' }}>
          <BiLabel en={LIFE.safety_note.en} ur={LIFE.safety_note.ur} size={16} />
        </div>
      </Page>
    )
  }
  return <Activity key={act.id} act={act} />
}

function Activity({ act }: { act: Act }) {
  const nav = useNavigate()
  const { settings } = useStore()
  const veh = VEHICLE[act.id]
  const tabs: Tab[] = [...('video' in act && act.video ? ['watch' as Tab] : []), 'learn', ...(veh ? ['drive', 'race'] as Tab[] : [])]
  const [tab, setTab] = useState<Tab>(tabs.includes('learn') ? 'learn' : tabs[0])
  const [bike, setBike] = useState<'bike70' | 'bike125'>('bike70')
  const [round, setRound] = useState(0)
  const back = () => { sfx('tap'); nav('/life-skills') }
  const kind: Kind | null = veh ? (veh === 'bike' ? bike : veh) : null
  const label = (t: Tab) => t === 'learn' && !veh ? LIFE.tabs.practise : LIFE.tabs[t]

  return (
    <Page title={act.en} titleUr={act.ur} bg="home" back="/life-skills">
      <div className="life-tabs">
        {tabs.map((t, k) => (
          <button key={t} className={`pill ${tab === t ? 'on' : ''}`} onClick={() => { sfx('tap'); setTab(t); setRound(r => r + 1); sayBi(label(t), settings.lang) }}>
            <b>{k + 1}</b><BiLabel en={label(t).en} ur={label(t).ur} size={16} />
          </button>
        ))}
      </div>
      {veh === 'bike' && tab !== 'watch' && (
        <div className="life-tabs">
          {(['bike70', 'bike125'] as const).map(b => (
            <button key={b} className={`pill ${bike === b ? 'on' : ''}`} onClick={() => { sfx('tap'); setBike(b); setRound(r => r + 1) }}>
              <BiLabel en={LIFE.drive.vehicles[b].en} ur={LIFE.drive.vehicles[b].ur} size={15} />
            </button>
          ))}
        </div>
      )}

      {tab === 'watch' && 'video' in act && act.video && <Video v={act.video} />}

      {tab === 'learn' && act.id === 'shoelace' && <StepPractice key={round} activity="shoelace" steps={LIFE.shoelace.steps} done={LIFE.shoelace.done} tracks={LACE_TRACKS} scene={ShoeScene} onFinish={back} />}
      {tab === 'learn' && act.id === 'tie' && <StepPractice key={round} activity="tie" steps={LIFE.tie.steps} done={LIFE.tie.done} tracks={TIE_TRACKS} scene={TieScene} onFinish={back} />}
      {tab === 'learn' && act.id === 'cross' && <CrossRoad key={round} onFinish={back} />}
      {tab === 'learn' && act.id === 'swim' && <Swim key={round} onFinish={back} />}
      {kind && tab !== 'watch' && (
        <DriveSim key={`${kind}-${tab}-${round}`} kind={kind} mode={tab as Mode} activity={act.id}
          onNext={m => { setTab(m); setRound(r => r + 1) }} />
      )}
    </Page>
  )
}

/** A reference video from YouTube (privacy-enhanced mode, no related videos from other channels). */
function Video({ v }: { v: { yt: string; en: string; ur: string; note?: { en: string; ur: string } } }) {
  const online = typeof navigator === 'undefined' || navigator.onLine
  return (
    <div className="life-video">
      <div className="card" style={{ padding: '8px 14px', textAlign: 'center' }}><BiLabel en={v.en} ur={v.ur} size={19} /></div>
      {online ? (
        <div className="frame">
          <iframe src={`https://www.youtube-nocookie.com/embed/${v.yt}?rel=0&modestbranding=1&playsinline=1`} title={v.en}
            allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" loading="lazy" />
        </div>
      ) : (
        <div className="card" style={{ padding: 18, textAlign: 'center' }}><BiLabel en={LIFE.video_offline.en} ur={LIFE.video_offline.ur} size={18} /></div>
      )}
      {v.note && <div className="card" style={{ padding: '8px 14px', background: '#FFF4D6', textAlign: 'center' }}><BiLabel en={v.note.en} ur={v.note.ur} size={15} /></div>}
    </div>
  )
}
