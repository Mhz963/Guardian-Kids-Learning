/* Real animal sounds (free-licence recordings from Wikimedia Commons, credited in src/data/credits.json).
 * Files live in src/sounds/animals/<animal id>.mp3. */
const files = import.meta.glob<string>('./sounds/animals/*.mp3', { eager: true, query: '?url', import: 'default' })

const BY_ID: Record<string, string> = {}
for (const [path, src] of Object.entries(files)) BY_ID[path.split('/').pop()!.replace(/\.mp3$/i, '').toLowerCase()] = src

import LIMITS from './data/sound-limits.json'
import { playRecording } from './audio'

export const animalSound = (id: string): string | undefined => BY_ID[id.toLowerCase()]

/** Plays an animal's real voice, cut short if the recording is long. */
export const playAnimal = (id: string) => { const src = animalSound(id); return src ? playRecording(src, (LIMITS as Record<string, number>)[id.toLowerCase()] ?? 8) : Promise.resolve(false) }
