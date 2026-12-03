import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Art from '../art'
import Avatar from '../ui/Avatar'
import { sayBi, sfx } from '../audio'
import { PHRASES } from '../data'
import Noor from '../noor/Noor'
import { useStore } from '../store'
import { BiLabel } from '../ui/kit'
import { Icon } from '../ui/icons'
import Scene from '../ui/Scene'
import ParentGate from '../ui/ParentGate'
import ProfileForm from '../ui/ProfileForm'
import SettingsPanel from '../ui/SettingsPanel'
import { BANDS, streakOf, today } from '../store'

type Area = { to: string; en: string; ur: string; art: string; color: string; islamic?: boolean; big?: boolean; only?: 'en' | 'ur' }

export const AREAS: Area[] = [
  { to: '/songs', en: 'Songs', ur: 'گیت', art: 'star', color: '#FFD966', big: true },
  { to: '/abc', en: 'ABC', ur: 'انگریزی حروف', art: 'apple', color: '#FF8A80', big: true, only: 'en' },
  { to: '/qaida', en: 'Urdu Qaida', ur: 'اردو قاعدہ', art: 'book', color: '#8FDCC2', big: true, only: 'ur' },
  { to: '/urdu-reading', en: 'Urdu Reading', ur: 'اردو پڑھنا', art: 'urdu_book', color: '#FFD9A8', only: 'ur' },
  { to: '/numbers', en: 'Numbers', ur: 'گنتی', art: 'balloon', color: '#7EC8F2' },
  { to: '/maths', en: 'Adding and Taking Away', ur: 'جمع اور تفریق', art: 'sums', color: '#FFB3A8' },
  { to: '/money', en: 'Money', ur: 'پیسے', art: 'coins', color: '#FFE7A8' },
  { to: '/time', en: 'Time and Days', ur: 'وقت اور دن', art: 'clock', color: '#C9E4F6' },
  { to: '/weather', en: 'Weather and Seasons', ur: 'موسم', art: 'umbrella', color: '#BFE3F7' },
  { to: '/opposites', en: 'Opposites', ur: 'الٹ', art: 'seesaw', color: '#D9CCF5' },
  { to: '/world', en: 'My World', ur: 'میری دنیا', art: 'elephant', color: '#C7B3F5' },
  { to: '/colours-shapes', en: 'Colours and Shapes', ur: 'رنگ اور شکلیں', art: 'rainbow', color: '#FFC9A8' },
  { to: '/games', en: 'Games', ur: 'کھیل', art: 'ball', color: '#7ED67A' },
  { to: '/stories', en: 'Stories', ur: 'کہانیاں', art: 'moon', color: '#A9B8F5' },
  { to: '/poems', en: 'Poems', ur: 'نظمیں', art: 'butterfly', color: '#F5C3E0' },
  { to: '/computers', en: 'Computers', ur: 'کمپیوٹر', art: 'it_laptop', color: '#BFE3F7' },
  { to: '/colouring', en: 'Colouring', ur: 'رنگ بھریں', art: 'pencil', color: '#FFE08A' },
  { to: '/library', en: 'My Library', ur: 'میری لائبریری', art: 'book', color: '#D9CCF5' },
  { to: '/music', en: 'Music', ur: 'موسیقی', art: 'drum', color: '#FFB3C7' },
  { to: '/habits', en: 'Good Habits', ur: 'اچھی عادتیں', art: 'toothbrush', color: '#B5E8F7' },
  { to: '/islamic', en: 'My Deen', ur: 'میرا دین', art: 'mosque', color: '#BFE8C8', islamic: true },
  { to: '/arabic', en: 'Quran and Arabic', ur: 'قرآن اور عربی', art: 'rehal', color: '#CDEBD5', islamic: true },
  { to: '/stickers', en: 'Sticker Book', ur: 'اسٹیکر کتاب', art: 'gift', color: '#F5C3A8' },
]

export default function Home() {
  const nav = useNavigate()
  const { profile, settings, setSettings } = useStore()
  const [card, setCard] = useState<null | 'view' | 'gate' | 'edit'>(null)
  useEffect(() => {
    const t = window.setTimeout(() => sayBi(PHRASES.noor.welcome_back ?? { en: 'What shall we learn today?', ur: 'آج ہم کیا سیکھیں؟' }, settings.lang), 400)
    return () => window.clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const areas = AREAS.filter(a => (!a.islamic || settings.islamic) && (!a.only || settings.lang === 'both' || settings.lang === a.only))
  return (
    <div className="page" style={{ paddingTop: 20 }}>
      <Scene bg="grass" />
      <main className="page-inner">
        <div className="row" style={{ justifyContent: 'space-between', flexWrap: 'nowrap', marginBottom: 10 }}>
          <button className="row" style={{ flexWrap: 'nowrap', gap: 4 }} onClick={() => { sfx('pop'); setCard('view') }} aria-label="My profile">
            {profile && <Avatar p={profile} size={64} />}
            <div style={{ textAlign: 'left' }}>
              <div style={{ fontSize: 26, fontWeight: 800, lineHeight: 1 }}>{profile?.name}</div>
              <div style={{ fontSize: 15, opacity: .7 }}>My profile</div>
            </div>
          </button>
          <div className="row" style={{ flexWrap: 'nowrap', gap: 10 }}>
            <div className="lang-switch" role="group" aria-label="Language">
              {([['en', 'English'], ['ur', 'اردو'], ['both', 'Both']] as const).map(([v, l]) => (
                <button key={v} className={settings.lang === v ? 'on' : ''} aria-pressed={settings.lang === v}
                  onClick={() => { sfx('tap'); setSettings({ lang: v }) }}>
                  <span className={v === 'ur' ? 'ur' : ''}>{l}</span>
                </button>
              ))}
            </div>
            <button className="star-count" onClick={() => nav('/stickers')}><Icon.star /> {profile?.stars ?? 0}</button>
          </div>
        </div>

        <div className="row" style={{ flexWrap: 'nowrap', alignItems: 'center', margin: '0 0 14px' }}>
          <button onClick={() => sayBi(PHRASES.noor.welcome_back ?? { en: 'What shall we learn today?', ur: 'آج ہم کیا سیکھیں؟' }, settings.lang)} aria-label="Noor">
            <Noor mood="wave" size={120} />
          </button>
          <div className="card" style={{ padding: '12px 20px', borderRadius: 26 }}>
            <BiLabel en={`Hello ${profile?.name ?? ''}! What shall we learn today?`} ur="آج ہم کیا سیکھیں؟" size={24} />
          </div>
        </div>

        {profile && (() => {
          const goal = settings.dailyGoal || 5
          const got = profile.daily?.[today()] ?? 0
          const streak = streakOf(profile, goal)
          const met = got >= goal
          return (
            <button className="card row goal-card" onClick={() => sayBi(met
              ? { en: 'You reached your goal today. Well done!', ur: 'آپ نے آج کا ہدف پورا کر لیا۔ شاباش!' }
              : { en: 'Earn stars to reach your goal today.', ur: 'آج کا ہدف پورا کرنے کے لیے ستارے جیتیں۔' }, settings.lang)}>
              <Art id={met ? 'gift' : 'star'} size={52} className={met ? 'bob' : ''} />
              <div style={{ flex: '1 1 160px', minWidth: 140, textAlign: 'left' }}>
                <div style={{ fontWeight: 800, fontSize: 18 }}>Today's goal: {Math.min(got, goal)} / {goal} stars <span className="ur" style={{ fontSize: 15 }}>آج کا ہدف</span></div>
                <div style={{ height: 14, background: '#EEF1F7', borderRadius: 99, border: '3px solid #2B3550', overflow: 'hidden', marginTop: 4 }}>
                  <div style={{ height: '100%', width: `${Math.min(1, got / goal) * 100}%`, background: met ? '#8FDCC2' : '#FFD966', transition: 'width .5s' }} />
                </div>
              </div>
              <div className="row" style={{ gap: 4, flexWrap: 'nowrap' }}>
                <Art id="sun" size={40} />
                <div style={{ textAlign: 'left', lineHeight: 1.1 }}>
                  <div style={{ fontWeight: 900, fontSize: 22 }}>{streak}</div>
                  <div style={{ fontSize: 13, fontWeight: 700 }}>{streak === 1 ? 'day' : 'days'} in a row</div>
                </div>
              </div>
            </button>
          )
        })()}

        <div className="home-grid">
          {areas.map((a, i) => (
            <button key={a.to} className={`tile home-tile pop-in ${a.big ? 'big' : ''}`} style={{ background: a.color, animationDelay: `${i * 40}ms` }}
              onClick={() => { sfx('pop'); nav(a.to) }}>
              <Art id={a.art} className="art float" size={a.big ? 120 : 96} />
              <BiLabel en={a.en} ur={a.ur} size={a.big ? 28 : 22} />
            </button>
          ))}
        </div>
      </main>
      {card === 'view' && profile && (
        <div className="overlay" onClick={() => setCard(null)} style={{ overflowY: 'auto', alignItems: 'flex-start', paddingTop: 20, paddingBottom: 20 }}>
          <div className="card center pop-in" style={{ gap: 10, maxWidth: 440, width: '100%' }} onClick={e => e.stopPropagation()}>
            <div style={{ background: profile.color, borderRadius: 36, border: '5px solid #2B3550', padding: 10 }}>
              <Avatar p={profile} size={150} className="bob" />
            </div>
            <div style={{ fontSize: 34, fontWeight: 800, lineHeight: 1.1 }}>{profile.name}</div>
            <div className="row" style={{ justifyContent: 'center', gap: 8 }}>
              {profile.age && <span className="pill">{profile.age} years</span>}
              {profile.gender && <span className="pill">{profile.gender === 'boy' ? 'Boy' : 'Girl'}</span>}
              <span className="pill">{BANDS.find(b => b.id === profile.band)?.en}</span>
            </div>
            <div className="row" style={{ justifyContent: 'center', gap: 8 }}>
              <span className="pill"><span style={{ width: 24 }}><Icon.star /></span>{profile.stars} stars</span>
              <span className="pill">{profile.stickers.length} stickers</span>
              <span className="pill">{Object.values(profile.progress).reduce((a, b) => a + b, 0)} activities</span>
            </div>
            <div className="row" style={{ justifyContent: 'center', gap: 8, fontWeight: 800 }}>
              Favourite colour <span style={{ width: 34, height: 34, borderRadius: '50%', background: profile.color, border: '3px solid #2B3550', display: 'inline-block' }} />
            </div>
            <details className="settings-box" style={{ width: '100%' }}>
              <summary style={{ fontWeight: 900, fontSize: 19, cursor: 'pointer', padding: '6px 0' }}><Icon.gear /> My settings <span className="ur" style={{ fontSize: 16, fontWeight: 400 }}>میری ترتیبات</span></summary>
              <SettingsPanel />
            </details>
            <div className="row" style={{ justifyContent: 'center', marginTop: 6 }}>
              <button className="btn white" onClick={() => setCard('gate')}><Icon.pencil /> Edit</button>
              <button className="btn sky" onClick={() => { sfx('tap'); nav('/') }}><Icon.user /> Switch child</button>
              <button className="btn" onClick={() => setCard(null)}><Icon.check /></button>
            </div>
          </div>
        </div>
      )}
      {card === 'gate' && <ParentGate onCancel={() => setCard('view')} onPass={() => setCard('edit')} />}
      {card === 'edit' && profile && (
        <div className="overlay" style={{ overflowY: 'auto', alignItems: 'flex-start', paddingTop: 20, paddingBottom: 20 }}>
          <ProfileForm initial={profile} onDone={() => setCard('view')} onCancel={() => setCard('view')} />
        </div>
      )}
      <style>{`
        .lang-switch { display: flex; background: #fff; border: 3px solid #2B3550; border-radius: 999px; padding: 3px; box-shadow: var(--shadow); }
        .lang-switch button { padding: 4px 14px; border-radius: 999px; font-weight: 800; font-size: 18px; min-height: 40px; }
        .lang-switch button .ur { font-size: 16px; line-height: 1.5; }
        .lang-switch button.on { background: #FFD966; }
        @media (max-width: 560px) { .lang-switch button { padding: 2px 9px; font-size: 15px; } }
        .home-grid { display: grid; gap: 18px; grid-template-columns: repeat(auto-fill, minmax(170px, 1fr)); }
        .home-tile.big { grid-column: span 1; min-height: 200px; }
        @media (min-width: 900px) { .home-grid { grid-template-columns: repeat(6, 1fr); } .home-tile.big { grid-column: span 2; } }
        @media (max-width: 560px) { .home-grid { grid-template-columns: repeat(2, 1fr); gap: 12px; } .home-tile.big { min-height: 170px; } }
      `}</style>
    </div>
  )
}
