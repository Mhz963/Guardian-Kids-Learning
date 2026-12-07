import LIFE from './data/lifeskills.json'
import { EVERYDAY, HABITS, ISLAMIC, PHONICS, POEMS, QURAN, SONGS, STORIES, TECH_CATS, URDU_READING, WORLD } from './data'

/* Each section has a sticker page: one sticker per thing the child has done there.
 * When every sticker on a page is collected, the child earns a printable certificate. */
export type SectionItem = { key: string; art?: string | null; label?: string }
export type Section = { id: string; en: string; ur: string; art: string; color: string; islamic?: boolean; items: SectionItem[] }

const extra: Section[] = []
/** Later sections (time, money and so on) register themselves here. */
export function registerSection(s: Section) { if (!extra.some(x => x.id === s.id)) extra.push(s) }

export function sections(): Section[] {
  return [
    { id: 'abc', en: 'ABC', ur: 'انگریزی حروف', art: 'apple', color: '#FF8A80', items: PHONICS.map(p => ({ key: `abc:${p.letter}`, art: p.words[0]?.art, label: p.letter })) },
    { id: 'world', en: 'My World', ur: 'میری دنیا', art: 'elephant', color: '#D9CCF5', items: WORLD.map(c => ({ key: `world:${c.id}`, art: c.items.find(i => i.art)?.art, label: c.en })) },
    { id: 'stories', en: 'Stories', ur: 'کہانیاں', art: 'moon', color: '#C9E4F6', items: STORIES.filter(s => s.cat !== 'prophets').map(s => ({ key: `story:${s.id}`, art: s.cover_art, label: s.title_en })) },
    { id: 'prophets', en: 'Prophet Stories', ur: 'انبیاء کے قصے', art: 'mosque', color: '#BFE8C8', islamic: true, items: STORIES.filter(s => s.cat === 'prophets').map(s => ({ key: `story:${s.id}`, art: s.cover_art, label: s.title_en })) },
    { id: 'poems', en: 'Rhymes and Poems', ur: 'نظمیں', art: 'butterfly', color: '#F5C3E0', items: POEMS.map(p => ({ key: `poem:${p.id}`, art: p.art, label: p.lang === 'ur' ? (p.title_ur ?? p.title_en) : p.title_en })) },
    { id: 'songs', en: 'Songs', ur: 'گیت', art: 'star', color: '#FFE7A8', items: SONGS.map(s => ({ key: `song:${s.id}`, art: s.scene.art[0], label: s.title_en })) },
    { id: 'habits', en: 'Good Habits', ur: 'اچھی عادتیں', art: 'toothbrush', color: '#8FDCC2', items: HABITS.map(h => ({ key: `habit:${h.id}`, art: h.art ?? h.steps[0]?.art, label: h.en })) },
    { id: 'duas', en: 'Duas', ur: 'دعائیں', art: 'mosque', color: '#BFE8C8', islamic: true, items: ISLAMIC.duas.map(d => ({ key: `dua:${d.id}`, art: d.art, label: d.title_en })) },
    { id: 'surahs', en: 'Surahs', ur: 'سورتیں', art: 'rehal', color: '#CDEBD5', islamic: true, items: QURAN.surahs.map(s => ({ key: `quran:${s.n}`, art: 'rehal', label: s.name_en })) },
    { id: 'life', en: 'Life Skills', ur: 'روزمرہ کی مہارتیں', art: 'shoe', color: '#FFD9A8', items: LIFE.activities.map(a => ({ key: `life:${a.id}`, art: a.art, label: a.en })) },
    { id: 'computers', en: 'Computers', ur: 'کمپیوٹر', art: 'it_laptop', color: '#BFE3F7', items: TECH_CATS.map(c => ({ key: `tech:${c.id}`, art: c.art, label: c.en })) },
    { id: 'urdu_reading', en: 'Urdu Reading', ur: 'اردو پڑھنا', art: 'urdu_book', color: '#FFD9A8', items: [...URDU_READING.words.map(w => ({ key: `uread:${w.id}`, art: w.art, label: w.ur })), ...URDU_READING.sentences.map(s => ({ key: `usent:${s.id}`, art: s.art, label: s.ur }))] },
    { id: 'time', en: 'Time and Days', ur: 'وقت اور دن', art: 'clock', color: '#C9E4F6', items: [
      { key: 'time:clock', art: 'clock', label: 'Clock' }, { key: 'time:quiz', art: 'watch', label: 'What time is it?' },
      ...EVERYDAY.days.map(d => ({ key: `time:day:${d.id}`, art: null, label: d.en })),
      ...EVERYDAY.months.map(m => ({ key: `time:month:${m.id}`, art: null, label: m.en })),
      ...EVERYDAY.parts_of_day.map(p => ({ key: `time:part:${p.id}`, art: p.art, label: p.en }))] },
    { id: 'weather', en: 'Weather and Seasons', ur: 'موسم', art: 'umbrella', color: '#BFE3F7', items: [
      ...EVERYDAY.weather.map(w => ({ key: `weather:${w.id}`, art: w.art, label: w.en })),
      ...EVERYDAY.seasons.map(s => ({ key: `season:${s.id}`, art: s.art, label: s.en }))] },
    { id: 'opposites', en: 'Opposites', ur: 'الٹ', art: 'seesaw', color: '#D9CCF5', items: EVERYDAY.opposites.map(p => ({ key: `opposite:${p.id}`, art: p.a.art, label: `${p.a.en} and ${p.b.en}` })) },
    { id: 'maths', en: 'Adding and Taking Away', ur: 'جمع اور تفریق', art: 'sums', color: '#FFB3A8', items: [{ key: 'maths:add', art: 'sums', label: 'Adding' }, { key: 'maths:take', art: 'sums', label: 'Taking away' }] },
    { id: 'money', en: 'Money', ur: 'پیسے', art: 'coins', color: '#FFE7A8', items: [
      { key: 'money:coins', art: 'coins', label: 'Coins' }, { key: 'money:notes', art: 'coins', label: 'Notes' }, { key: 'money:game', art: 'coins', label: 'Count the money' }] },
    ...extra,
  ].filter(s => s.items.length)
}

export const done = (progress: Record<string, number>, key: string) => (progress[key] ?? 0) > 0
export const sectionDone = (progress: Record<string, number>, s: Section) => s.items.filter(i => done(progress, i.key)).length
