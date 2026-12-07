/* The driving model behind the Life Skills simulators. Speeds are in km/h, distances in metres.
 * It is simple on purpose, but it behaves like the real thing in the ways a learner notices:
 * a manual car stalls if the clutch comes up too fast, gears have to match the speed, a 70cc bike
 * changes gear with the pedal alone (all gears down), a 125cc bike needs the clutch lever (1 down, 4 up),
 * an automatic needs the brake to leave P, and a bicycle has to be balanced. Traffic keeps to the left. */

export type Kind = 'cycle' | 'bike70' | 'bike125' | 'manual' | 'auto'
export type AutoGear = 'P' | 'R' | 'N' | 'D'

export type Spec = {
  kind: Kind
  gears: number            // forward gears (0 for a bicycle)
  perK: number[]           // km/h at 1000 rpm in each gear (index 1..gears; index 0 unused)
  acc: number[]            // full-throttle acceleration in each gear, km/h per second
  idle: number; red: number
  brake: number            // braking, km/h per second
  max: number              // top speed
  manualClutch: boolean    // clutch the learner works (manual car, 125cc)
}

export const SPECS: Record<Kind, Spec> = {
  cycle:   { kind: 'cycle', gears: 0, perK: [0], acc: [0], idle: 0, red: 0, brake: 14, max: 26, manualClutch: false },
  bike70:  { kind: 'bike70', gears: 4, perK: [0, 3.4, 5.6, 7.6, 9.4], acc: [0, 11, 8, 5.5, 3.8], idle: 1300, red: 8500, brake: 20, max: 78, manualClutch: false },
  bike125: { kind: 'bike125', gears: 4, perK: [0, 3.6, 5.8, 8.2, 10.6], acc: [0, 13, 9.5, 6.5, 4.5], idle: 1300, red: 9000, brake: 22, max: 95, manualClutch: true },
  manual:  { kind: 'manual', gears: 5, perK: [0, 7, 12, 17.5, 23, 28], acc: [0, 12, 8.5, 6, 4.2, 3], idle: 800, red: 6500, brake: 26, max: 150, manualClutch: true },
  auto:    { kind: 'auto', gears: 4, perK: [0, 8, 14, 20, 27], acc: [0, 10, 7.5, 5.2, 3.6], idle: 750, red: 6200, brake: 26, max: 140, manualClutch: false },
}

export type Sim = {
  t: number
  dist: number; speed: number      // along the road
  x: number                        // sideways position, metres from the road's centre line (negative is the left lane)
  steer: number                    // -1 left .. 1 right (smoothed)
  throttle: number; brake: number  // 0..1 (smoothed)
  clutch: number                   // 0 up (engaged) .. 1 pressed down
  gear: number                     // -1 reverse, 0 neutral, 1.. forward
  auto: AutoGear
  key: boolean; engine: boolean; rpm: number
  handbrake: boolean; belt: boolean; helmet: boolean; mirrors: boolean
  indicator: -1 | 0 | 1
  lean: number; leanV: number; fallen: number  // bicycle balance; fallen counts down after a fall
  footDown: boolean
  lastPedal: '' | 'L' | 'R'; pedalT: number
  stalls: number
  slip: number                     // how much the clutch is slipping (for the rev sound and the bite point)
}

export const freshSim = (kind: Kind): Sim => ({
  t: 0, dist: 0, speed: 0, x: kind === 'cycle' ? -3.0 : -1.9, steer: 0, throttle: 0, brake: 0,
  clutch: 0, gear: 0, auto: 'P', key: false, engine: false, rpm: 0,
  handbrake: kind === 'manual' || kind === 'auto', belt: false, helmet: false, mirrors: false, indicator: 0,
  lean: 0, leanV: 0, fallen: 0, footDown: true, lastPedal: '', pedalT: 0, stalls: 0, slip: 0,
})

/** What the learner is pressing right now. */
export type Input = { steer: number; throttle: boolean; brake: boolean; clutchHeld: boolean; clutchSlider: number | null }

/** Things that happened during a step, so the screen can speak about them. */
export type Event = 'stall' | 'fell' | 'redline' | 'lug' | 'handbrake' | 'neutral_go' | 'no_engine'

const approach = (v: number, target: number, rate: number, dt: number) =>
  v < target ? Math.min(target, v + rate * dt) : Math.max(target, v - rate * dt)

/** The road bends gently, so the learner has to steer. Centre line position at a distance. */
export const roadCurve = (d: number) => 6 * Math.sin(d / 160) + 2.5 * Math.sin(d / 61 + 1)

export function step(s: Sim, spec: Spec, inp: Input, dt: number, opts: { wobble?: boolean } = {}): Event[] {
  const ev: Event[] = []
  s.t += dt
  s.steer = approach(s.steer, inp.steer, 3.2, dt)
  s.throttle = approach(s.throttle, inp.throttle ? 1 : 0, inp.throttle ? 1.6 : 4, dt)
  s.brake = approach(s.brake, inp.brake ? 1 : 0, inp.brake ? 3 : 5, dt)

  // the clutch: a slider for the car (the learner sets it), a lever for the 125cc (springs back smoothly when let go)
  if (inp.clutchSlider !== null) s.clutch = inp.clutchSlider
  else if (spec.kind === 'bike125') s.clutch = inp.clutchHeld ? approach(s.clutch, 1, 8, dt) : approach(s.clutch, 0, 1.4, dt)
  else s.clutch = 0

  let acc = 0
  const drag = 0.5 + s.speed * 0.018
  if (spec.kind === 'cycle') {
    // pedal strokes give speed (handled in pedal()); here the cycle slows by itself and balances
    if (s.fallen > 0) {
      s.fallen -= dt; s.speed = 0
      if (s.fallen <= 0) { s.lean = 0; s.leanV = 0 }
    } else {
      acc = -(0.9 + s.speed * 0.03)
      if (s.speed > 0.5) s.footDown = false
      // balance: a slow cycle tips over easily, a moving one steadies itself, and steering into the lean brings it back
      if (!s.footDown) {
        const tip = s.speed < 1 ? 0.6 : s.speed < 5 ? 1.5 : s.speed < 10 ? 0.7 : -0.8
        const wob = opts.wobble === false ? 0 : (Math.sin(s.t * 1.7) * 0.5 + Math.sin(s.t * 3.1 + 2) * 0.35) * (s.speed < 8 ? 0.8 : 0.35)
        s.leanV += (s.lean * tip + wob * 0.6 - s.steer * (s.speed < 10 ? Math.min(1.8, s.speed / 6) : 0.6)) * dt * 1.6
        s.leanV *= 1 - 2.2 * dt
        s.lean += s.leanV * dt
        if (Math.abs(s.lean) >= 1) { s.fallen = 1.8; s.lean = Math.sign(s.lean); ev.push('fell') }
      } else { s.lean = approach(s.lean, 0, 2, dt); s.leanV = 0 }
    }
    acc -= s.brake * spec.brake
  } else {
    const motorAcc = engine(s, spec, ev, dt)
    acc = motorAcc - drag - s.brake * spec.brake
    if (s.handbrake) {
      acc -= 18
      if (s.speed > 2 || (s.engine && s.throttle > 0.5 && s.gear !== 0)) ev.push('handbrake')
    }
  }

  // reverse for the car moves backwards; everything else only forwards
  const dir = (spec.kind === 'manual' && s.gear === -1) || (spec.kind === 'auto' && s.auto === 'R') ? -1 : 1
  s.speed = Math.max(0, Math.min(spec.max, s.speed + acc * dt))
  if (s.speed < 0.05 && acc <= 0) s.speed = 0
  s.dist += dir * (s.speed / 3.6) * dt

  // steering moves the vehicle sideways, more at speed (and the cycle's lean pulls it a little)
  const side = (s.steer * 1.25 + (spec.kind === 'cycle' ? s.lean * 0.15 : 0)) * Math.min(1, s.speed / 12) * (s.speed / 3.6) * 0.22
  s.x += side * dt * dir
  return ev
}

/** Engine, clutch and gears. Returns the push from the engine in km/h per second. */
function engine(s: Sim, spec: Spec, ev: Event[], dt: number): number {
  if (!s.engine) { s.rpm = approach(s.rpm, 0, 3000, dt); s.slip = 0; return 0 }
  const freeRpm = spec.idle + s.throttle * (spec.red - spec.idle) * 0.85
  let gear = s.gear
  let engaged = 1 - s.clutch // 1 = clutch fully up

  if (spec.kind === 'auto') {
    if (s.auto === 'P' || s.auto === 'N') { s.rpm = approach(s.rpm, freeRpm, 5000, dt); s.slip = 0; return 0 }
    // pick the gear by speed, like a real automatic
    const want = s.auto === 'R' ? 1 : s.speed < 18 ? 1 : s.speed < 34 ? 2 : s.speed < 52 ? 3 : 4
    gear = want; s.gear = s.auto === 'R' ? -1 : want
    // the torque converter: always a little drive (the car creeps), more with the throttle
    const wheelRpm = (s.speed / spec.perK[gear]) * 1000
    s.rpm = approach(s.rpm, Math.max(spec.idle + s.throttle * 2600, wheelRpm), 4000, dt)
    const creep = s.speed < 7 ? 2.2 : 0
    const push = creep + s.throttle * spec.acc[gear] * (s.auto === 'R' ? 0.4 : 1)
    s.slip = 0.3
    return s.auto === 'R' ? Math.min(push, s.speed < 10 ? push : 0) : push
  }

  if (spec.kind === 'bike70') {
    // centrifugal clutch: it frees itself near idle, so the bike never stalls when it stops in gear
    if (gear > 0) engaged = Math.min(1, Math.max(0, (s.rpm - spec.idle) / 1400))
    else engaged = 0
  }
  if (gear === 0) engaged = 0
  const g = Math.abs(gear)
  if (g === 0 || engaged <= 0.02) { s.rpm = approach(s.rpm, freeRpm, 6000, dt); s.slip = 0; return 0 }

  const perK = gear === -1 ? 6 : spec.perK[g]
  const wheelRpm = (s.speed / perK) * 1000
  // with the clutch slipping, the engine runs between its own speed and the wheels' speed
  const target = wheelRpm * engaged + freeRpm * (1 - engaged)
  s.rpm = approach(s.rpm, Math.max(target, engaged > 0.9 ? wheelRpm : 0), 5000, dt)
  s.slip = Math.abs(freeRpm - wheelRpm) / spec.red * engaged * (1 - engaged) * 4

  // stalling: clutch (nearly) up, engine dragged below idle by slow wheels, not enough throttle
  if (spec.manualClutch && engaged > 0.55 && wheelRpm < spec.idle * 0.55 && s.throttle < 0.35 + (engaged - 0.55)) {
    s.engine = false; s.rpm = 0; s.stalls++; ev.push('stall'); return 0
  }
  if (wheelRpm > spec.red * 1.02) { ev.push('redline'); return -4 }
  if (spec.manualClutch && engaged > 0.95 && g >= 3 && wheelRpm < spec.idle * 1.1 && s.throttle > 0.2) ev.push('lug')

  // the push: full in a low gear, less in high gears; a slipping clutch passes on part of it
  let power = s.throttle * spec.acc[g]
  // a gentle creep at the bite point in first gear, as in a real car
  if (spec.kind === 'manual' && g === 1 && engaged > 0.2 && engaged < 0.9 && s.speed < 6) power += 1.6
  const out = power * Math.min(1, engaged * 1.25)
  // engine braking when the throttle is closed in gear
  const engineBrake = s.throttle < 0.05 && engaged > 0.8 ? 0.8 + g * 0.1 : 0
  return gear === -1 ? Math.min(out, s.speed < 12 ? out : 0) : out - engineBrake
}

/** One push on a bicycle pedal. Alternating left and right is what gets you going. */
export function pedal(s: Sim, side: 'L' | 'R') {
  if (s.fallen > 0) return
  const good = s.lastPedal !== side
  s.lastPedal = side
  s.footDown = false
  const gain = good ? Math.max(0.8, 3.4 - s.speed * 0.1) : 0.6
  s.speed = Math.min(SPECS.cycle.max, s.speed + gain)
  // a push at standstill wobbles the cycle a little
  if (s.speed < 6) s.leanV += (side === 'L' ? -1 : 1) * 0.18
}

/** Change gear. Returns a message key when the change is not allowed or was done badly. */
export function shift(s: Sim, spec: Spec, to: number | 'up' | 'down' | 'heel' | 'half'): string | null {
  if (spec.kind === 'bike70') {
    // rotary, all gears down: press the front for the next gear up, the heel to come back; N - 1 - 2 - 3 - 4
    const warn = s.throttle > 0.35 ? 'throttle_shift' : null
    if (to === 'down') s.gear = Math.min(4, s.gear + 1)
    if (to === 'heel') s.gear = Math.max(0, s.gear - 1)
    return warn
  }
  if (spec.kind === 'bike125') {
    // 1 down, 4 up, neutral is half a step between 1 and 2
    if (s.clutch < 0.6 && s.engine) return 'grind'
    if (to === 'down') s.gear = s.gear <= 1 ? 1 : s.gear - 1
    if (to === 'up') s.gear = s.gear === 0 ? 2 : Math.min(spec.gears, s.gear + 1)
    if (to === 'half') s.gear = s.gear === 1 || s.gear === 2 ? 0 : s.gear
    return null
  }
  if (spec.kind === 'manual' && typeof to === 'number') {
    if (s.clutch < 0.75 && s.engine && to !== s.gear) return 'grind'
    if (to === -1 && s.speed > 2) return 'grind'
    s.gear = to
  }
  return null
}

/** Turn the engine on. Returns a message key when it will not start. */
export function startEngine(s: Sim, spec: Spec): string | null {
  if (!s.key && spec.kind !== 'manual' && spec.kind !== 'auto') return 'no_key'
  if (spec.kind === 'manual') {
    if (s.clutch < 0.8) return 'start_clutch'
    if (s.gear !== 0 && s.clutch < 0.8) return 'start_neutral'
  }
  if (spec.kind === 'auto' && (s.auto !== 'P' && s.auto !== 'N')) return 'start_p'
  if (spec.kind === 'auto' && s.brake < 0.3) return 'start_p'
  if (spec.kind === 'bike70' && s.gear !== 0) return 'start_neutral'
  if (spec.kind === 'bike125' && s.gear !== 0 && s.clutch < 0.6) return 'start_neutral'
  s.engine = true; s.key = true
  s.rpm = spec.idle
  return null
}
