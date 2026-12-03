/* Real Qari recordings for Quran, Kalimas, Duas and the Arabic letters.
 * Drop mp3 files into src/recitation/ named as listed in docs/RECORDINGS.md and rebuild.
 * There is deliberately no computer voice for Arabic: faith content is only ever played from a human recording. */
const files = import.meta.glob<string>('./recitation/*.mp3', { eager: true, query: '?url', import: 'default' })

const BY_KEY: Record<string, string> = {}
for (const [path, src] of Object.entries(files)) {
  const key = path.split('/').pop()!.replace(/\.mp3$/i, '').toLowerCase()
  BY_KEY[key] = src
}

/** URL of a recording, or undefined when it has not been added yet. */
export const recording = (key: string): string | undefined => BY_KEY[key.toLowerCase()]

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
export const recordingCount = () => Object.keys(BY_KEY).length
