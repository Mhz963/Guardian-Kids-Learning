import { Capacitor } from '@capacitor/core'
import { VOICE_MAP } from './data'

const BASE = import.meta.env.BASE_URL || './'
const url = (p: string) => BASE + p.replace(/^\//, '')

export type Lang = 'en' | 'ur' | 'ar'

let settings = { sound: true, music: true, voice: true, rate: 1, lang: 'both' as 'en' | 'ur' | 'both', musicVol: 0.22 }
export function configureAudio(s: Partial<typeof settings>) {
  settings = { ...settings, ...s }
  if (music) music.volume = settings.musicVol
  if (!settings.music) stopMusic()
  else if (wantedLoop) playMusic(wantedLoop)
}

/* ---------------- Web Audio for effects and instruments ---------------- */
let ctx: AudioContext | null = null
const buffers = new Map<string, Promise<AudioBuffer | null>>()

function ac() {
  if (!ctx) ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)()
  if (ctx.state === 'suspended') void ctx.resume()
  return ctx
}

function loadBuffer(path: string) {
  let p = buffers.get(path)
  if (!p) {
    p = fetch(url(path))
      .then(r => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(r.statusText))))
      .then(b => ac().decodeAudioData(b))
      .catch(() => null)
    buffers.set(path, p)
  }
  return p
}

export function preload(paths: string[]) { paths.forEach(loadBuffer) }

/** Short sound effect or instrument note from /public. */
export async function sfx(name: string, volume = 0.8) {
  if (!settings.sound) return
  const buf = await loadBuffer(name.includes('/') ? name : `sfx/${name}.mp3`)
  if (!buf) return synthBlip(name)
  const c = ac()
  const src = c.createBufferSource()
  const g = c.createGain()
  g.gain.value = volume
  src.buffer = buf
  src.connect(g).connect(c.destination)
  src.start()
}

/** Tiny fallback beeps so the app never feels silent if a sound file is missing. */
function synthBlip(name: string) {
  const c = ac()
  const o = c.createOscillator()
  const g = c.createGain()
  const f = name === 'correct' ? 880 : name === 'try' ? 260 : name === 'star' ? 1320 : 520
  o.type = 'sine'
  o.frequency.setValueAtTime(f, c.currentTime)
  if (name === 'correct') o.frequency.exponentialRampToValueAtTime(1320, c.currentTime + 0.15)
  g.gain.setValueAtTime(0.0001, c.currentTime)
  g.gain.exponentialRampToValueAtTime(0.25, c.currentTime + 0.02)
  g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 0.3)
  o.connect(g).connect(c.destination)
  o.start()
  o.stop(c.currentTime + 0.32)
}

/* ---------------- Background music ---------------- */
let music: HTMLAudioElement | null = null
let wantedLoop: string | null = null

export function playMusic(name: string) {
  wantedLoop = name
  if (!settings.music) return
  const src = url(`music/${name}.mp3`)
  if (music && music.dataset.name === name) {
    if (music.paused) void music.play().catch(() => {})
    return
  }
  stopMusic()
  music = new Audio(src)
  music.dataset.name = name
  music.loop = true
  music.volume = settings.musicVol
  void music.play().catch(() => {})
}
export function stopMusic() {
  if (music) { music.pause(); music = null }
}
export function pauseMusic(paused: boolean) {
  if (!music) return
  if (paused) music.pause()
  else if (settings.music) void music.play().catch(() => {})
}
function duck(on: boolean) {
  if (music) music.volume = on ? settings.musicVol * 0.35 : settings.musicVol
}

/* ---------------- Voice ---------------- */
let current: HTMLAudioElement | null = null
let token = 0
/** Changes whenever something new is played or everything is stopped: lets a sequence notice it was interrupted. */
export const playToken = () => token
let speakingListeners: ((on: boolean) => void)[] = []
export function onSpeaking(fn: (on: boolean) => void) {
  speakingListeners.push(fn)
  return () => { speakingListeners = speakingListeners.filter(f => f !== fn) }
}
const setSpeaking = (on: boolean) => { speakingListeners.forEach(f => f(on)); duck(on) }

export function stopVoice() {
  token++
  if (current) { current.pause(); current = null }
  if ('speechSynthesis' in window) window.speechSynthesis.cancel()
  setSpeaking(false)
}

function playFile(file: string, my: number) {
  return new Promise<boolean>(resolve => {
    const a = new Audio(url(`voice/${file}`))
    a.playbackRate = settings.rate
    current = a
    a.onended = () => resolve(true)
    a.onerror = () => resolve(false)
    a.play().catch(() => resolve(false))
    if (my !== token) { a.pause(); resolve(true) }
  })
}

function synth(text: string, lang: Lang) {
  return new Promise<void>(resolve => {
    if (!('speechSynthesis' in window)) return resolve()
    const u = new SpeechSynthesisUtterance(text)
    u.lang = lang === 'ur' ? 'ur-PK' : 'en-GB'
    u.rate = 0.9 * settings.rate
    u.pitch = 1.15
    u.onend = () => resolve()
    u.onerror = () => resolve()
    window.speechSynthesis.speak(u)
  })
}

/** Speak a sequence of [text, lang] parts in order. Interrupts anything already speaking.
 *  Resolves true when everything was spoken (or voice is off), false when it was interrupted. */
export async function say(...parts: [string, Lang][]): Promise<boolean> {
  stopVoice()
  if (!settings.voice) return true
  const my = ++token
  setSpeaking(true)
  for (const [text, lang] of parts) {
    if (my !== token) return false
    if (!text) continue
    // Strict language mode: English mode never speaks Urdu, Urdu mode never speaks English.
    // Arabic (kalimas) is always recited in Arabic, whatever the language mode.
    if (lang !== 'ar' && settings.lang !== 'both' && lang !== settings.lang) continue
    const file = VOICE_MAP[lang]?.[text]
    let ok = false
    if (file) ok = await playFile(file, my)
    // Browsers have no reliable Urdu voice, so Urdu is only ever spoken from our recorded clips.
    if (!ok && my === token && lang === 'en') await synth(text, lang)
  }
  if (my !== token) return false
  setSpeaking(false)
  return true
}
export const voiceOn = () => settings.voice

/** Play a recorded recitation (Qari audio) at its natural speed. It plays even when Noor's voice is off,
 *  because the child pressed Listen. Resolves true when it finished, false when it was stopped. */
export function playRecording(src: string, maxSec?: number, startSec?: number, fade = true): Promise<boolean> {
  stopVoice()
  const my = ++token
  setSpeaking(true)
  const local = keptRecitation(src)
  return new Promise<boolean>(resolve => {
    const a = new Audio()
    current = a
    let done = false
    const end = (ok: boolean) => { if (done) return; done = true; if (my === token) setSpeaking(false); resolve(ok) }
    if (maxSec) {
      // long recordings: fade out gently and stop at the limit
      a.ontimeupdate = () => {
        const left = maxSec - a.currentTime
        if (fade && left < 0.6) a.volume = Math.max(0, left / 0.6)
        if (left <= 0) { a.pause(); end(true) }
      }
    }
    a.onended = () => end(true)
    a.onerror = () => end(false)
    a.onpause = () => { if (!a.ended) end(false) }
    void local.then(file => {
      if (done || my !== token) return end(false)
      a.src = file ?? src
      if (file) a.addEventListener('emptied', () => URL.revokeObjectURL(file), { once: true })
      if (startSec) a.currentTime = startSec
      a.play().catch(() => end(false))
    })
  })
}

/* In the Android and iOS apps there is no service worker, so Qari recitation streamed from EveryAyah is kept here
 * instead: the file is stored exactly as downloaded after its first play, and played from the phone after that,
 * so it works offline like the website. Returns a local URL when the verse is already kept. */
const RECITATION_CACHE = 'quran-recitation'
async function keptRecitation(src: string): Promise<string | undefined> {
  if (!Capacitor.isNativePlatform() || !src.startsWith('https://everyayah.com/') || typeof caches === 'undefined') return undefined
  try {
    const cache = await caches.open(RECITATION_CACHE)
    const hit = await cache.match(src)
    if (hit) return URL.createObjectURL(await hit.blob())
    // not kept yet: play straight from the internet now, and keep a copy in the background for next time
    void fetch(src).then(r => (r.ok ? cache.put(src, r) : undefined)).catch(() => {})
  } catch { /* storage not available: just stream */ }
  return undefined
}

/** Says an item in the parent's chosen language mode. */
export function sayBi(item: { en?: string; ur?: string }, mode: 'en' | 'ur' | 'both') {
  const parts: [string, Lang][] = []
  if (mode !== 'ur' && item.en) parts.push([item.en, 'en'])
  if (mode !== 'en' && item.ur) parts.push([item.ur, 'ur'])
  return say(...parts)
}

/* ---------------- Pause everything when the app is not on screen ---------------- */
let hiddenPausedMusic = false
function onHidden() {
  if (music && !music.paused) { music.pause(); hiddenPausedMusic = true }
  stopVoice()
  if (ctx && ctx.state === 'running') void ctx.suspend()
  // Song players and other media elements on the page.
  document.querySelectorAll('audio, video').forEach(m => (m as HTMLMediaElement).pause())
  window.dispatchEvent(new Event('gk-hidden'))
}
function onVisible() {
  if (ctx && ctx.state === 'suspended') void ctx.resume()
  if (hiddenPausedMusic && music && settings.music) void music.play().catch(() => {})
  hiddenPausedMusic = false
}
if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => (document.visibilityState === 'hidden' ? onHidden() : onVisible()))
  window.addEventListener('pagehide', onHidden)
  // Also pause when the window loses focus (a hidden panel or another window in front), resume on focus.
  window.addEventListener('blur', onHidden)
  window.addEventListener('focus', onVisible)
}

/** Unlocks audio on the first user gesture (required by browsers and webviews). */
export function unlockAudio() {
  ac()
  if (wantedLoop && settings.music && music?.paused) void music.play().catch(() => {})
}
