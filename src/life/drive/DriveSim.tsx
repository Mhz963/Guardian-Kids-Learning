import { useEffect, useRef, useState } from 'react'
import { sayBi, sfx } from '../../audio'
import LIFE from '../../data/lifeskills.json'
import { useStore } from '../../store'
import { BiLabel, useReward } from '../../ui/kit'
import { HALF, type Other, type Scene } from './Road'
import Road from './Road'
import { freshSim, pedal, roadCurve, shift, SPECS, startEngine, step, type AutoGear, type Kind, type Sim } from './model'
import { Controls, Dashboard, type Ctl } from './Controls'

/* The driving simulator: a guided lesson, a drive to school with traffic lights, a zebra crossing and a
 * speed breaker, and a race. The same controls as the real thing, and Noor's voice guides every step. */
type Bi = { en: string; ur: string }
export type Mode = 'learn' | 'drive' | 'race'
const D = LIFE.drive
const M = D.msg as Record<string, Bi>
type LessonKey = keyof typeof D.lessons

/** Which control each lesson step points at, so it can glow. */
const HL: Record<string, Partial<Record<Kind, Ctl[]>> & { all?: Ctl[] }> = {
  helmet: { all: ['helmet'] }, belt: { all: ['belt'] }, mirrors: { all: ['mirrors'] }, key: { all: ['key'] }, kick: { all: ['kick'] },
  brake_check: { all: ['brake'] }, push_off: { all: ['pedal_l', 'pedal_r'] }, balance: { all: ['steer'] }, keep_left: { all: ['steer'] },
  bell: { all: ['horn'] }, foot: { all: ['foot'] }, neutral: { all: ['gear'] },
  gear1: { bike70: ['gdown'], bike125: ['clutch', 'gdown'] }, go: { bike70: ['accel'], bike125: ['accel', 'clutch'] },
  gear2: { bike70: ['accel', 'gdown'], bike125: ['clutch', 'gup'] }, gear3: { bike70: ['accel', 'gdown'], bike125: ['accel', 'clutch', 'gup'] },
  indicator: { all: ['ind'] }, indicate: { all: ['ind'] }, slow: { all: ['brake'] }, down: { bike70: ['heel'], bike125: ['clutch', 'gdown'] },
  stop_n: { bike70: ['heel'], bike125: ['gN'] }, off: { all: ['key'] }, stop: { manual: ['clutch', 'brake'], all: ['brake'] },
  clutch_in: { all: ['clutch'] }, start: { all: ['key'] }, first: { all: ['g1'] }, handbrake: { all: ['handbrake'] },
  bite: { all: ['accel', 'clutch'] }, clutch_up: { all: ['clutch'] }, second: { all: ['clutch', 'g2'] }, third: { all: ['clutch', 'g3'] },
  park: { manual: ['gN', 'handbrake'], auto: ['gP', 'handbrake'] }, brake_hold: { all: ['brake'] }, drive: { all: ['gD'] },
  creep: { all: ['brake'] }, accel: { all: ['accel'] },
}
const lessonOf = (k: Kind): LessonKey => (k === 'cycle' ? 'cycle' : k === 'bike70' ? 'bike70' : k === 'bike125' ? 'bike125' : k === 'manual' ? 'manual' : 'auto')

type Flags = { bell: boolean; laneT: number; balanceT: number; stepT: number; wasFast: boolean }

/** Is this lesson step done? */
function check(id: string, s: Sim, k: Kind, f: Flags): boolean {
  switch (id) {
    case 'helmet': return s.helmet
    case 'belt': return s.belt
    case 'mirrors': return s.mirrors
    case 'brake_check': return s.brake > 0.8
    case 'push_off': return s.speed >= 8
    case 'balance': return f.balanceT >= 6
    case 'keep_left': return f.laneT >= 4
    case 'bell': return f.bell
    case 'stop': return s.speed === 0 && s.fallen <= 0 && (k === 'cycle' || k === 'auto' || s.engine)
    case 'foot': return s.footDown && s.speed === 0
    case 'key': return s.key
    case 'neutral': return s.gear === 0 && f.stepT > 3.5
    case 'kick': return s.engine
    case 'gear1': return s.gear === 1 && s.engine
    case 'go': return s.speed >= 12
    case 'gear2': return s.gear === 2 && s.speed > 6 && (k !== 'bike125' || s.clutch < 0.25)
    case 'gear3': return s.gear === 3 && (k !== 'bike125' || s.clutch < 0.25)
    case 'indicator': case 'indicate': return k === 'manual' || k === 'auto' ? s.indicator === 1 : s.indicator !== 0
    case 'slow': return s.speed < (k === 'cycle' ? 6 : 14) && f.wasFast
    case 'down': return s.gear <= 1
    case 'stop_n': return s.speed === 0 && s.gear === 0
    case 'off': return !s.engine && !s.key
    case 'clutch_in': return s.clutch >= 0.9
    case 'start': return s.engine
    case 'first': return s.gear === 1
    case 'handbrake': return !s.handbrake
    case 'bite': return s.speed >= 4 && s.engine
    case 'clutch_up': return s.clutch < 0.06 && s.speed > 3 && s.engine
    case 'second': return s.gear === 2 && s.clutch < 0.12 && s.speed > 8 && s.engine
    case 'third': return s.gear === 3 && s.clutch < 0.12 && s.engine
    case 'park': return k === 'auto' ? s.auto === 'P' && s.handbrake : s.gear === 0 && s.handbrake
    case 'brake_hold': return s.brake > 0.8
    case 'drive': return s.auto === 'D'
    case 'creep': return s.speed >= 3
    case 'accel': return s.speed >= 25
  }
  return false
}

/* ---------- drive to school and race layouts ---------- */
const COLS = ['#3FA3DD', '#7ED67A', '#C7B3F5', '#FFD966', '#FF8A80', '#FFB347']
function routeFor(k: Kind): Scene & { scale: number } {
  const sc = k === 'cycle' ? 0.55 : 1
  const at = (m: number) => Math.round(m * sc)
  return { scale: sc, lights: [{ d: at(260), state: 'green' }, { d: at(980), state: 'green' }], zebra: { d: at(540), ped: 0, on: false }, bumps: [at(770)], school: at(1180), others: [] }
}
const raceLen = (k: Kind) => (k === 'cycle' ? 320 : k === 'bike70' ? 700 : 900)
const rivalTop = (k: Kind) => (k === 'cycle' ? [19, 21, 23] : k === 'bike70' ? [52, 58, 63] : k === 'bike125' ? [62, 70, 76] : [72, 82, 90])

export default function DriveSim({ kind, mode, activity, onNext }: { kind: Kind; mode: Mode; activity: string; onNext: (m: Mode) => void }) {
  const { settings } = useStore()
  const reward = useReward()
  const spec = SPECS[kind]
  const sim = useRef<Sim>(freshSim(kind))
  const scene = useRef<Scene & { scale?: number }>({ lights: [], bumps: [], others: [] })
  const input = useRef({ steerL: false, steerR: false, throttle: false, brake: false, clutchHeld: false })
  const [clutch, setClutch] = useState(0)
  const clutchRef = useRef(0)
  const [, setFrame] = useState(0)
  const [line, setLine] = useState<Bi>({ en: '', ur: '' })
  const [stepI, setStepI] = useState(0)
  const [over, setOver] = useState<null | 'lesson' | 'arrived' | 'race'>(null)
  const [place, setPlace] = useState(0)
  const flags = useRef<Flags>({ bell: false, laneT: 0, balanceT: 0, stepT: 0, wasFast: false })
  const said = useRef<Record<string, number>>({})
  const stepRef = useRef(0)
  const lesson = D.lessons[lessonOf(kind)] as { id: string; en: string; ur: string }[]
  const ev = useRef({ light: 0, zebraDone: false, bumpSaid: false, bumped: new Set<number>(), stoppedAt: -1, waited: false, lastX: 0, race: 0, raceT: 0, finished: false, id: 100, nextCar: 3 })

  const speak = (b: Bi, key?: string, gap = 5) => {
    if (key) { const t = sim.current.t; if (t - (said.current[key] ?? -99) < gap) return; said.current[key] = t }
    setLine(b); sayBi(b, settings.lang)
  }

  // set up for the mode
  useEffect(() => {
    const s = freshSim(kind)
    s.x = roadCurve(0) - (kind === 'cycle' ? 3 : 1.9)
    sim.current = s
    ev.current = { light: 0, zebraDone: false, bumpSaid: false, bumped: new Set(), stoppedAt: -1, waited: false, lastX: s.x, race: 0, raceT: 0, finished: false, id: 100, nextCar: 3 }
    flags.current = { bell: false, laneT: 0, balanceT: 0, stepT: 0, wasFast: false }
    setOver(null); setStepI(0); stepRef.current = 0; setClutch(0); clutchRef.current = 0
    if (mode === 'learn') {
      scene.current = { lights: [], bumps: [], others: [] }
      window.setTimeout(() => speak(lesson[0]), 400)
    } else if (mode === 'drive') {
      scene.current = routeFor(kind)
      window.setTimeout(() => speak(M.drive_start), 400)
    } else {
      // race: engine running, safety on, in neutral, on the start line next to three rivals
      s.helmet = true; s.belt = true; s.handbrake = false; s.key = true
      if (kind !== 'cycle') { s.engine = true; s.rpm = spec.idle }
      if (kind === 'auto') s.auto = 'N'
      s.x = roadCurve(0) - 1.9
      const vk: Other['kind'] = kind === 'cycle' ? 'cycle' : kind === 'bike70' || kind === 'bike125' ? 'bike' : 'car'
      scene.current = {
        lights: [{ d: 8, state: 'red' }], bumps: [], startLine: 3, finish: raceLen(kind),
        others: rivalTop(kind).map((v, i) => ({ id: i, d: [0, 9, -8][i], lane: i === 1 ? -1 : 1, x: roadCurve(0) + (i === 1 ? -1.9 : 1.9), v: 0, kind: vk, col: COLS[i], dir: 1 as const, top: v })),
      }
      window.setTimeout(() => speak(M.race_ready), 300)
    }
  }, [kind, mode]) // eslint-disable-line react-hooks/exhaustive-deps

  // the main loop (frameRef always holds this render's frame(), so it sees fresh state)
  const frameRef = useRef<(dt: number) => void>(() => {})
  useEffect(() => {
    let raf = 0, last = performance.now()
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      frameRef.current(dt)
      setFrame(n => (n + 1) % 1000000)
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [])

  const engineSound = useEngineSound(settings.sound)

  frameRef.current = frame
  function frame(dt: number) {
    const s = sim.current, i = input.current, e = ev.current, sc = scene.current
    if (over === 'arrived' || over === 'race') { s.speed = Math.max(0, s.speed - 20 * dt); s.dist += s.speed / 3.6 * dt; engineSound(s, kind); return }
    // race countdown: red, amber, green
    let hold = false
    if (mode === 'race' && sc.lights[0]) {
      e.raceT += dt
      const L0 = sc.lights[0]
      if (e.raceT < 1.6) L0.state = 'red'
      else if (e.raceT < 2.8) L0.state = 'amber'
      else if (L0.state !== 'green') { L0.state = 'green'; speak(M.race_go); sfx('whoosh') }
      hold = L0.state !== 'green'
    }
    const motor = kind !== 'cycle'
    const safe = kind === 'manual' || kind === 'auto' ? s.belt : s.helmet
    let throttle = i.throttle && !hold
    if (throttle && motor && !s.engine) { speak(s.key || kind === 'manual' || kind === 'auto' ? M.no_engine : M.no_key, 'noeng'); throttle = false }
    if (throttle && motor && !safe) { speak(kind === 'manual' || kind === 'auto' ? M.no_belt : M.no_helmet, 'safe'); throttle = false }
    if (throttle && motor && s.engine && kind !== 'auto' && s.gear === 0 && s.speed < 1) speak(M.neutral_go, 'neutral', 7)
    // a keyboard clutch springs back slowly, so the bite point can be felt
    if (kind === 'manual' && !dragClutch.current) {
      const target = i.clutchHeld ? 1 : clutchRef.current > 0 && !i.clutchHeld ? Math.max(0, clutchRef.current - dt * 0.55) : 0
      if (target !== clutchRef.current) { clutchRef.current = target; setClutch(target) }
    }
    const events = step(s, spec, {
      steer: (i.steerR ? 1 : 0) - (i.steerL ? 1 : 0), throttle, brake: i.brake,
      clutchHeld: i.clutchHeld, clutchSlider: kind === 'manual' ? clutchRef.current : null,
    }, dt, { wobble: !(mode === 'learn' && stepRef.current < 3) })
    if (hold) { s.speed = 0 }
    for (const v of events) {
      if (v === 'stall') { sfx('try', 0.6); speak(kind === 'bike125' ? M.stall_bike : M.stall, 'stall', 3) }
      if (v === 'fell') { reward.tryAgain(false); speak(M.fell, 'fell', 3) }
      if (v === 'redline') speak(M.too_fast_rpm, 'red', 6)
      if (v === 'lug') speak(M.too_slow_rpm, 'lug', 8)
      if (v === 'handbrake') speak(M.handbrake_on, 'hb', 6)
    }
    // keep on the road, on the left
    const rel = s.x - roadCurve(s.dist)
    if (rel < -HALF - 0.6 || rel > HALF + 0.6) { s.speed *= 1 - 1.2 * dt; if (s.speed > 3) speak(M.offroad, 'off', 6) }
    s.x = Math.max(roadCurve(s.dist) - HALF - 2, Math.min(roadCurve(s.dist) + HALF + 2, s.x))
    if (mode !== 'race' && rel > 0.4 && s.speed > 5) speak(M.wrong_side, 'wrong', 7)
    if (s.indicator !== 0 && s.speed > 25 && s.t - (said.current.indOn ?? 0) > 9) s.indicator = 0
    if (s.indicator !== 0 && !said.current.indOn) said.current.indOn = s.t
    if (s.indicator === 0) said.current.indOn = 0

    const f = flags.current
    f.stepT += dt
    if (rel < -0.3 && rel > -HALF && s.speed > 4) f.laneT += dt
    if (kind === 'cycle' && s.speed > 5 && Math.abs(s.lean) < 0.55 && s.fallen <= 0) f.balanceT += dt
    if (s.speed > (kind === 'cycle' ? 10 : 22)) f.wasFast = true
    engineSound(s, kind)

    if (mode === 'learn') lessonTick()
    else if (mode === 'drive') driveTick(dt)
    else raceTick(dt)
  }

  function lessonTick() {
    const k = stepRef.current
    if (k >= lesson.length || over) return
    if (check(lesson[k].id, sim.current, kind, flags.current)) {
      stepRef.current = k + 1
      sfx('correct')
      flags.current.stepT = 0
      if (lesson[k].id === 'slow') flags.current.wasFast = false
      if (k + 1 < lesson.length) {
        setStepI(k + 1)
        window.setTimeout(() => speak(lesson[k + 1]), 500)
        if (k === 1 || k === Math.floor(lesson.length / 2)) reward.correct(undefined, { speak: false })
      } else {
        setStepI(k + 1); setOver('lesson')
        reward.finish(`life:${activity}`)
        window.setTimeout(() => speak(M.lesson_done), 1600)
      }
    }
  }

  function driveTick(dt: number) {
    const s = sim.current, sc = scene.current, e = ev.current
    const front = s.dist + 2
    // first light turns red as you come near, then green once you have waited at the line
    const l1 = sc.lights[0]
    if (l1) {
      if (e.light === 0 && front > l1.d - 70) { e.light = 1; l1.state = 'amber'; e.stoppedAt = s.t }
      if (e.light === 1 && s.t - e.stoppedAt > 1) { e.light = 2; l1.state = 'red'; speak(M.red); e.stoppedAt = -1 }
      if (e.light === 2) {
        if (front > l1.d + 1) { reward.tryAgain(false); speak(M.ran_red); s.dist = l1.d - 45; s.speed = 0 }
        else if (s.speed === 0) {
          if (e.stoppedAt < 0) e.stoppedAt = s.t
          if (s.t - e.stoppedAt > 2.6) { e.light = 3; l1.state = 'green'; reward.correct(undefined, { speak: false }); speak(M.green) }
        } else e.stoppedAt = -1
      }
    }
    const l2 = sc.lights[1]
    if (l2 && front > l2.d - 60 && !said.current.l2) { said.current.l2 = 1; speak(M.green) }
    // zebra crossing
    const z = sc.zebra
    if (z && !e.zebraDone) {
      if (!z.on && front > z.d - 60) { z.on = true; speak(M.zebra) }
      if (z.on) {
        z.ped = Math.min(1, z.ped + dt / 6)
        if (s.speed === 0) e.waited = true
        if (front > z.d - 1 && z.ped < 1) { reward.tryAgain(false); speak(M.ran_zebra); s.dist = z.d - 40; s.speed = 0 }
        if (z.ped >= 1) { z.on = false; e.zebraDone = true; if (e.waited) reward.correct(undefined, { speak: false }); speak(M.crossed) }
      }
    }
    // speed breaker
    for (const b of sc.bumps) {
      if (!e.bumpSaid && front > b - 55 && front < b) { e.bumpSaid = true; speak(M.bump_ahead) }
      if (!e.bumped.has(b) && front > b) {
        e.bumped.add(b)
        const limit = kind === 'cycle' ? 12 : 20
        if (s.speed > limit) { sfx('drum-kick'); s.speed *= 0.5; speak(M.bump_hard) }
        else { reward.correct(undefined, { speak: false }); speak(M.bump_good) }
      }
    }
    // traffic coming the other way, in the right lane
    e.nextCar -= dt
    if (e.nextCar <= 0) {
      e.nextCar = 4 + Math.random() * 5
      const kinds: Other['kind'][] = ['car', 'rickshaw', 'bus', 'bike', 'car']
      const kk = kinds[Math.floor(Math.random() * kinds.length)]
      sc.others.push({ id: e.id++, d: s.dist + 60, x: 0, v: kk === 'bus' ? 30 : kk === 'rickshaw' ? 25 : 38, kind: kk, col: COLS[e.id % COLS.length], dir: -1 })
    }
    for (const o of sc.others) {
      o.d -= (o.v / 3.6) * dt
      o.x = roadCurve(o.d) + 1.9
      if (Math.abs(o.d - s.dist) < 3.5 && Math.abs(o.x - s.x) < 1.8) { s.speed = 0; s.dist -= 1; speak(M.bumped, 'bump', 4) }
    }
    sc.others = sc.others.filter(o => o.d > s.dist - 30)
    if (sc.school !== undefined && front > sc.school - 4 && !over) {
      setOver('arrived')
      reward.finish(`life:${activity}:drive`)
      window.setTimeout(() => speak(M.arrived), 1500)
    }
  }

  function raceTick(dt: number) {
    const s = sim.current, sc = scene.current, e = ev.current
    const go = sc.lights[0]?.state === 'green'
    const rivals = sc.others as (Other & { top: number; lane: number })[]
    for (const o of rivals) {
      if (go) o.v = Math.min(o.top, o.v + (kind === 'cycle' ? 3 : 7) * dt * (0.8 + Math.sin(s.t + o.id) * 0.2))
      // a careful rival: if someone is just ahead in its lane, it slows down and moves to the other lane
      const ahead = [{ d: s.dist, x: s.x, v: s.speed }, ...rivals.filter(r => r !== o)]
        .find(a => a.d > o.d && a.d - o.d < 9 && Math.abs(a.x - (roadCurve(a.d) + o.lane * 1.9)) < 1.6)
      if (ahead) { o.v = Math.min(o.v, ahead.v); o.lane = -o.lane }
      o.d += (o.v / 3.6) * dt
      const want = roadCurve(o.d) + o.lane * 1.9
      o.x += Math.max(-2.5 * dt, Math.min(2.5 * dt, want - o.x))
      // bumping into a rival from behind slows you down
      if (o.d > s.dist && o.d - s.dist < 4.2 && Math.abs(o.x - s.x) < 1.6) { s.speed = Math.min(s.speed, o.v * 0.8); speak(M.bumped, 'bump', 4) }
    }
    if (!e.finished && sc.finish !== undefined && s.dist >= sc.finish) {
      e.finished = true
      const ahead = (sc.others as Other[]).filter(o => o.d >= sc.finish!).length
      setPlace(ahead + 1); setOver('race')
      if (ahead === 0) { reward.finish(`life:${activity}:race`); window.setTimeout(() => speak(M.race_won), 1500) }
      else { reward.correct(undefined, { speak: false }); window.setTimeout(() => speak(M.race_done), 1200) }
    }
  }

  // controls
  const dragClutch = useRef(false)
  const act = (c: string) => {
    const s = sim.current
    switch (c) {
      case 'helmet': s.helmet = !s.helmet; sfx('pop'); break
      case 'belt': s.belt = !s.belt; sfx('pop'); break
      case 'mirrors': s.mirrors = true; sfx('pop'); break
      case 'foot': if (s.speed < 2) { s.footDown = true; s.speed = 0; s.lean = 0; s.leanV = 0 } break
      case 'horn': flags.current.bell = true; horn(kind === 'cycle' ? 'bell' : 'horn'); break
      case 'handbrake': s.handbrake = !s.handbrake; sfx('tap'); break
      case 'ind_l': s.indicator = s.indicator === -1 ? 0 : -1; sfx('tap'); break
      case 'ind_r': s.indicator = s.indicator === 1 ? 0 : 1; sfx('tap'); break
      case 'pedal_l': pedal(s, 'L'); break
      case 'pedal_r': pedal(s, 'R'); break
      case 'kick': {
        if (!s.key) { speak(M.no_key, 'key', 2); break }
        const err = startEngine(s, spec); if (err) speak(M[err], err, 2); else sfx('drum-tom'); break
      }
      case 'key': {
        if (kind === 'manual' || kind === 'auto') {
          if (s.engine) { s.engine = false; s.key = false; sfx('tap') }
          else { s.key = true; const err = startEngine(s, spec); if (err) { s.key = false; speak(M[err], err, 2) } else sfx('drum-tom') }
        } else { s.key = !s.key; if (!s.key) s.engine = false; sfx('tap') }
        break
      }
      default: {
        if (c.startsWith('g') && kind === 'manual') {
          const to = c === 'gN' ? 0 : c === 'gR' ? -1 : Number(c.slice(1))
          const err = shift(s, spec, to); if (err) { sfx('try', 0.5); speak(M[err], err, 2) } else sfx('tap')
        } else if (kind === 'bike70' || kind === 'bike125') {
          const map: Record<string, 'up' | 'down' | 'heel' | 'half'> = { gdown: kind === 'bike70' ? 'down' : 'down', gup: 'up', heel: 'heel', gN: 'half' }
          if (map[c]) { const err = shift(s, spec, map[c]); if (err) { sfx('try', 0.5); speak(M[err], err, 2) } else sfx('tap') }
        } else if (kind === 'auto' && c.startsWith('g')) {
          const to = c.slice(1) as AutoGear
          if (s.auto === 'P' && to !== 'P' && s.brake < 0.3) { speak(M.need_brake_p, 'p', 2); break }
          if ((to === 'P' || to === 'R') && s.speed > 2) { speak(M.grind, 'g', 2); break }
          s.auto = to; sfx('tap')
        }
      }
    }
  }

  // keyboard: arrows steer, up to go (or pedal), down to brake, C clutch, keys for gears
  useEffect(() => {
    const set = (e: KeyboardEvent, on: boolean) => {
      const i = input.current, k = e.key.toLowerCase()
      const handled = () => e.preventDefault()
      if (k === 'arrowleft') { i.steerL = on; handled() }
      else if (k === 'arrowright') { i.steerR = on; handled() }
      else if (k === 'arrowup') { if (kind === 'cycle') { if (on && !e.repeat) act(sim.current.lastPedal === 'L' ? 'pedal_r' : 'pedal_l') } else i.throttle = on; handled() }
      else if (k === 'arrowdown' || k === ' ') { i.brake = on; handled() }
      else if (k === 'c') i.clutchHeld = on
      else if (on && !e.repeat) {
        if (kind === 'manual' && '012345'.includes(k)) act(k === '0' ? 'gN' : `g${k}`)
        else if (kind === 'manual' && k === 'r') act('gR')
        else if (kind === 'auto' && 'prnd'.includes(k)) act(`g${k.toUpperCase()}`)
        else if ((kind === 'bike70' || kind === 'bike125') && k === 'q') act('gdown')
        else if (kind === 'bike70' && k === 'a') act('heel')
        else if (kind === 'bike125' && k === 'e') act('gup')
        else if (kind === 'bike125' && k === 'n') act('gN')
        else if (k === 'k') act('key')
        else if (k === 'h') act('horn')
      }
    }
    const d = (e: KeyboardEvent) => set(e, true), u = (e: KeyboardEvent) => set(e, false)
    window.addEventListener('keydown', d); window.addEventListener('keyup', u)
    return () => { window.removeEventListener('keydown', d); window.removeEventListener('keyup', u) }
  }) // eslint-disable-line react-hooks/exhaustive-deps

  const s = sim.current
  if (import.meta.env.DEV) (window as unknown as { __sim: Sim }).__sim = s // for testing in development only
  const heading = Math.max(-35, Math.min(35, (s.x - ev.current.lastX) / Math.max(0.01, (s.speed / 3.6) * 0.016) * 57)) || 0
  ev.current.lastX = s.x
  const hl = mode === 'learn' && stepI < lesson.length ? ((HL[lesson[stepI].id]?.[kind] ?? HL[lesson[stepI].id]?.all) ?? []) : []
  const cur = mode === 'learn' && stepI < lesson.length ? lesson[stepI] : null

  return (
    <div className="drive">
      <div className="card drive-guide">
        {mode === 'learn' && <div className="drive-step">{settings.lang !== 'ur' ? `${D.ctl.lesson_step.en} ${Math.min(stepI + 1, lesson.length)} / ${lesson.length}` : `${D.ctl.lesson_step.ur} ${Math.min(stepI + 1, lesson.length)} / ${lesson.length}`}</div>}
        {!over && <BiLabel en={(cur ?? line).en} ur={(cur ?? line).ur} size={21} />}
        {cur && line.en && line.en !== cur.en && <div className="drive-tip"><BiLabel en={line.en} ur={line.ur} size={16} /></div>}
        {!over && <div className="row" style={{ justifyContent: 'center', gap: 8, marginTop: 6 }}>
          <button className="pill" onClick={() => sayBi(cur ?? line, settings.lang)}><BiLabel en="Listen" ur="سنیں" size={15} /></button>
          {cur && <button className="pill" onClick={() => { stepRef.current = stepI + 1; flags.current.stepT = 0; if (stepI + 1 < lesson.length) { setStepI(stepI + 1); speak(lesson[stepI + 1]) } else { setStepI(lesson.length); setOver('lesson') } }}><BiLabel en="Skip this step" ur="یہ قدم چھوڑیں" size={15} /></button>}
        </div>}
        {over && (
          <div className="drive-over pop-in">
            {over === 'lesson' && <BiLabel en={M.lesson_done.en} ur={M.lesson_done.ur} size={20} />}
            {over === 'arrived' && <BiLabel en={M.arrived.en} ur={M.arrived.ur} size={20} />}
            {over === 'race' && <BiLabel en={place === 1 ? M.race_won.en : `${M.race_done.en} (${place} / 4)`} ur={place === 1 ? M.race_won.ur : `${M.race_done.ur} (${place} / 4)`} size={20} />}
            <div className="row" style={{ justifyContent: 'center', gap: 8 }}>
              <button className="btn white" onClick={() => onNext(mode)}><BiLabel en="Again" ur="دوبارہ" size={17} /></button>
              {mode !== 'race' && <button className="btn" onClick={() => onNext(mode === 'learn' ? 'drive' : 'race')}><BiLabel en={mode === 'learn' ? LIFE.tabs.drive.en : LIFE.tabs.race.en} ur={mode === 'learn' ? LIFE.tabs.drive.ur : LIFE.tabs.race.ur} size={17} /></button>}
            </div>
          </div>
        )}
      </div>
      <div className="drive-main">
        <div className="drive-view">
          <Road s={s} kind={kind} scene={scene.current} heading={heading} />
          {mode === 'race' && scene.current.finish !== undefined && (
            <div className="drive-race-bar"><span style={{ width: `${Math.min(100, (s.dist / scene.current.finish) * 100)}%` }} /></div>
          )}
        </div>
        <div className="drive-side">
          <Dashboard s={s} kind={kind} spec={spec} />
          <Controls kind={kind} s={s} hl={hl} act={act} input={input.current} clutch={clutch}
            setClutch={v => { clutchRef.current = v; setClutch(v) }} dragging={dragClutch} />
        </div>
      </div>
      <p className="drive-keys">Keyboard: arrows to steer, Up to {kind === 'cycle' ? 'pedal' : 'speed up'}, Down or Space to brake{kind === 'manual' ? ', hold C for the clutch, 1 to 5 for gears, 0 for neutral, K for the key' : kind === 'auto' ? ', P R N D for the gear lever, K for the key' : kind === 'bike70' ? ', Q gear pedal down, A heel back, K key' : kind === 'bike125' ? ', hold C for the clutch, Q gear down, E gear up, N neutral, K key' : ''}, H for the {kind === 'cycle' ? 'bell' : 'horn'}</p>
    </div>
  )
}

/* ---------- sounds: a horn or bell, and an engine hum that follows the revs ---------- */
let actx: AudioContext | null = null
function ctx() { try { actx ??= new AudioContext(); return actx } catch { return null } }
function horn(kind: 'bell' | 'horn') {
  const a = ctx(); if (!a) return
  const now = a.currentTime
  const tones = kind === 'bell' ? [[1760, 0], [1760, 0.22]] : [[392, 0], [494, 0]]
  for (const [f, at] of tones) {
    const o = a.createOscillator(), g = a.createGain()
    o.type = kind === 'bell' ? 'sine' : 'square'; o.frequency.value = f
    const len = kind === 'bell' ? 0.35 : 0.45
    g.gain.setValueAtTime(kind === 'bell' ? 0.25 : 0.05, now + at)
    g.gain.exponentialRampToValueAtTime(0.0001, now + at + len)
    o.connect(g).connect(a.destination); o.start(now + at); o.stop(now + at + len)
  }
}
function useEngineSound(enabled: boolean) {
  const nodes = useRef<{ o: OscillatorNode; g: GainNode; f: BiquadFilterNode } | null>(null)
  useEffect(() => () => { try { nodes.current?.o.stop() } catch { /* already stopped */ } nodes.current = null }, [])
  return (s: Sim, kind: Kind) => {
    if (kind === 'cycle' || !enabled) return
    const a = ctx(); if (!a) return
    if (!nodes.current) {
      const o = a.createOscillator(), g = a.createGain(), f = a.createBiquadFilter()
      o.type = 'sawtooth'; f.type = 'lowpass'; f.frequency.value = 600; g.gain.value = 0
      o.connect(f).connect(g).connect(a.destination); o.start()
      nodes.current = { o, g, f }
    }
    const n = nodes.current
    const cyl = kind === 'manual' || kind === 'auto' ? 4 : 1
    n.o.frequency.setTargetAtTime(Math.max(20, (s.rpm / 60) * (cyl / 2)), a.currentTime, 0.05)
    n.g.gain.setTargetAtTime(s.engine ? 0.035 + s.throttle * 0.03 : 0, a.currentTime, 0.08)
  }
}
