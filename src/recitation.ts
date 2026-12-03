/* Real Qari recordings for Quran, Kalimas, Duas and the Arabic letters.
 * Drop mp3 files into src/recitation/ named as listed in docs/RECORDINGS.md and rebuild.
 * There is deliberately no computer voice for Arabic: faith content is only ever played from a human recording. */
const files = import.meta.glob<string>('./recitation/*.{mp3,ogg}', { eager: true, query: '?url', import: 'default' })

const BY_KEY: Record<string, string> = {}
for (const [path, src] of Object.entries(files)) {
  const key = path.split('/').pop()!.replace(/\.(mp3|ogg)$/i, '').toLowerCase()
  BY_KEY[key] = src
}

/* Surah recitation: Sheikh Mahmoud Khalil Al-Husary, Muallim (teaching) style, verse by verse, streamed from
 * EveryAyah.com. The service worker keeps each verse after its first play so it works offline afterwards.
 * A local file in src/recitation/ with the same key always wins. */
export const RECITER = { name: 'Sheikh Mahmoud Khalil Al-Husary (teaching style)', source: 'EveryAyah.com', base: 'https://everyayah.com/data/Husary_Muallim_128kbps/' }

function streamed(key: string): string | undefined {
  const m = /^surah_(\d{3})_(\d{3})$/.exec(key)
  if (m) return `${RECITER.base}${m[1]}${m[2]}.mp3`
  if (key === 'bismillah') return `${RECITER.base}001001.mp3`
  return undefined
}

/** URL of a recording, or undefined when there is none. */
export const recording = (key: string): string | undefined => BY_KEY[key.toLowerCase()] ?? streamed(key.toLowerCase())
/** True when the recording is streamed from the internet (not bundled). */
export const isStreamed = (key: string) => !BY_KEY[key.toLowerCase()] && !!streamed(key.toLowerCase())


const pad = (n: number) => String(n).padStart(3, '0')
export const keys = {
  kalima: (i: number) => `kalima_${i + 1}`,
  dua: (id: string) => `dua_${id}`,
  surah: (n: number) => `surah_${pad(n)}`,
  ayah: (n: number, a: number) => `surah_${pad(n)}_${pad(a)}`,
  bismillah: () => 'bismillah',
  letter: (i: number) => `letter_${pad(i + 1)}`,
  qaida: (lesson: string, i: number) => `qaida_${lesson}_${pad(i + 1)}`,
}
/* Where each added recording came from, shown under it. */
const WC = (n: number, lic: string) => `Recited by Hawk786, from Wikimedia Commons (Kalimah${n}.ogg), ${lic}`
export const RECORDING_CREDITS: Record<string, string> = {
  kalima_1: WC(1, 'CC BY 3.0'), kalima_2: WC(2, 'CC BY 3.0'), kalima_3: WC(3, 'CC BY-SA 3.0'),
  kalima_4: WC(4, 'CC BY-SA 3.0'), kalima_5: WC(5, 'CC BY 3.0'), kalima_6: WC(6, 'CC BY-SA 3.0'),
}
export const recordingCount = () => Object.keys(BY_KEY).length

