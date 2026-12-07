import { useEffect, useRef, useState } from 'react'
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

type Area = { to: string; en: string; ur: string; art: string; islamic?: boolean; only?: 'en' | 'ur' }
type Section = { id: string; en: string; ur: string; short: [string, string]; art: string; tint: string; deep: string; islamic?: boolean; areas: Area[] }

/* Everything on Home, grouped so a child (or parent) can find it at a glance. Each group has one colour. */
export const SECTIONS: Section[] = [
  { id: 'read', short: ['Reading', 'پڑھنا'], en: 'Letters and Reading', ur: 'حروف اور پڑھنا', art: 'apple', tint: '#FFE3DC', deep: '#E8705F', areas: [
    { to: '/abc', en: 'ABC', ur: 'انگریزی حروف', art: 'apple', only: 'en' },
    { to: '/qaida', en: 'Urdu Qaida', ur: 'اردو قاعدہ', art: 'book', only: 'ur' },
    { to: '/urdu-reading', en: 'Urdu Reading', ur: 'اردو پڑھنا', art: 'urdu_book', only: 'ur' },
    { to: '/stories', en: 'Stories', ur: 'کہانیاں', art: 'moon' },
    { to: '/poems', en: 'Poems', ur: 'نظمیں', art: 'butterfly' },
  ] },
  { id: 'maths', short: ['Maths', 'حساب'], en: 'Numbers and Maths', ur: 'گنتی اور حساب', art: 'balloon', tint: '#DCEFFB', deep: '#3FA3DD', areas: [
    { to: '/numbers', en: 'Numbers', ur: 'گنتی', art: 'balloon' },
    { to: '/maths', en: 'Adding and Taking Away', ur: 'جمع اور تفریق', art: 'sums' },
    { to: '/money', en: 'Money', ur: 'پیسے', art: 'coins' },
    { to: '/time', en: 'Time and Days', ur: 'وقت اور دن', art: 'clock' },
  ] },
  { id: 'world', short: ['World', 'دنیا'], en: 'Discover the World', ur: 'دنیا کو جانیں', art: 'elephant', tint: '#E9E1FB', deep: '#8C6FE0', areas: [
    { to: '/world', en: 'My World', ur: 'میری دنیا', art: 'elephant' },
    { to: '/colours-shapes', en: 'Colours and Shapes', ur: 'رنگ اور شکلیں', art: 'rainbow' },
    { to: '/weather', en: 'Weather and Seasons', ur: 'موسم', art: 'umbrella' },
    { to: '/opposites', en: 'Opposites', ur: 'الٹ', art: 'seesaw' },
    { to: '/habits', en: 'Good Habits', ur: 'اچھی عادتیں', art: 'toothbrush' },
    { to: '/life-skills', en: 'Life Skills', ur: 'روزمرہ کی مہارتیں', art: 'shoe' },
    { to: '/computers', en: 'Computers', ur: 'کمپیوٹر', art: 'it_laptop' },
  ] },
  { id: 'play', short: ['Play', 'کھیل'], en: 'Play and Create', ur: 'کھیلیں اور بنائیں', art: 'ball', tint: '#FFF1C7', deep: '#D9A400', areas: [
    { to: '/games', en: 'Games', ur: 'کھیل', art: 'ball' },
    { to: '/songs', en: 'Songs', ur: 'گیت', art: 'star' },
    { to: '/music', en: 'Music', ur: 'موسیقی', art: 'drum' },
    { to: '/colouring', en: 'Colouring', ur: 'رنگ بھریں', art: 'pencil' },
  ] },
  { id: 'deen', short: ['Deen', 'دین'], en: 'Deen and Quran', ur: 'دین اور قرآن', art: 'mosque', tint: '#DDF3E3', deep: '#3FA968', islamic: true, areas: [
    { to: '/islamic', en: 'My Deen', ur: 'میرا دین', art: 'mosque' },
    { to: '/arabic', en: 'Quran and Arabic', ur: 'قرآن اور عربی', art: 'rehal' },
  ] },
  { id: 'mine', short: ['Mine', 'میرا'], en: 'My Things', ur: 'میری چیزیں', art: 'gift', tint: '#FBE3EE', deep: '#D9679B', areas: [
    { to: '/library', en: 'My Library', ur: 'میری لائبریری', art: 'book' },
    { to: '/stickers', en: 'Sticker Book', ur: 'اسٹیکر کتاب', art: 'gift' },
  ] },
]
export const AREAS: Area[] = SECTIONS.flatMap(s => s.areas.map(a => ({ ...a, islamic: s.islamic })))

export default function Home() {
  const nav = useNavigate()
  const { profile, settings, setSettings } = useStore()
  const [card, setCard] = useState<null | 'view' | 'gate' | 'edit'>(null)
  const [here, setHere] = useState('')
  const tapped = useRef(false)
  const barBottom = () => document.querySelector('.home-jump')?.getBoundingClientRect().height ?? 70
  // light up the section the child is looking at, in the bar at the top
  useEffect(() => {
    const on = () => {
      if (tapped.current) return
      const secs = [...document.querySelectorAll<HTMLElement>('.home-sec')]
      const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4
      const cur = atEnd ? secs.filter(el => el.getBoundingClientRect().top < window.innerHeight / 2).pop() : secs.filter(el => el.getBoundingClientRect().top < barBottom() + 30).pop()
      const id = window.scrollY < 40 ? '' : cur?.id.replace('sec-', '') ?? ''
      setHere(id)
    }
    // after a tap on the bar, keep that section lit until the child scrolls by hand
    const mine = () => { tapped.current = false }
    const user = ['wheel', 'touchstart', 'keydown', 'mousedown'] as const
    on()
    window.addEventListener('scroll', on, { passive: true })
    window.addEventListener('resize', on)
    user.forEach(e => window.addEventListener(e, mine, { passive: true, capture: true }))
    return () => {
      window.removeEventListener('scroll', on); window.removeEventListener('resize', on)
      user.forEach(e => window.removeEventListener(e, mine, { capture: true }))
    }
  }, [])
  useEffect(() => {
    const t = window.setTimeout(() => sayBi(PHRASES.noor.welcome_back ?? { en: 'What shall we learn today?', ur: 'آج ہم کیا سیکھیں؟' }, settings.lang), 400)
    return () => window.clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const shown = (a: Area) => !a.only || settings.lang === 'both' || settings.lang === a.only
  const sections = SECTIONS.filter(s => !s.islamic || settings.islamic).map(s => ({ ...s, areas: s.areas.filter(shown) })).filter(s => s.areas.length)
  const greet = () => sayBi(PHRASES.noor.welcome_back ?? { en: 'What shall we learn today?', ur: 'آج ہم کیا سیکھیں؟' }, settings.lang)
  const jump = (id: string) => {
    sfx('tap')
    setHere(id)
    tapped.current = true
    const el = document.getElementById(`sec-${id}`)
    if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - barBottom() - 6, behavior: 'smooth' })
  }
  const rtl = settings.lang === 'ur'
  const goal = settings.dailyGoal || 5
  const got = profile?.daily?.[today()] ?? 0
  const streak = profile ? streakOf(profile, goal) : 0
  const met = got >= goal
  return (
    <div className="page home" style={{ paddingTop: 16 }}>
      <Scene bg="grass" />
      {/* Urdu reads right to left, so in Urdu mode the whole screen starts from the right */}
      <main className="page-inner" dir={rtl ? 'rtl' : 'ltr'}>
        <header className="home-top">
          <button className="home-me" onClick={() => { sfx('pop'); setCard('view') }} aria-label="My profile">
            {profile && <span className="home-me-face" style={{ background: profile.color }}><Avatar p={profile} size={44} /></span>}
            <span style={{ textAlign: 'start' }}>
              <span style={{ display: 'block', fontSize: 24, fontWeight: 800, lineHeight: 1 }}>{profile?.name}</span>
              <span className="home-me-sub" style={{ display: 'block', fontSize: 14, opacity: .65, fontWeight: 700 }}>{rtl ? <span className="ur">میری پروفائل</span> : 'My profile'}</span>
            </span>
          </button>
          <div className="row" style={{ flexWrap: 'nowrap', gap: 10 }}>
            <div className="lang-switch" role="group" aria-label="Language">
              {([['en', 'English'], ['ur', 'اردو'], ['both', 'Both']] as const).map(([v, l]) => (
                <button key={v} className={settings.lang === v ? 'on' : ''} aria-pressed={settings.lang === v}
                  onClick={() => { sfx('tap'); setSettings({ lang: v }) }}>
                  <span className={v === 'ur' ? 'ur' : ''}>{v === 'en' ? <><span className="lang-long">{l}</span><span className="lang-short">EN</span></> : l}</span>
                </button>
              ))}
            </div>
            <button className="star-count" onClick={() => nav('/stickers')} aria-label="Stars and stickers"><Icon.star /> {profile?.stars ?? 0}</button>
          </div>
        </header>

        <section className="card home-hero">
          <button onClick={greet} aria-label="Noor" className="home-noor"><Noor mood="wave" size={104} /></button>
          <div className="home-hero-text">
            <BiLabel en={`Hello ${profile?.name ?? ''}! What shall we learn today?`} ur={`${profile?.name ? profile.name + '، ' : ''}آج ہم کیا سیکھیں؟`} size={24} />
            {profile && (
              <button className="home-goal" onClick={() => sayBi(met
                ? { en: 'You reached your goal today. Well done!', ur: 'آپ نے آج کا ہدف پورا کر لیا۔ شاباش!' }
                : { en: 'Earn stars to reach your goal today.', ur: 'آج کا ہدف پورا کرنے کے لیے ستارے جیتیں۔' }, settings.lang)}>
                <Art id={met ? 'gift' : 'star'} size={34} />
                <span style={{ flex: 1, minWidth: 0 }}>
                  <span style={{ display: 'flex', justifyContent: 'space-between', gap: 8, fontWeight: 800, fontSize: 16 }}>
                    <span style={{ whiteSpace: 'nowrap' }}>{rtl
                      ? <span className="ur" style={{ fontSize: 15 }}>آج کا ہدف</span>
                      : <>Today's goal {settings.lang === 'both' && <span className="ur home-goal-ur" style={{ fontSize: 13, fontWeight: 400 }}>آج کا ہدف</span>}</>}</span>
                    <span dir="ltr" style={{ whiteSpace: 'nowrap' }}>{Math.min(got, goal)} / {goal}</span>
                  </span>
                  <span className="home-bar"><span style={{ width: `${Math.min(1, got / goal) * 100}%`, background: met ? '#8FDCC2' : '#FFD966' }} /></span>
                </span>
                <span className="home-streak"><Art id="sun" size={30} /><b>{streak}</b><small>{rtl ? <span className="ur">دن</span> : streak === 1 ? 'day' : 'days'}</small></span>
              </button>
            )}
          </div>
        </section>

        <nav className="home-jump" aria-label="Sections">
          <div className="home-jump-panel">
            {sections.map(s => {
              const ur = settings.lang === 'ur'
              return (
                <button key={s.id} data-sec={s.id} className={here === s.id ? 'on' : ''} aria-current={here === s.id || undefined}
                  onClick={() => jump(s.id)} style={{ ['--tint' as string]: s.tint, ['--deep' as string]: s.deep }}>
                  <span className="home-jump-icon"><Art id={s.art} size={24} /></span>
                  <span className={`home-jump-long ${ur ? 'ur' : ''}`}>{ur ? s.ur : s.en}</span>
                  <span className={`home-jump-short ${ur ? 'ur' : ''}`}>{ur ? s.short[1] : s.short[0]}</span>
                </button>
              )
            })}
          </div>
        </nav>

        {sections.map(s => (
          <section key={s.id} id={`sec-${s.id}`} className="home-sec" style={{ ['--tint' as string]: s.tint, ['--deep' as string]: s.deep }}>
            <h2 className="home-sec-title">
              <span className="home-sec-dot" />
              <BiLabel en={s.en} ur={s.ur} size={rtl ? 30 : 24} />
            </h2>
            <div className="home-grid">
              {s.areas.map(a => (
                <button key={a.to} className="home-tile" onClick={() => { sfx('pop'); nav(a.to) }}>
                  <span className="home-tile-art"><Art id={a.art} size={76} /></span>
                  <BiLabel en={a.en} ur={a.ur} size={rtl ? 24 : 19} />
                </button>
              ))}
            </div>
          </section>
        ))}
        <p className="home-foot">Free, no ads, works offline. By Guardian Angel. <button onClick={() => nav('/privacy')}>Privacy policy</button></p>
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
        .home-foot { text-align: center; margin: 18px 0 0; font-size: 15px; opacity: .8; }
        .home-foot button { font: inherit; font-weight: 800; color: inherit; background: none; border: 0; padding: 4px; text-decoration: underline; cursor: pointer; }
        .home-top { display: flex; justify-content: space-between; align-items: center; gap: 10px; margin-bottom: 12px; }
        .home-me { display: flex; align-items: center; gap: 8px; background: rgba(255,255,255,.85); border-radius: 999px; padding-block: 4px; padding-inline: 4px 18px; box-shadow: var(--shadow); border: 3px solid var(--line); }
        .home-me-face { width: 50px; height: 50px; flex: none; border-radius: 50%; overflow: hidden; display: grid; place-items: center; border: 2px solid var(--line); }
        .home-me-face img { border: 0 !important; }
        .lang-switch { display: flex; background: #fff; border: 3px solid #2B3550; border-radius: 999px; padding: 3px; box-shadow: var(--shadow); }
        .lang-switch button { padding: 4px 14px; border-radius: 999px; font-weight: 800; font-size: 17px; min-height: 40px; }
        .lang-switch button .ur { font-size: 15px; line-height: 1.5; }
        .lang-switch button.on { background: #FFD966; }
        .lang-short { display: none; }
        .home-top .star-count { padding-block: 6px; padding-inline: 8px 16px; }

        .home-hero { display: flex; align-items: center; gap: 14px; padding-block: 12px; padding-inline: 12px 20px; margin-bottom: 14px; }
        .home-noor { flex: none; }
        .home-hero-text { flex: 1; min-width: 0; display: grid; gap: 10px; justify-items: start; text-align: start; }
        .home-hero-text > .bilingual { align-items: flex-start; }
        .home-goal { width: 100%; display: flex; align-items: center; gap: 12px; background: #F6F8FC; border: 2px solid #2B355022; border-radius: 18px; padding: 8px 14px; text-align: start; }
        .home-bar { display: block; height: 12px; background: #E4E9F2; border-radius: 99px; overflow: hidden; margin-top: 4px; }
        .home-bar > span { display: block; height: 100%; border-radius: 99px; transition: width .5s; }
        .home-streak { display: flex; align-items: center; gap: 4px; flex: none; }
        .home-streak b { font-size: 20px; font-weight: 900; }
        .home-streak small { font-size: 13px; font-weight: 700; opacity: .7; }

        .home-jump { position: sticky; top: 0; z-index: 5; padding: 8px 0 10px; margin-bottom: 4px; }
        .home-jump-panel { display: flex; flex-wrap: wrap; justify-content: center; gap: 6px; padding: 6px;
          background: rgba(255,255,255,.92); backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px);
          border: 3px solid var(--line); border-radius: 26px; box-shadow: var(--shadow); }
        .home-jump button { flex: 1 1 0; min-width: max-content; display: flex; align-items: center; justify-content: center; gap: 6px;
          min-height: 44px; padding-block: 4px; padding-inline: 6px 12px; border-radius: 999px; background: var(--tint); font-weight: 800; font-size: 15px; white-space: nowrap;
          border: 2px solid transparent; transition: background .15s, color .15s; }
        .home-jump button:hover { border-color: var(--deep); }
        .home-jump button.on { background: var(--deep); color: #fff; }
        .home-jump-icon { width: 32px; height: 32px; flex: none; border-radius: 50%; background: #fff; display: grid; place-items: center; }
        .home-jump .ur { font-size: 17px; line-height: 1.7; font-weight: 400; }
        .home-jump-short { display: none; }

        .home-sec { background: color-mix(in srgb, var(--tint) 88%, transparent); border-radius: 30px; padding: 14px 16px 18px; margin-bottom: 18px; border: 3px solid color-mix(in srgb, var(--deep) 35%, transparent); scroll-margin-top: 70px; }
        .home-sec-title { display: flex; align-items: center; gap: 10px; margin: 0 4px 12px; }
        .home-sec-title .bilingual { flex-direction: row; align-items: baseline; gap: 12px; flex-wrap: wrap; }
        .home-sec-dot { width: 14px; height: 14px; border-radius: 50%; background: var(--deep); flex: none; }
        .home-grid { display: grid; gap: 14px; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); }
        .home-tile { display: flex; flex-direction: column; align-items: center; justify-content: flex-start; gap: 6px; padding: 14px 10px 12px; min-height: 160px;
          background: #fff; border-radius: 24px; border: 3px solid var(--line); box-shadow: 0 5px 0 color-mix(in srgb, var(--deep) 45%, transparent); text-align: center; transition: transform .12s; }
        .home-tile:hover { transform: translateY(-2px); }
        .home-tile:active { transform: translateY(3px); box-shadow: 0 2px 0 color-mix(in srgb, var(--deep) 45%, transparent); }
        .home-tile-art { width: 92px; height: 92px; border-radius: 50%; background: var(--tint); display: grid; place-items: center; }
        .home-tile .bilingual { gap: 2px; }

        @media (max-width: 560px) {
          .home-me-sub, .home-goal-ur, .home-streak small, .lang-long { display: none !important; }
          .lang-short { display: inline; }
          .home-me { padding-block: 3px; padding-inline: 3px 12px; gap: 6px; }
          .home-me-face { width: 40px; height: 40px; }
          .home-me-face img, .home-me-face svg { width: 34px !important; height: 34px !important; }
          .home-top .star-count { font-size: 18px; padding-block: 4px; padding-inline: 6px 10px; }
          .home-top .star-count svg { width: 26px; height: 26px; }
          .home-hero-text .bilingual > span:first-child { font-size: 20px !important; }
          .home-goal { padding: 6px 10px; gap: 8px; }
          .lang-switch button { padding: 2px 8px; font-size: 14px; min-height: 34px; }
          .home-hero { padding-block: 10px; padding-inline: 6px 12px; gap: 6px; }
          .home-noor svg, .home-noor img { width: 76px !important; height: 76px !important; }
          .home-grid { grid-template-columns: repeat(2, 1fr); gap: 10px; }
          .home-sec { padding: 12px 10px 14px; border-radius: 24px; }
          .home-tile { min-height: 140px; }
          .home-tile-art { width: 78px; height: 78px; }
          .home-sec-title { align-items: flex-start; }
          .home-jump { padding: 6px 0 8px; }
          .home-jump-panel { display: grid; grid-template-columns: repeat(3, 1fr); gap: 5px; padding: 5px; border-radius: 22px; }
          .home-jump button { min-width: 0; min-height: 40px; padding-block: 3px; padding-inline: 3px 8px; gap: 4px; font-size: 14px; justify-content: flex-start; }
          .home-jump-icon { width: 30px; height: 30px; }
          .home-jump-long { display: none; }
          .home-jump-short { display: inline; overflow: hidden; text-overflow: ellipsis; }
          .home-sec-title .bilingual { flex-direction: column; align-items: flex-start; gap: 0; }
          .home-sec-title .bilingual > span:first-child { font-size: 21px !important; }
          .home-sec-title .bilingual .ur { font-size: 18px !important; line-height: 1.8; }
          .home-sec-dot { margin-top: 9px; }
        }
      `}</style>
    </div>
  )
}
