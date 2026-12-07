import { useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { playRecording, sayBi, sfx, stopVoice } from '../audio'
import { QURAN } from '../data'
import { keys, RECITER, recording } from '../recitation'
import { useStore } from '../store'
import { Icon } from '../ui/icons'
import { BiLabel, Page } from '../ui/kit'

/* Arabic letters, Noorani Qaida lessons and Juz Amma.
 * Every Arabic sound comes only from a real Qari recording (src/recitation). Until one is added, the text is shown
 * without sound and the child is asked to read with a parent or teacher. */

// Noorani Qaida order, with the names children learn in Pakistan.
export const LETTERS: [string, string][] = [
  ['ا', 'Alif'], ['ب', 'Baa'], ['ت', 'Taa'], ['ث', 'Thaa'], ['ج', 'Jeem'], ['ح', 'Haa'], ['خ', 'Khaa'], ['د', 'Daal'],
  ['ذ', 'Dhaal'], ['ر', 'Raa'], ['ز', 'Zaa'], ['س', 'Seen'], ['ش', 'Sheen'], ['ص', 'Saad'], ['ض', 'Daad'], ['ط', 'Taa (heavy)'],
  ['ظ', 'Zhaa'], ['ع', 'Ain'], ['غ', 'Ghain'], ['ف', 'Faa'], ['ق', 'Qaaf'], ['ك', 'Kaaf'], ['ل', 'Laam'], ['م', 'Meem'],
  ['ن', 'Noon'], ['و', 'Waaw'], ['ه', 'Haa (light)'], ['ء', 'Hamzah'], ['ي', 'Yaa'],
]
const NON_JOIN = new Set(['ا', 'د', 'ذ', 'ر', 'ز', 'و', 'ء'])
const FATHA = 'َ', KASRA = 'ِ', DAMMA = 'ُ', SUKUN = 'ْ', SHADDA = 'ّ'
const FATHATAN = 'ً', KASRATAN = 'ٍ', DAMMATAN = 'ٌ', ZWJ = '‍'
const ALIF_HAMZA = 'أ'
// letters that take harakat in drills: alif is written with its hamza, the lone hamza is left out
const BASE = LETTERS.map(([l]) => l).filter(l => l !== 'ء').map(l => (l === 'ا' ? ALIF_HAMZA : l))
const CONS = BASE.filter(l => l !== ALIF_HAMZA)

type Lesson = { id: string; en: string; ur: string; cells: string[]; cols?: number }
export const QAIDA: Lesson[] = [
  { id: 'letters', en: 'Single letters', ur: 'حروفِ مفردات', cells: LETTERS.map(([l]) => l) },
  {
    id: 'forms', en: 'Joined letters', ur: 'حروفِ مرکبات', cols: 4,
    cells: LETTERS.filter(([l]) => l !== 'ء').flatMap(([l]) => NON_JOIN.has(l) ? [l, ZWJ + l, '', ''] : [l, l + ZWJ, ZWJ + l + ZWJ, ZWJ + l]),
  },
  { id: 'fatha', en: 'Zabar (fathah)', ur: 'زبر', cells: BASE.map(l => l + FATHA) },
  { id: 'kasra', en: 'Zer (kasrah)', ur: 'زیر', cells: BASE.map(l => (l === ALIF_HAMZA ? 'إ' : l) + KASRA) },
  { id: 'damma', en: 'Pesh (dammah)', ur: 'پیش', cells: BASE.map(l => l + DAMMA) },
  { id: 'harakat', en: 'Zabar, zer, pesh together', ur: 'حرکات', cols: 3, cells: BASE.flatMap(l => [l + FATHA, (l === ALIF_HAMZA ? 'إ' : l) + KASRA, l + DAMMA]) },
  { id: 'tanween', en: 'Tanween', ur: 'تنوین', cols: 3, cells: CONS.flatMap(l => [l + FATHATAN + 'ا', l + KASRATAN, l + DAMMATAN]) },
  { id: 'sukoon', en: 'Jazm (sukoon)', ur: 'جزم', cols: 3, cells: CONS.flatMap(l => [ALIF_HAMZA + FATHA + l + SUKUN, 'إ' + KASRA + l + SUKUN, ALIF_HAMZA + DAMMA + l + SUKUN]) },
  { id: 'shadda', en: 'Shad (shaddah)', ur: 'تشدید', cols: 3, cells: CONS.flatMap(l => [ALIF_HAMZA + FATHA + l + SHADDA + FATHA, ALIF_HAMZA + FATHA + l + SHADDA + KASRA, ALIF_HAMZA + FATHA + l + SHADDA + DAMMA]) },
  { id: 'madd', en: 'Long sounds (madd)', ur: 'حروفِ مدہ', cols: 3, cells: CONS.map(l => l).flatMap(l => [l + FATHA + 'ا', l + KASRA + 'ي', l + DAMMA + 'و']) },
]

/* Letters the Qari recites on their own at the start of a surah (Sad 38:1, Qaf 50:1, Al-Qalam 68:1): the verse
 * recording opens with the letter name and he then pauses for about five seconds, so playing from the start to
 * inside that pause gives only the letter. Other letters wait for a Qari recording in src/recitation. */
const LETTER_CLIPS: Record<string, { v: [number, number]; to: number; ref: string }> = {
  'ص': { v: [38, 1], to: 5.3, ref: 'Sad 38:1' },
  'ق': { v: [50, 1], to: 5.55, ref: 'Qaf 50:1' },
  'ن': { v: [68, 1], to: 5.3, ref: 'Al-Qalam 68:1' },
}
const letterSound = (text: string): (() => Promise<boolean>) | undefined => {
  const c = LETTER_CLIPS[text]
  const src = c && recording(keys.ayah(c.v[0], c.v[1]))
  return src ? () => playRecording(src, c.to, undefined, false) : undefined
}

const AR_DIGITS = '٠١٢٣٤٥٦٧٨٩'
export const arNum = (n: number) => String(n).replace(/\d/g, d => AR_DIGITS[+d])
const ORDER = [1, ...Array.from({ length: 37 }, (_, i) => 114 - i)]

type Tab = 'letters' | 'qaida' | 'surahs'

function Note() {
  return (
    <p style={{ fontSize: 14, opacity: .65, textAlign: 'center', margin: '10px 0 0' }}>
      Read the Arabic with a parent or teacher. Sound plays only from a real Qari recording.
    </p>
  )
}

export default function Arabic() {
  const { settings } = useStore()
  const nav = useNavigate()
  const [tab, setTab] = useState<Tab>('letters')
  const [lesson, setLesson] = useState<Lesson | null>(null)
  const [big, setBig] = useState<{ text: string; name?: string; play?: () => Promise<boolean>; ref?: string } | null>(null)
  useEffect(() => () => stopVoice(), [])

  const tap = (text: string, rec: string, name?: string) => {
    sfx('pop')
    // a Qari recording added for this cell wins; otherwise a letter the Qari recites alone in the Quran
    const src = recording(rec)
    const play = src ? () => playRecording(src) : letterSound(text)
    setBig({ text, name, play, ref: !src ? LETTER_CLIPS[text]?.ref : undefined })
    play?.()
  }

  return (
    <Page title="Quran and Arabic" titleUr="قرآن اور عربی" bg="home" back="/home">
      <div className="row" style={{ justifyContent: 'center', marginBottom: 14 }}>
        {([['letters', 'Arabic letters', 'عربی حروف'], ['qaida', 'Noorani Qaida', 'نورانی قاعدہ'], ['surahs', 'Surahs', 'سورتیں']] as const).map(([id, en, ur]) => (
          <button key={id} className={`pill ${tab === id ? 'on' : ''}`} onClick={() => { sfx('tap'); setTab(id); setLesson(null); sayBi({ en, ur }, settings.lang) }}>
            {settings.lang !== 'ur' && en} {settings.lang !== 'en' && <span className="ur" style={{ fontSize: settings.lang === 'ur' ? 19 : 15 }}>{ur}</span>}
          </button>
        ))}
      </div>

      {tab === 'letters' && (
        <>
          <div className="ar-grid" dir="rtl">
            {LETTERS.map(([l, name], i) => (
              <button key={l} className="tile ar-tile" onClick={() => tap(l, keys.letter(i), name)}>
                <span className="arabic ar-letter">{l}</span>
                <span style={{ fontSize: 15, fontWeight: 800 }} dir="ltr">{name}</span>
              </button>
            ))}
          </div>
          <Note />
        </>
      )}

      {tab === 'qaida' && !lesson && (
        <>
          <div className="grid big">
            {QAIDA.map((q, i) => (
              <button key={q.id} className="tile" style={{ background: ['#BFE8C8', '#FFE7A8', '#C9E4F6', '#F5C3E0', '#D9CCF5'][i % 5] }}
                onClick={() => { sfx('pop'); setLesson(q); sayBi(q, settings.lang) }}>
                <span style={{ fontSize: 16, fontWeight: 800, opacity: .6 }}>Lesson {i + 1}</span>
                <span className="arabic" style={{ fontSize: 40, lineHeight: 1.6 }}>{q.cells.filter(Boolean).slice(0, 3).join(' ')}</span>
                <BiLabel en={q.en} ur={q.ur} size={19} />
              </button>
            ))}
          </div>
          <Note />
        </>
      )}

      {tab === 'qaida' && lesson && (
        <>
          <div className="row" style={{ justifyContent: 'center', marginBottom: 12 }}>
            <button className="pill" style={{ whiteSpace: 'nowrap' }} onClick={() => { sfx('tap'); setLesson(null) }}><Icon.back /> All lessons</button>
            <span className="pill on"><BiLabel en={lesson.en} ur={lesson.ur} size={18} /></span>
          </div>
          <div className="card" style={{ padding: 12 }}>
            <div dir="rtl" style={{ display: 'grid', gap: 8, gridTemplateColumns: `repeat(${lesson.cols ?? 6}, minmax(0, 1fr))` }}>
              {lesson.cells.map((c, i) => c
                ? <button key={i} className="ar-cell arabic" onClick={() => tap(c, keys.qaida(lesson.id, i))}>{c}</button>
                : <span key={i} />)}
            </div>
          </div>
          <Note />
        </>
      )}

      {tab === 'surahs' && (
        <>
          <div className="grid">
            {ORDER.map(n => QURAN.surahs.find(s => s.n === n)).filter(Boolean).map(s => (
              <button key={s!.n} className="tile" style={{ background: '#E8F5EC' }} onClick={() => { sfx('pop'); nav(`/quran/${s!.n}`) }}>
                <span style={{ fontSize: 15, fontWeight: 800, opacity: .6 }}>{s!.n}</span>
                <span className="arabic" style={{ fontSize: 30, lineHeight: 1.7, color: '#1E6B52' }}>{s!.name_ar}</span>
                <span style={{ fontSize: 17, fontWeight: 800 }}>{s!.name_en}</span>
                <span style={{ fontSize: 13, opacity: .7 }}>{s!.meaning_en}</span>
              </button>
            ))}
          </div>
          <p style={{ fontSize: 12, opacity: .6, textAlign: 'center', marginTop: 12 }}>{QURAN.source}</p>
        </>
      )}

      {big && (
        <div className="overlay" onClick={() => { stopVoice(); setBig(null) }}>
          <div className="card center pop-in" style={{ gap: 8, minWidth: 260 }} onClick={e => e.stopPropagation()}>
            <span className="arabic" style={{ fontSize: 'clamp(90px, 22vw, 170px)', lineHeight: 1.5, color: '#1E6B52' }}>{big.text}</span>
            {big.name && <span style={{ fontSize: 30, fontWeight: 800 }}>{big.name}</span>}
            {big.ref && <span style={{ fontSize: 14, opacity: .7, maxWidth: 320, textAlign: 'center' }}>Recited by {RECITER.name}, from the Quran ({big.ref})</span>}
            {!big.play && <span style={{ fontSize: 15, opacity: .7, maxWidth: 300, textAlign: 'center' }}>Read this with your parent or teacher. Its Qari recording has not been added yet</span>}
            <div className="row" style={{ justifyContent: 'center' }}>
              {big.play && <button className="btn mint" onClick={() => big.play!()}><Icon.speaker /> Listen</button>}
              <button className="btn" onClick={() => { stopVoice(); setBig(null) }}>Done</button>
            </div>
          </div>
        </div>
      )}
      <style>{ARABIC_CSS}</style>
    </Page>
  )
}

const ARABIC_CSS = `
.arabic { font-family: 'Noto Naskh Arabic', 'Amiri', 'Traditional Arabic', 'Arabic Typesetting', serif; direction: rtl; }
.ar-grid { display: grid; gap: 10px; grid-template-columns: repeat(auto-fill, minmax(108px, 1fr)); }
.ar-tile { background: #FFF8EC; padding: 8px 4px; }
.ar-letter { font-size: 60px; line-height: 1.5; color: #1E6B52; }
.ar-cell { font-size: clamp(30px, 6vw, 46px); line-height: 1.7; background: #FFF8EC; border: 3px solid #2B3550; border-radius: 16px; color: #1E6B52; cursor: pointer; padding: 0 4px; min-height: 76px; }
.ar-cell:active { transform: scale(.96); }
.ayah { font-size: clamp(30px, 5vw, 44px); line-height: 2.1; color: #1E3D33; margin: 0; padding: 6px 12px; border-radius: 18px; transition: background .3s; }
.ayah.on { background: #FFF1B8; }
.ayah-no { display: inline-grid; place-items: center; min-width: 1.5em; height: 1.5em; margin: 0 .25em; border: 2px solid #1E6B52; border-radius: 50%; font-size: .55em; vertical-align: middle; color: #1E6B52; }
`

/** One surah: verses in Arabic with the meaning, recited from the Qari recording verse by verse when available. */
export function SurahReader() {
  const { n = '1' } = useParams()
  const s = QURAN.surahs.find(x => x.n === +n)
  const { settings, bumpProgress } = useStore()
  const [cur, setCur] = useState(-1)
  const [playing, setPlaying] = useState(false)
  const run = useRef(0)
  useEffect(() => () => { run.current++; stopVoice() }, [])
  useEffect(() => { if (s) bumpProgress(`quran:${s.n}`) }, [s?.n]) // eslint-disable-line react-hooks/exhaustive-deps
  if (!s) return <Page title="Surah" back="/arabic"><div className="card">Not found.</div></Page>

  // a whole-surah file is only used when one was added locally; otherwise verse by verse
  const whole = recording(keys.surah(s.n))
  const perAyah = s.ayahs.every(a => recording(keys.ayah(s.n, a.n)))
  const canPlay = !!whole || perAyah

  const play = async () => {
    const my = ++run.current
    setPlaying(true)
    if (whole) {
      setCur(-1)
      await playRecording(whole)
    } else {
      if (s.bismillah && recording(keys.bismillah())) {
        setCur(-1)
        if (!(await playRecording(recording(keys.bismillah())!)) || my !== run.current) return
      }
      for (let i = 0; i < s.ayahs.length; i++) {
        if (my !== run.current) return
        setCur(i)
        document.getElementById(`ayah-${i}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
        if (!(await playRecording(recording(keys.ayah(s.n, s.ayahs[i].n))!))) break
      }
    }
    if (my === run.current) { setPlaying(false); setCur(-1) }
  }
  const stop = () => { run.current++; stopVoice(); setPlaying(false); setCur(-1) }

  return (
    <Page title={s.name_en} titleUr={s.name_ar} bg="home" back="/arabic">
      <div className="card" style={{ maxWidth: 860, margin: '0 auto', display: 'grid', gap: 6 }}>
        <div className="center" style={{ gap: 2 }}>
          <span className="arabic" style={{ fontSize: 44, lineHeight: 1.6, color: '#1E6B52' }}>{s.name_ar}</span>
          <span style={{ fontWeight: 800 }}>{s.name_en}: {s.meaning_en} ({s.count} verses)</span>
          <div className="row" style={{ justifyContent: 'center', marginTop: 6 }}>
            {canPlay && !playing && <button className="btn mint" onClick={play}><Icon.play /> Listen to the recitation</button>}
            {playing && <button className="btn white" onClick={stop}><Icon.pause /> Stop</button>}
          </div>
          {!canPlay && <span style={{ fontSize: 14, opacity: .65 }}>Read with a parent or teacher. The Qari recording for this surah has not been added yet.</span>}
          {canPlay && <span style={{ fontSize: 13, opacity: .65 }}>Recitation: {RECITER.name}, from {RECITER.source}. The first listen needs the internet.</span>}
        </div>
        {s.bismillah && <p className="arabic ayah" style={{ textAlign: 'center' }}>{QURAN.bismillah}</p>}
        {s.ayahs.map((a, i) => (
          <div key={a.n} id={`ayah-${i}`} style={{ borderTop: '2px dashed #E3E0D6', paddingTop: 6 }}>
            <p className={`arabic ayah ${cur === i ? 'on' : ''}`}>{a.ar}<span className="ayah-no">{arNum(a.n)}</span></p>
            {settings.lang !== 'ur' && <p style={{ fontSize: 17, margin: '2px 8px', opacity: .85 }}>{a.n}. {a.en}</p>}
            {settings.lang !== 'en' && <p className="ur" style={{ fontSize: 18, margin: '2px 8px', opacity: .85 }}>{a.ur}</p>}
          </div>
        ))}
        <p style={{ fontSize: 12, opacity: .6, textAlign: 'center' }}>{QURAN.source}</p>
      </div>
      <style>{ARABIC_CSS}</style>
    </Page>
  )
}
