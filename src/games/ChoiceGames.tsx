import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import Art from '../art'
import { animalSound, playAnimal } from '../animalSounds'
import { AnimalPic } from '../animalPhotos'
import { say, sayBi, type Lang } from '../audio'
import { allItems, COLOURS, NUMBERS, PHONICS, QAIDA, sample, SHAPES, shuffle, WORLD } from '../data'
import { useStore } from '../store'
import { BiLabel, useInstruction, useReward } from '../ui/kit'
import { Icon } from '../ui/icons'
import { ShapeSvg } from '../screens/ColoursShapes'
import { urDigits } from '../screens/Numbers'
import { ChoiceCard, GameShell, optionCount, useBand, useRounds } from './common'

const ROUNDS = 5

type Q = { key: string; prompt: () => void; promptView: React.ReactNode; choices: { id: string; view: React.ReactNode; say?: () => void }[]; answer: string }

/** Generic "listen or look, then choose" game used by several game types. */
function ChoiceGame({ title, titleUr, bg, activity, make }: { title: string; titleUr: string; bg: string; activity: string; make: (n: number, round: number) => Q | null }) {
  const band = useBand()
  const r = useRounds(ROUNDS)
  const reward = useReward()
  const qs = useMemo(() => Array.from({ length: ROUNDS }, (_, k) => make(optionCount(band), k)).filter(Boolean) as Q[], [r.seed, band]) // eslint-disable-line react-hooks/exhaustive-deps
  const q = qs[r.round]
  const [marks, setMarks] = useState<Record<string, 'right' | 'wrong'>>({})
  const [locked, setLocked] = useState(false)

  useEffect(() => {
    setMarks({}); setLocked(false)
    if (q) { const t = window.setTimeout(q.prompt, 350); return () => window.clearTimeout(t) }
  }, [q])
  useEffect(() => { if (r.finished) reward.finish(activity) }, [r.finished]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <GameShell title={title} titleUr={titleUr} bg={bg} rounds={ROUNDS} round={r.round} finished={r.finished || !q} onRestart={r.restart}>
      {q && (
        <div className="center" style={{ gap: 18 }}>
          <button className="card center pop-in" key={q.key} onClick={q.prompt} style={{ gap: 6, padding: '14px 26px' }}>
            {q.promptView}
            <span className="row" style={{ gap: 6, fontSize: 17, opacity: .7 }}><span style={{ width: 24 }}><Icon.speaker /></span> tap to hear again</span>
          </button>
          <div className="row" style={{ justifyContent: 'center', gap: 16 }}>
            {q.choices.map(c => (
              <ChoiceCard key={c.id} state={marks[c.id] ?? null} onClick={() => {
                if (locked) return
                c.say?.()
                if (c.id === q.answer) {
                  setLocked(true)
                  setMarks(m => ({ ...m, [c.id]: 'right' }))
                  reward.correct(activity, { speak: !c.say })
                  window.setTimeout(r.next, 1500)
                } else {
                  setMarks(m => ({ ...m, [c.id]: 'wrong' }))
                  reward.tryAgain(!c.say)
                }
              }}>{c.view}</ChoiceCard>
            ))}
          </div>
        </div>
      )}
    </GameShell>
  )
}

/* ---------------- Find the picture ---------------- */
export function FindGame() {
  const [sp] = useSearchParams()
  const cat = sp.get('cat')
  const { settings } = useStore()
  const ins = useInstruction()
  const pool = (cat ? WORLD.find(c => c.id === cat)?.items.filter(i => i.art).map(i => ({ ...i, cat })) : null) ?? allItems()
  return (
    <ChoiceGame title="Find it" titleUr="تلاش کریں" bg="grass" activity="game:find" make={n => {
      if (pool.length < n) return null
      const ch = sample(pool, n)
      const ans = ch[0]
      return {
        key: ans.id + Math.random(),
        answer: ans.id,
        prompt: () => ins('find', ans),
        promptView: <BiLabel en={`Find the ${ans.en}`} ur={`${ans.ur} تلاش کریں`} size={30} />,
        choices: shuffle(ch).map(c => ({ id: c.id, view: <AnimalPic id={c.id} art={c.art} size={120} />, say: () => sayBi(c, settings.lang) })),
      }
    }} />
  )
}

/* ---------------- Animal sounds ---------------- */
export function SoundsGame() {
  // Real recorded animal voices where we have them; otherwise the spoken sound word.
  const real = allItems().filter(i => animalSound(i.id))
  const useReal = real.length >= 4
  const pool = useReal ? real : allItems().filter(i => i.sound_en)
  return (
    <ChoiceGame title={useReal ? 'Who makes this sound?' : 'Who says that?'} titleUr="یہ کون بولتا ہے؟" bg="farm" activity="game:sounds" make={n => {
      if (pool.length < n) return null
      const ch = sample(pool, n)
      const ans = ch[0]
      return {
        key: ans.id + Math.random(), answer: ans.id,
        prompt: useReal ? () => playAnimal(ans.id) : () => say([`Who says ${ans.sound_en}?`, 'en']),
        promptView: useReal
          ? <span style={{ fontSize: 30, fontWeight: 800 }}>Listen. Who makes this sound?</span>
          : <span style={{ fontSize: 34, fontWeight: 800 }}>Who says "{ans.sound_en}"?</span>,
        choices: shuffle(ch).map(c => ({ id: c.id, view: <AnimalPic id={c.id} art={c.art} size={120} />, say: () => say([c.en, 'en']) })),
      }
    }} />
  )
}

/* ---------------- Counting ---------------- */
export function CountGame() {
  const band = useBand()
  const { settings } = useStore()
  const max = band === 'little' ? 5 : band === 'explorer' ? 10 : 15
  const arts = ['apple', 'star', 'fish', 'duck', 'balloon', 'butterfly', 'car', 'flower', 'banana', 'bee']
  return (
    <ChoiceGame title="Count" titleUr="گنیں" bg="sky" activity="game:count" make={n => {
      const k = 1 + Math.floor(Math.random() * max)
      const art = arts[Math.floor(Math.random() * arts.length)]
      const opts = new Set([k])
      while (opts.size < n) opts.add(Math.max(1, Math.min(max + 2, k + Math.floor(Math.random() * 7) - 3)))
      const nw = (x: number) => NUMBERS.find(w => w.n === x)
      return {
        key: `${k}-${art}-${Math.random()}`, answer: String(k),
        prompt: () => say(...(settings.lang === 'ur' ? [['کتنے ہیں؟', 'ur'] as [string, Lang]] : [['How many?', 'en'] as [string, Lang]])),
        promptView: (
          <div className="center" style={{ gap: 6 }}>
            <span style={{ fontSize: 30, fontWeight: 800 }}>How many? <span className="ur" style={{ fontSize: 22 }}>کتنے ہیں؟</span></span>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 4, maxWidth: 460 }}>
              {Array.from({ length: k }, (_, i) => <Art key={i} id={art} size={k > 8 ? 50 : 66} />)}
            </div>
          </div>
        ),
        choices: shuffle([...opts]).map(x => ({
          id: String(x),
          view: <span style={{ fontSize: 60, fontWeight: 800 }}>{x}{settings.lang !== 'en' && <span className="ur" style={{ fontSize: 30, display: 'block', lineHeight: 1.4 }}>{urDigits(x)}</span>}</span>,
          say: () => { const w = nw(x); if (w) sayBi(w, settings.lang) },
        })),
      }
    }} />
  )
}

/* ---------------- Colours ---------------- */
export function ColoursGame() {
  const { settings } = useStore()
  return (
    <ChoiceGame title="Colours" titleUr="رنگ" bg="candy" activity="game:colours" make={n => {
      if (COLOURS.length < n) return null
      const ch = sample(COLOURS.filter(c => c.id !== 'white'), n + 1).slice(0, n + 1 > 4 ? n + 1 : n)
      const ans = ch[0]
      return {
        key: ans.id + Math.random(), answer: ans.id,
        prompt: () => sayBi({ en: `Find ${ans.en}`, ur: `${ans.ur} رنگ تلاش کریں` }, settings.lang),
        promptView: <BiLabel en={`Find ${ans.en}`} ur={`${ans.ur} رنگ`} size={32} />,
        choices: shuffle(ch).map(c => ({
          id: c.id,
          view: <svg viewBox="0 0 100 100" width="110" height="110"><circle cx="50" cy="50" r="40" fill={c.hex} stroke="#2B3550" strokeWidth="4" /></svg>,
          say: () => sayBi(c, settings.lang),
        })),
      }
    }} />
  )
}

/* ---------------- Shapes ---------------- */
export function ShapesGame() {
  const { settings } = useStore()
  const tints = ['#FFD966', '#7EC8F2', '#FF8A80', '#8FDCC2', '#C7B3F5', '#FFC9A8']
  return (
    <ChoiceGame title="Shapes" titleUr="شکلیں" bg="candy" activity="game:shapes" make={n => {
      if (SHAPES.length < n) return null
      const ch = sample(SHAPES, n)
      const ans = ch[0]
      return {
        key: ans.id + Math.random(), answer: ans.id,
        prompt: () => sayBi({ en: `Find the ${ans.en}`, ur: `${ans.ur} تلاش کریں` }, settings.lang),
        promptView: <BiLabel en={`Find the ${ans.en}`} ur={ans.ur} size={32} />,
        choices: shuffle(ch).map((c, k) => ({ id: c.id, view: <ShapeSvg id={c.id} color={tints[k % tints.length]} size={110} />, say: () => sayBi(c, settings.lang) })),
      }
    }} />
  )
}

/* ---------------- Odd one out ---------------- */
export function OddGame() {
  const cats = WORLD.filter(c => c.items.filter(i => i.art).length >= 4)
  const { settings } = useStore()
  return (
    <ChoiceGame title="Odd one out" titleUr="کون سا مختلف ہے؟" bg="forest" activity="game:odd" make={n => {
      if (cats.length < 2) return null
      const [a, b] = sample(cats, 2)
      const same = sample(a.items.filter(i => i.art), Math.max(2, n))
      const odd = sample(b.items.filter(i => i.art), 1)[0]
      return {
        key: odd.id + Math.random(), answer: odd.id,
        prompt: () => sayBi({ en: 'Which one is different?', ur: 'کون سا مختلف ہے؟' }, settings.lang),
        promptView: <BiLabel en="Which one is different?" ur="کون سا مختلف ہے؟" size={30} />,
        choices: shuffle([...same, odd]).map(c => ({ id: c.id, view: <Art id={c.art} size={110} />, say: () => sayBi(c, settings.lang) })),
      }
    }} />
  )
}

/* ---------------- Shadows ---------------- */
export function ShadowGame() {
  const pool = allItems()
  const { settings } = useStore()
  return (
    <ChoiceGame title="Shadows" titleUr="سایہ" bg="sky" activity="game:shadow" make={n => {
      if (pool.length < n) return null
      const ch = sample(pool, n)
      const ans = ch[0]
      return {
        key: ans.id + Math.random(), answer: ans.id,
        prompt: () => sayBi({ en: 'Whose shadow is this?', ur: 'یہ کس کا سایہ ہے؟' }, settings.lang),
        promptView: <div className="center"><Art id={ans.art} size={150} style={{ filter: 'brightness(0) opacity(.75)' }} /><BiLabel en="Whose shadow is this?" ur="یہ کس کا سایہ ہے؟" size={24} /></div>,
        choices: shuffle(ch).map(c => ({ id: c.id, view: <Art id={c.art} size={110} />, say: () => sayBi(c, settings.lang) })),
      }
    }} />
  )
}

/* ---------------- Letter to picture (English and Urdu) ---------------- */
export function LettersGame() {
  return (
    <ChoiceGame title="Letter match" titleUr="حرف ملائیں" bg="school" activity="game:letters" make={n => {
      const withArt = PHONICS.filter(p => p.words.some(w => w.art))
      if (withArt.length < n) return null
      const ch = sample(withArt, n)
      const ans = ch[0]
      return {
        key: ans.letter + Math.random(), answer: ans.letter,
        prompt: () => say([ans.say_en, 'en']),
        promptView: <span style={{ fontSize: 110, fontWeight: 800, lineHeight: 1, color: '#C2414B' }}>{ans.upper}{ans.lower}</span>,
        choices: shuffle(ch).map(c => {
          const w = c.words.find(x => x.art)!
          return { id: c.letter, view: <Art id={w.art} size={110} />, say: () => say([w.en, 'en']) }
        }),
      }
    }} />
  )
}

export function QaidaGame() {
  return (
    <ChoiceGame title="Haroof match" titleUr="حروف ملائیں" bg="grass" activity="game:qaida" make={n => {
      const withArt = QAIDA.filter(q => q.word.art)
      if (withArt.length < n) return null
      const ch = sample(withArt, n)
      const ans = ch[0]
      return {
        key: ans.ch + Math.random(), answer: ans.ch,
        prompt: () => say([ans.say_ur, 'ur']),
        promptView: <span className="ur" style={{ fontSize: 100, lineHeight: 1.7, color: '#2E8B6A' }}>{ans.ch}</span>,
        choices: shuffle(ch).map(c => ({ id: c.ch, view: <Art id={c.word.art} size={110} />, say: () => say([c.word.ur, 'ur']) })),
      }
    }} />
  )
}
