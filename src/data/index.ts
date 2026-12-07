// Typed access to the bundled content. Every file is optional at load time so the app
// keeps working while content is being added.
const files = import.meta.glob<{ default: unknown }>('./*.json', { eager: true })
export function load<T>(name: string, fallback: T): T {
  const m = files[`./${name}.json`]
  return (m?.default as T) ?? fallback
}

export type Word = { en: string; art?: string | null }
export type Phonic = { letter: string; upper: string; lower: string; say_en: string; words: Word[] }
export type QaidaLetter = {
  ch: string; name_en: string; say_ur: string; note_en?: string
  word: { ur: string; roman: string; en: string; art?: string | null }
}
export type WorldItem = { id: string; en: string; ur: string; roman: string; art?: string | null; sound_en?: string; use_en?: string; use_ur?: string; inside?: boolean; group?: string }
export type WorldCat = { id: string; en: string; ur: string; roman: string; color: string; items: WorldItem[]; groups?: { id: string; en: string; ur: string }[] }
export type TechCat = { id: string; en: string; ur: string; art: string; color: string; items: WorldItem[] }
export type Ayah = { n: number; ar: string; en: string; ur: string }
export type Surah = { n: number; name_ar: string; name_en: string; meaning_en: string; count: number; bismillah: boolean; ayahs: Ayah[] }
export type UrduWord = { id: string; letters: string[]; ur: string; en: string; art?: string | null }
export type UrduSentence = { id: string; ur: string; en: string; art?: string | null }
export type OppSide = { en: string; ur: string; art: string; fx: null | 'big' | 'small' | 'high' | 'low' | 'flip' | 'dark' | 'many' | 'one' | 'tilt' }
export type Opposite = { id: string; a: OppSide; b: OppSide }
export type MoneyItem = { id: string; kind: 'coin' | 'note'; value: number; label: string; en: string; ur: string; color: string }
type EvItem = { id: string; en: string; ur: string; art?: string | null; use_en?: string; use_ur?: string }
export type Everyday = {
  days: EvItem[]; months: EvItem[]; parts_of_day: EvItem[]; clock: { h: number; m: number; en: string; ur: string }[]
  weather: EvItem[]; seasons: EvItem[]; opposites: Opposite[]; money: { pkr: MoneyItem[]; gbp: MoneyItem[] }; words: Record<string, { en: string; ur: string }>
}
export type NumberWord = { n: number; en: string; ur: string; roman: string }
export type Colour = { id: string; hex: string; en: string; ur: string; roman: string }
export type Shape = { id: string; en: string; ur: string; roman: string; sides?: number }
export type Step = { en: string; ur: string; art?: string | null }
export type Habit = { id: string; cat?: string; en: string; ur: string; color: string; art?: string | null; steps: Step[] }
export type HabitCat = { id: string; en: string; ur: string; art: string; color: string }
/** quran: the dua is these exact words of the Quran; each clip is a verse, or the part of it between two pauses of the Qari (seconds) */
export type Dua = {
  id: string; title_en: string; title_ur: string; arabic: string; roman: string; en: string; ur: string; art?: string | null
  quran?: { ref: string; clips: { v: [number, number]; runs: [number, number][] }[] }
}
export type Islamic = {
  duas: Dua[]; kalimas: Dua[]
  months: { en: string; ur: string; arabic?: string }[]
  pillars: { en: string; ur: string; explain_en?: string; explain_ur?: string; art?: string | null; [k: string]: unknown }[]
  manners: { id?: string; cat?: string; en: string; ur: string; art?: string | null; [k: string]: unknown }[]
  manner_cats?: { id: string; en: string; ur: string; art: string; color: string }[]
}
export type StoryPage = { en: string; ur: string; bg: string; art: string[]; moves?: string[]; noor?: boolean }
/** A rhyme or poem played from its YouTube video (the channel is always credited). */
export type Poem = { id: string; n: number; lang: 'en' | 'ur'; title_en: string; title_ur?: string; art: string; color: string; video_id: string; channel: string; video_title: string; embed?: boolean }
export type Story = {
  id: string; title_en: string; title_ur: string; age: string; color: string; cover_art?: string
  moral_en: string; moral_ur: string; pages: StoryPage[]
  /** 'prophets' for Prophet stories */
  cat?: string
  /** Quran and hadith references, for scholar review */
  source?: string
}
export type SongWord = { w: string; start: number; end: number }
export type SongLine = { text: string; roman?: string; start: number; end: number; words: SongWord[] }
export type Song = {
  id: string; title_en: string; title_ur: string; lang: 'en' | 'ur'; kind: string; credit: string
  file: string; duration: number; bpm?: number; color: string
  scene: { bg: string; art: string[] }; lines: SongLine[]
}
export type Bi = { en: string; ur: string; append?: boolean }
export type Phrases = {
  praise: Bi[]; try_again: Bi[]
  instructions: Record<string, Bi>
  noor: Record<string, Bi>
}

export const PHONICS = load<Phonic[]>('phonics', [])
export const QAIDA = load<QaidaLetter[]>('qaida', [])
export const WORLD = load<WorldCat[]>('world', [])
export const NUMBERS = load<NumberWord[]>('numbers', [])
export const COLOURS = load<Colour[]>('colours', [])
export const SHAPES = load<Shape[]>('shapes', [])
export const HABITS = load<Habit[]>('habits', [])
export const HABIT_CATS = load<HabitCat[]>('habit-cats', [])
export const ISLAMIC = load<Islamic>('islamic', { duas: [], kalimas: [], months: [], pillars: [], manners: [] })
export const STORIES = load<Story[]>('stories', [])
export const SONGS = load<Song[]>('songs', [])
export const POEMS = load<Poem[]>('rhymes', [])
export const QURAN = load<{ source: string; bismillah: string; surahs: Surah[] }>('quran', { source: '', bismillah: '', surahs: [] })
export const URDU_READING = load<{ words: UrduWord[]; sentences: UrduSentence[] }>('urdu-reading', { words: [], sentences: [] })
export const EVERYDAY = load<Everyday>('everyday', { days: [], months: [], parts_of_day: [], clock: [], weather: [], seasons: [], opposites: [], money: { pkr: [], gbp: [] }, words: {} })
export const TECH_CATS = load<TechCat[]>('tech', [])
export const PHRASES = load<Phrases>('phrases', {
  praise: [{ en: 'Well done!', ur: 'شاباش!' }],
  try_again: [{ en: 'Try again', ur: 'دوبارہ کوشش کریں' }],
  instructions: {},
  noor: {},
})
/** text -> audio file, per language. Generated by scripts/voice.py */
export const VOICE_MAP = load<{ en: Record<string, string>; ur: Record<string, string>; ar?: Record<string, string> }>('voice-map', { en: {}, ur: {}, ar: {} })

export const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)]
export function shuffle<T>(arr: T[]): T[] {
  const a = arr.slice()
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
export const sample = <T,>(arr: T[], n: number) => shuffle(arr).slice(0, n)

/** All picturable vocabulary items across categories, for games. */
export function allItems(): (WorldItem & { cat: string })[] {
  return WORLD.flatMap(c => c.items.filter(i => i.art).map(i => ({ ...i, cat: c.id })))
}
