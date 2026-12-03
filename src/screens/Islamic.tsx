import { useEffect, useState } from 'react'
import Art from '../art'
import { playRecording, say, sayBi, sfx, stopVoice, type Lang } from '../audio'
import { ISLAMIC, type Dua } from '../data'
import { keys, recording, RECITER } from '../recitation'
import { useStore } from '../store'
import { Icon } from '../ui/icons'
import { BiLabel, Page, useReward } from '../ui/kit'

type Tab = 'duas' | 'kalimas' | 'pillars' | 'months' | 'manners'
const TABS: { id: Tab; en: string; ur: string }[] = [
  { id: 'duas', en: 'Duas', ur: 'دعائیں' },
  { id: 'kalimas', en: 'Kalimas', ur: 'کلمے' },
  { id: 'pillars', en: 'Pillars', ur: 'ارکان' },
  { id: 'months', en: 'Months', ur: 'اسلامی مہینے' },
  { id: 'manners', en: 'Manners', ur: 'آداب' },
]
const TINTS = ['#BFE8C8', '#FFE7A8', '#CFE3FF', '#FFD9C7', '#E3D7FF', '#C9F0E8']

export default function Islamic() {
  const [tab, setTab] = useState<Tab>('duas')
  const [open, setOpen] = useState<{ d: Dua; rec: string } | null>(null)
  const [mcat, setMcat] = useState<string | null>(null)
  const { settings, bumpProgress } = useStore()
  return (
    <Page title="My Deen" titleUr="میرا دین" bg="desert" back="/home">
      <div className="row" style={{ justifyContent: 'center', marginBottom: 16 }}>
        {TABS.map(t => <button key={t.id} className={`pill ${tab === t.id ? 'on' : ''}`} onClick={() => { sfx('tap'); setTab(t.id); setMcat(null) }}>{t.en} <span className="ur" style={{ fontSize: 15 }}>{t.ur}</span></button>)}
      </div>

      {(tab === 'duas' || tab === 'kalimas') && (
        <div className="grid big">
          {(tab === 'duas' ? ISLAMIC.duas : ISLAMIC.kalimas).map((d, k) => (
            <button key={d.id} className="tile pop-in" style={{ background: TINTS[k % TINTS.length], animationDelay: `${k * 30}ms` }}
              onClick={() => { sfx('pop'); bumpProgress(`dua:${d.id}`); setOpen({ d, rec: tab === 'kalimas' ? keys.kalima(k) : keys.dua(d.id) }); sayBi({ en: d.title_en, ur: d.title_ur }, settings.lang) }}>
              {d.art && <Art id={d.art} size={80} />}
              <BiLabel en={d.title_en} ur={d.title_ur} size={21} />
            </button>
          ))}
        </div>
      )}

      {tab === 'pillars' && (
        <div className="grid big">
          {ISLAMIC.pillars.map((p, k) => (
            <button key={p.en} className="tile pop-in" style={{ background: TINTS[k % TINTS.length] }}
              onClick={() => say(
                ...(settings.lang !== 'ur' ? [[p.en, 'en'], [p.explain_en ?? '', 'en']] as [string, Lang][] : []),
                ...(settings.lang !== 'en' ? [[p.ur, 'ur'], [p.explain_ur ?? '', 'ur']] as [string, Lang][] : []),
              )}>
              <span style={{ fontSize: 54, fontWeight: 800, lineHeight: 1, color: '#2E8B6A' }}>{k + 1}</span>
              <BiLabel en={p.en} ur={p.ur} size={24} />
              {settings.lang !== 'ur' && p.explain_en && <span style={{ fontSize: 16 }}>{p.explain_en}</span>}
            </button>
          ))}
        </div>
      )}

      {tab === 'months' && (
        <div className="grid">
          {ISLAMIC.months.map((m, k) => (
            <button key={m.en} className="tile pop-in" style={{ background: TINTS[k % TINTS.length], minHeight: 130 }} onClick={() => sayBi(m, settings.lang)}>
              <span style={{ fontSize: 34, fontWeight: 800, lineHeight: 1 }}>{k + 1}</span>
              <BiLabel en={m.en} ur={m.ur} size={21} />
            </button>
          ))}
        </div>
      )}

      {tab === 'manners' && !mcat && (
        <div className="grid big">
          {(ISLAMIC.manner_cats ?? []).map((c, k) => (
            <button key={c.id} className="tile pop-in" style={{ background: c.color, animationDelay: `${k * 30}ms` }}
              onClick={() => { sfx('pop'); setMcat(c.id); sayBi(c, settings.lang) }}>
              <Art id={c.art} size={90} />
              <BiLabel en={c.en} ur={c.ur} size={21} />
              <span style={{ fontSize: 15, opacity: .65 }}>{ISLAMIC.manners.filter(m => m.cat === c.id).length}</span>
            </button>
          ))}
        </div>
      )}

      {tab === 'manners' && mcat && (() => {
        const c = ISLAMIC.manner_cats?.find(x => x.id === mcat)
        const list = ISLAMIC.manners.filter(m => m.cat === mcat)
        return (
          <>
            <div className="row" style={{ justifyContent: 'center', marginBottom: 14 }}>
              <button className="pill" style={{ whiteSpace: 'nowrap' }} onClick={() => { sfx('tap'); setMcat(null) }}><Icon.back /> All manners</button>
              {c && <span className="pill on"><BiLabel en={c.en} ur={c.ur} size={18} /></span>}
            </div>
            <div className="grid big">
              {list.map((m, k) => (
                <button key={m.en} className="tile pop-in" style={{ background: TINTS[k % TINTS.length], animationDelay: `${k * 25}ms` }}
                  onClick={() => { bumpProgress(`manner:${m.id ?? m.en}`); sayBi(m, settings.lang) }}>
                  {m.art && <Art id={m.art} size={80} />}
                  <BiLabel en={m.en} ur={m.ur} size={20} />
                </button>
              ))}
            </div>
          </>
        )
      })()}

      {open && <DuaCard d={open.d} rec={open.rec} onClose={() => { stopVoice(); setOpen(null) }} />}
      <style>{`.arabic { font-family: 'Noto Naskh Arabic', serif; direction: rtl; line-height: 2; }`}</style>
    </Page>
  )
}

/* Duas that are words of the Quran: Al-Husary recites the full verse they come from (the dua is part of it). */
/* part: [from, to] in seconds inside the verse recording, used when the dua is the exact words the Qari reads
 * between two pauses (checked against Quran.com word timings), so the child hears only the dua. */
const QURAN_DUAS: Record<string, { ref: string; verses: [number, number][]; part?: [number, number] }> = {
  bismillah: { ref: 'Al-Fatiha 1:1', verses: [[1, 1]] },
  for_parents: { ref: 'Al-Isra 17:24', verses: [[17, 24]] },
  for_knowledge: { ref: 'Ta-Ha 20:114', verses: [[20, 114]] },
  travelling: { ref: 'Az-Zukhruf 43:13 to 14', verses: [[43, 13], [43, 14]] },
  alhamdulillah: { ref: 'An-Nahl 16:75', verses: [[16, 75]], part: [41.06, 44.1] },
}
async function playVerses(verses: [number, number][], part?: [number, number]) {
  for (const [n, a] of verses) {
    const src = recording(keys.ayah(n, a))
    if (!src || !(await playRecording(src, part?.[1], part?.[0]))) return
  }
}

function DuaCard({ d, rec, onClose }: { d: Dua; rec: string; onClose: () => void }) {
  const { settings } = useStore()
  const src = recording(rec)
  const reward = useReward()
  useEffect(() => () => stopVoice(), [])
  return (
    <div className="overlay" onClick={onClose}>
      <div className="card center pop-in" style={{ gap: 8, maxWidth: 760, maxHeight: '90vh', overflowY: 'auto' }} onClick={e => e.stopPropagation()}>
        <BiLabel en={d.title_en} ur={d.title_ur} size={26} />
        <p className="arabic" style={{ fontSize: 'clamp(26px, 4vw, 38px)', margin: 0, color: '#1E6B52' }}>{d.arabic}</p>
        <p style={{ fontSize: 18, fontStyle: 'italic', margin: 0, opacity: .8 }}>{d.roman}</p>
        {settings.lang !== 'ur' && <p style={{ fontSize: 22, fontWeight: 700, margin: 0 }}>{d.en}</p>}
        {settings.lang !== 'en' && <p className="ur" style={{ fontSize: 22, margin: 0 }}>{d.ur}</p>}
        <div className="row" style={{ justifyContent: 'center', marginTop: 6 }}>
          {src && <button className="btn mint" onClick={() => playRecording(src)}><Icon.speaker /> Listen to the recitation</button>}
          {!src && QURAN_DUAS[d.id] && <button className="btn mint" onClick={() => playVerses(QURAN_DUAS[d.id].verses, QURAN_DUAS[d.id].part)}><Icon.speaker /> {QURAN_DUAS[d.id].part ? 'Listen to the recitation' : 'Listen to the Quran verse'}</button>}
          <button className="btn sky" onClick={() => sayBi(d, settings.lang)}><Icon.speaker /> Meaning</button>
          <button className="btn" onClick={() => { reward.correct('dua', { big: true }); onClose() }}><Icon.check /> I learned it</button>
        </div>
        {!src && QURAN_DUAS[d.id] && (
          <p style={{ fontSize: 13, opacity: .7, margin: 0, textAlign: 'center' }}>
            This dua is from the Quran ({QURAN_DUAS[d.id].ref}). {d.id === 'bismillah' || QURAN_DUAS[d.id].part ? 'Recited' : 'The whole verse is recited'} by {RECITER.name}. The first listen needs the internet.
          </p>
        )}
        <p style={{ fontSize: 13, opacity: .6, margin: 0 }}>Recite the Arabic with your parents</p>
        <p style={{ fontSize: 12, opacity: .55, margin: 0 }}>Parents: this Arabic text is waiting to be checked by a scholar</p>
      </div>
    </div>
  )
}

