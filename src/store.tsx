import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { configureAudio } from './audio'

export type Band = 'little' | 'explorer' | 'reader'
export type LangMode = 'en' | 'ur' | 'both'

export type Profile = {
  id: string
  name: string
  band: Band
  color: string
  avatar: string
  /** the child's own photo, a small square JPEG kept on this device only */
  photo?: string
  gender?: 'boy' | 'girl'
  age?: number
  stars: number
  stickers: string[]
  /** per activity key: how many times completed / correct */
  progress: Record<string, number>
  /** minutes used per day, keyed by yyyy-mm-dd */
  minutes: Record<string, number>
  /** stars earned per day, keyed by yyyy-mm-dd */
  daily?: Record<string, number>
  created: string
}

export type Settings = {
  lang: LangMode
  islamic: boolean
  sound: boolean
  music: boolean
  voice: boolean
  limitMin: number // 0 = no limit
  speechRate: number
  /** stars a child aims to earn each day */
  dailyGoal: number
  /** money lesson currency */
  currency: 'pkr' | 'gbp'
  /** background music loudness, 0 to 1 */
  musicVol: number
  /** fewer moving animations */
  calm: boolean
}

type State = { profiles: Profile[]; current: string | null; settings: Settings; extraMin: Record<string, number> }

const KEY = 'guardian-kids-v1'
const DEFAULT_SETTINGS: Settings = { lang: 'both', islamic: true, sound: true, music: true, voice: true, limitMin: 0, speechRate: 1, dailyGoal: 5, currency: 'pkr', musicVol: 0.22, calm: false }

export const today = () => new Date().toISOString().slice(0, 10)
export const STICKERS_EVERY = 10

const dayBefore = (d: string) => { const t = new Date(d + 'T12:00:00Z'); t.setUTCDate(t.getUTCDate() - 1); return t.toISOString().slice(0, 10) }
/** Days in a row the daily goal was reached. Today counts once reached; a streak is not broken until today ends. */
export function streakOf(p: { daily?: Record<string, number> } | null | undefined, goal: number) {
  const d = p?.daily ?? {}
  let day = today()
  if ((d[day] ?? 0) < goal) day = dayBefore(day)
  let n = 0
  while ((d[day] ?? 0) >= goal) { n++; day = dayBefore(day) }
  return n
}

function loadState(): State {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const s = JSON.parse(raw) as State
      return { profiles: s.profiles ?? [], current: s.current ?? null, settings: { ...DEFAULT_SETTINGS, ...s.settings }, extraMin: s.extraMin ?? {} }
    }
  } catch { /* fresh start */ }
  return { profiles: [], current: null, settings: DEFAULT_SETTINGS, extraMin: {} }
}

type Ctx = {
  state: State
  profile: Profile | null
  settings: Settings
  setSettings: (p: Partial<Settings>) => void
  addProfile: (p: Pick<Profile, 'name' | 'band' | 'color' | 'avatar' | 'gender' | 'age' | 'photo'>) => Profile
  updateProfile: (id: string, p: Partial<Profile>) => void
  removeProfile: (id: string) => void
  selectProfile: (id: string | null) => void
  /** award stars; returns a sticker id when a new sticker was unlocked */
  award: (n?: number, activity?: string) => string | null
  bumpProgress: (key: string, by?: number) => void
  minutesToday: number
  overLimit: boolean
  extendTime: (min: number) => void
  resetAll: () => void
}

const StoreCtx = createContext<Ctx | null>(null)

export function StoreProvider({ children, stickerPool }: { children: ReactNode; stickerPool: string[] }) {
  const [state, setState] = useState<State>(loadState)
  const stateRef = useRef(state)
  stateRef.current = state

  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(state)) }, [state])
  useEffect(() => {
    const s = state.settings
    configureAudio({ sound: s.sound, music: s.music, voice: s.voice, rate: s.speechRate, lang: s.lang, musicVol: s.musicVol ?? 0.22 })
    document.documentElement.classList.toggle('calm', !!s.calm)
    // Urdu reads from right to left, so in Urdu mode the whole app (rows, grids, lists of days and months) starts from the right
    document.documentElement.dir = s.lang === 'ur' ? 'rtl' : 'ltr'
    document.documentElement.lang = s.lang === 'ur' ? 'ur' : 'en'
  }, [state.settings])

  const profile = state.profiles.find(p => p.id === state.current) ?? null

  const patchProfile = useCallback((id: string, fn: (p: Profile) => Profile) => {
    setState(s => ({ ...s, profiles: s.profiles.map(p => (p.id === id ? fn(p) : p)) }))
  }, [])

  // Count active minutes while the page is visible.
  useEffect(() => {
    if (!profile) return
    const t = window.setInterval(() => {
      if (document.visibilityState !== 'visible') return
      const d = today()
      patchProfile(profile.id, p => ({ ...p, minutes: { [d]: (p.minutes[d] ?? 0) + 1 } }))
    }, 60_000)
    return () => window.clearInterval(t)
  }, [profile?.id, patchProfile])

  const minutesToday = profile ? profile.minutes[today()] ?? 0 : 0
  const extra = profile ? state.extraMin[`${profile.id}:${today()}`] ?? 0 : 0
  const overLimit = !!profile && state.settings.limitMin > 0 && minutesToday >= state.settings.limitMin + extra

  const api = useMemo<Ctx>(() => ({
    state,
    profile,
    settings: state.settings,
    setSettings: p => setState(s => ({ ...s, settings: { ...s.settings, ...p } })),
    addProfile: p => {
      const np: Profile = { ...p, id: Math.random().toString(36).slice(2, 10), stars: 0, stickers: [], progress: {}, minutes: {}, created: today() }
      setState(s => ({ ...s, profiles: [...s.profiles, np], current: np.id }))
      return np
    },
    updateProfile: (id, p) => patchProfile(id, old => ({ ...old, ...p })),
    removeProfile: id => setState(s => ({ ...s, profiles: s.profiles.filter(p => p.id !== id), current: s.current === id ? null : s.current })),
    selectProfile: id => setState(s => ({ ...s, current: id })),
    award: (n = 1, activity) => {
      const cur = stateRef.current.profiles.find(p => p.id === stateRef.current.current)
      if (!cur) return null
      const stars = cur.stars + n
      let sticker: string | null = null
      if (Math.floor(stars / STICKERS_EVERY) > Math.floor(cur.stars / STICKERS_EVERY)) {
        const left = stickerPool.filter(id => !cur.stickers.includes(id))
        if (left.length) sticker = left[Math.floor(Math.random() * left.length)]
      }
      patchProfile(cur.id, p => ({
        ...p,
        stars,
        stickers: sticker ? [...p.stickers, sticker] : p.stickers,
        daily: { ...(p.daily ?? {}), [today()]: ((p.daily ?? {})[today()] ?? 0) + n },
        progress: activity ? { ...p.progress, [activity]: (p.progress[activity] ?? 0) + 1 } : p.progress,
      }))
      return sticker
    },
    bumpProgress: (key, by = 1) => {
      const cur = stateRef.current.current
      if (cur) patchProfile(cur, p => ({ ...p, progress: { ...p.progress, [key]: (p.progress[key] ?? 0) + by } }))
    },
    minutesToday,
    overLimit,
    extendTime: min => {
      if (!profile) return
      const k = `${profile.id}:${today()}`
      setState(s => ({ ...s, extraMin: { [k]: (s.extraMin[k] ?? 0) + min } }))
    },
    resetAll: () => { localStorage.removeItem(KEY); setState(loadState()) },
  }), [state, profile, patchProfile, stickerPool, minutesToday, overLimit])

  return <StoreCtx.Provider value={api}>{children}</StoreCtx.Provider>
}

export function useStore() {
  const c = useContext(StoreCtx)
  if (!c) throw new Error('StoreProvider missing')
  return c
}

export const BANDS: { id: Band; en: string; ur: string; ages: string }[] = [
  { id: 'little', en: 'Little Ones', ur: 'ننھے منے', ages: '2 to 3' },
  { id: 'explorer', en: 'Explorers', ur: 'کھوجی', ages: '4 to 5' },
  { id: 'reader', en: 'Readers', ur: 'پڑھاکو', ages: '6 to 8' },
]
export const KID_COLORS = ['#7EC8F2', '#8FDCC2', '#FFC9A8', '#FFD966', '#C7B3F5', '#FF8A80', '#FFB3C7', '#7ED67A', '#A9B8F5', '#B5E8F7']
export const bandForAge = (age: number): Band => (age <= 3 ? 'little' : age <= 5 ? 'explorer' : 'reader')

