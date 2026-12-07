import { useRef, type MutableRefObject, type ReactNode } from 'react'
import LIFE from '../../data/lifeskills.json'
import { BiLabel } from '../../ui/kit'
import type { Kind, Sim, Spec } from './model'

/* Dashboard and controls for the driving simulator. Hold buttons work with touch, mouse and keyboard;
 * a glowing ring shows the control the lesson is asking for. */
export type Ctl = 'helmet' | 'belt' | 'mirrors' | 'key' | 'kick' | 'handbrake' | 'ind' | 'horn' | 'foot' | 'steer' | 'pedal_l' | 'pedal_r'
  | 'brake' | 'accel' | 'clutch' | 'gear' | 'gdown' | 'gup' | 'heel' | 'gN' | 'g1' | 'g2' | 'g3' | 'g4' | 'g5' | 'gR' | 'gP' | 'gD'
const C = LIFE.drive.ctl

type Input = { steerL: boolean; steerR: boolean; throttle: boolean; brake: boolean; clutchHeld: boolean }

function Hold({ on, set, hl, className = '', children }: { on: boolean; set: (v: boolean) => void; hl?: boolean; className?: string; children: ReactNode }) {
  return (
    <button className={`dbtn ${className} ${on ? 'down' : ''} ${hl ? 'hl' : ''}`}
      onPointerDown={e => { set(true); try { (e.target as Element).setPointerCapture?.(e.pointerId) } catch { /* fine without */ } }}
      onPointerUp={() => set(false)} onPointerCancel={() => set(false)} onLostPointerCapture={() => set(false)}
      onContextMenu={e => e.preventDefault()}>
      {children}
    </button>
  )
}
function Tap({ onClick, on, hl, className = '', children }: { onClick: () => void; on?: boolean; hl?: boolean; className?: string; children: ReactNode }) {
  return <button className={`dbtn ${className} ${on ? 'on' : ''} ${hl ? 'hl' : ''}`} onClick={onClick} onContextMenu={e => e.preventDefault()}>{children}</button>
}
const T = ({ b, size = 15 }: { b: { en: string; ur: string }; size?: number }) => <BiLabel en={b.en} ur={b.ur} size={size} />

export function Controls({ kind, s, hl, act, input, clutch, setClutch, dragging }: {
  kind: Kind; s: Sim; hl: Ctl[]; act: (c: string) => void; input: Input; clutch: number; setClutch: (v: number) => void; dragging: MutableRefObject<boolean>
}) {
  const h = (c: Ctl) => hl.includes(c)
  const car = kind === 'manual' || kind === 'auto'
  const bike = kind === 'bike70' || kind === 'bike125'
  const set = (k: keyof Input) => (v: boolean) => { input[k] = v }
  return (
    <div className="drive-controls" dir="ltr">
      {/* getting ready */}
      <div className="dgroup ready">
        {car ? <Tap on={s.belt} hl={h('belt')} onClick={() => act('belt')}><T b={C.belt} /></Tap>
          : <Tap on={s.helmet} hl={h('helmet')} onClick={() => act('helmet')}><T b={C.helmet} /></Tap>}
        {car && <Tap on={s.mirrors} hl={h('mirrors')} onClick={() => act('mirrors')}><T b={C.mirrors} /></Tap>}
        {kind !== 'cycle' && <Tap on={car ? s.engine : s.key} hl={h('key')} onClick={() => act('key')}><T b={C.key} />{car && <small>{s.engine ? 'ON' : 'OFF'}</small>}{bike && <small>{s.key ? 'ON' : 'OFF'}</small>}</Tap>}
        {bike && <Tap on={s.engine} hl={h('kick')} onClick={() => act('kick')}><T b={C.kick} /></Tap>}
        {car && <Tap on={s.handbrake} hl={h('handbrake')} onClick={() => act('handbrake')}><T b={C.handbrake} /></Tap>}
        {kind !== 'cycle' && (
          <span className={`dpair ${h('ind') ? 'hl' : ''}`}>
            <Tap on={s.indicator === -1} onClick={() => act('ind_l')}>&#9664;</Tap>
            <small><T b={C.indicator} size={13} /></small>
            <Tap on={s.indicator === 1} onClick={() => act('ind_r')}>&#9654;</Tap>
          </span>
        )}
        <Tap hl={h('horn')} onClick={() => act('horn')}><T b={kind === 'cycle' ? C.bell : C.horn} /></Tap>
        {kind === 'cycle' && <Tap on={s.footDown} hl={h('foot')} onClick={() => act('foot')}><T b={C.foot} /></Tap>}
      </div>

      <div className="dgroup drive-row">
        {/* steering */}
        <div className={`dsteer ${h('steer') ? 'hl' : ''}`}>
          <Hold on={input.steerL} set={set('steerL')} className="steer">&#8630;</Hold>
          <Wheel turn={s.steer} />
          <Hold on={input.steerR} set={set('steerR')} className="steer">&#8631;</Hold>
        </div>

        {/* gears */}
        {kind === 'manual' && (
          <div className="hgate">
            {(['1', '3', '5', '2', '4', 'R'] as const).map((g, i) => (
              <Tap key={g} on={s.gear === (g === 'R' ? -1 : Number(g))} hl={h(`g${g}` as Ctl)} className={`g g${i}`} onClick={() => act(`g${g}`)}>{g}</Tap>
            ))}
            <Tap on={s.gear === 0} hl={h('gN')} className="g gn" onClick={() => act('gN')}>N</Tap>
          </div>
        )}
        {kind === 'auto' && (
          <div className="prnd">
            {(['P', 'R', 'N', 'D'] as const).map(g => <Tap key={g} on={s.auto === g} hl={h(`g${g}` as Ctl)} className="g" onClick={() => act(`g${g}`)}>{g}</Tap>)}
          </div>
        )}
        {bike && (
          <div className="bgear">
            {kind === 'bike70' ? (
              <>
                <Tap hl={h('gdown')} onClick={() => act('gdown')}>&#9660; <T b={C.gear_down} size={13} /></Tap>
                <Tap hl={h('heel')} onClick={() => act('heel')}>&#9650; <T b={C.heel} size={13} /></Tap>
              </>
            ) : (
              <>
                <Tap hl={h('gup')} onClick={() => act('gup')}>&#9650; <T b={C.gear_up} size={13} /></Tap>
                <Tap hl={h('gN')} onClick={() => act('gN')}>N</Tap>
                <Tap hl={h('gdown')} onClick={() => act('gdown')}>&#9660; <T b={C.gear_down} size={13} /></Tap>
              </>
            )}
          </div>
        )}

        {/* pedals and levers */}
        <div className="dpedals">
          {kind === 'manual' && <ClutchPedal value={clutch} set={setClutch} hl={h('clutch')} dragging={dragging} />}
          {kind === 'bike125' && <Hold on={input.clutchHeld} set={set('clutchHeld')} hl={h('clutch')} className="lever"><T b={C.clutch} /></Hold>}
          {kind === 'cycle' ? (
            <>
              <Tap hl={h('pedal_l')} className="pedal" onClick={() => act('pedal_l')}><T b={C.pedal_l} /></Tap>
              <Tap hl={h('pedal_r')} className="pedal" onClick={() => act('pedal_r')}><T b={C.pedal_r} /></Tap>
            </>
          ) : null}
          <Hold on={input.brake} set={set('brake')} hl={h('brake')} className="brake"><T b={C.brake} size={17} /></Hold>
          {kind !== 'cycle' && <Hold on={input.throttle} set={set('throttle')} hl={h('accel')} className="accel"><T b={car ? C.accel : C.throttle} size={17} /></Hold>}
        </div>
      </div>
    </div>
  )
}

function Wheel({ turn }: { turn: number }) {
  return (
    <svg viewBox="0 0 60 60" width="56" height="56" aria-hidden="true">
      <g transform={`rotate(${turn * 90} 30 30)`}>
        <circle cx="30" cy="30" r="25" fill="none" stroke="#2B3550" strokeWidth="6" />
        <path d="M5 30 H55 M30 30 V55" stroke="#2B3550" strokeWidth="5" />
        <circle cx="30" cy="30" r="6" fill="#FFD966" stroke="#2B3550" strokeWidth="3" />
      </g>
    </svg>
  )
}

/** The clutch pedal: drag the pedal down to press it. The green band is the bite point. */
function ClutchPedal({ value, set, hl, dragging }: { value: number; set: (v: number) => void; hl: boolean; dragging: MutableRefObject<boolean> }) {
  const track = useRef<HTMLDivElement>(null)
  const move = (e: React.PointerEvent) => {
    const r = track.current?.getBoundingClientRect(); if (!r) return
    set(Math.max(0, Math.min(1, (e.clientY - r.top - 18) / (r.height - 36))))
  }
  return (
    <div className={`clutch ${hl ? 'hl' : ''}`}>
      <div ref={track} className="clutch-track"
        onPointerDown={e => { dragging.current = true; try { (e.target as Element).setPointerCapture?.(e.pointerId) } catch { /* fine */ } move(e) }}
        onPointerMove={e => { if (dragging.current) move(e) }}
        onPointerUp={() => { dragging.current = false }} onPointerCancel={() => { dragging.current = false }}>
        <div className="clutch-bite" />
        <div className="clutch-knob" style={{ top: `calc((100% - 36px) * ${value.toFixed(3)})` }} />
      </div>
      <T b={C.clutch} size={14} />
      <small>{value > 0.85 ? 'down' : value < 0.08 ? 'up' : 'half'}</small>
    </div>
  )
}

export function Dashboard({ s, kind, spec }: { s: Sim; kind: Kind; spec: Spec }) {
  const gear = kind === 'auto' ? s.auto + (s.auto === 'D' ? s.gear : '') : s.gear === 0 ? 'N' : s.gear === -1 ? 'R' : String(s.gear)
  const blink = Math.floor(s.t * 2.5) % 2 === 0
  return (
    <div className="dash" dir="ltr">
      <div className="dash-speed"><b>{Math.round(s.speed)}</b><small>km/h</small><BiLabel en={C.speed.en} ur={C.speed.ur} size={12} /></div>
      {kind !== 'cycle' ? (
        <>
          <div className="dash-rpm">
            <div className="dash-rpm-bar"><span style={{ width: `${Math.min(100, (s.rpm / spec.red) * 100)}%`, background: s.rpm > spec.red * 0.88 ? '#E8705F' : s.rpm > spec.red * 0.6 ? '#FFC23D' : '#3FA968' }} /></div>
            <small>rpm {Math.round(s.rpm / 100) * 100}</small>
          </div>
          <div className={`dash-gear ${gear === 'N' ? 'n' : ''}`}><b>{gear}</b><BiLabel en={C.gear.en} ur={C.gear.ur} size={12} /></div>
          <div className="dash-lights">
            <i className={s.indicator === -1 && blink ? 'on amber' : ''}>&#9664;</i>
            <i className={s.gear === 0 && kind !== 'auto' && (s.key || s.engine) ? 'on green' : ''}>N</i>
            <i className={(kind === 'manual' || kind === 'auto') && s.handbrake ? 'on red' : ''}>P</i>
            <i className={(kind === 'manual' || kind === 'auto' ? !s.belt : !s.helmet) ? 'on red' : ''}>{kind === 'manual' || kind === 'auto' ? 'belt' : 'helmet'}</i>
            <i className={s.key && !s.engine ? 'on red' : ''}>eng</i>
            <i className={s.indicator === 1 && blink ? 'on amber' : ''}>&#9654;</i>
          </div>
        </>
      ) : (
        <div className="dash-balance">
          <BiLabel en={C.balance.en} ur={C.balance.ur} size={12} />
          <div className="dash-balance-bar"><span style={{ left: `${50 + Math.max(-1, Math.min(1, s.lean)) * 48}%`, background: Math.abs(s.lean) > 0.6 ? '#E8705F' : Math.abs(s.lean) > 0.35 ? '#FFC23D' : '#3FA968' }} /></div>
        </div>
      )}
    </div>
  )
}
