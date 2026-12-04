import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { animalSound, playAnimal } from '../animalSounds'
import { AnimalPic } from '../animalPhotos'
import { say, sfx, type Lang } from '../audio'
import { WORLD, type WorldItem } from '../data'
import Noor from '../noor/Noor'
import { useStore } from '../store'
import { Icon } from '../ui/icons'
import { BiLabel, Page } from '../ui/kit'

export default function Category() {
  const { cat = '' } = useParams()
  const c = WORLD.find(x => x.id === cat)
  const nav = useNavigate()
  const { settings, bumpProgress } = useStore()
  const [open, setOpen] = useState<WorldItem | null>(null)
  if (!c) return <Page title="My World" back="/world"><div className="card">Not found.</div></Page>

  const speak = (it: WorldItem) => {
    const parts: [string, Lang][] = []
    if (settings.lang !== 'ur') parts.push([it.en, 'en'])
    if (settings.lang !== 'en') parts.push([it.ur, 'ur'])
    const real = animalSound(it.id)
    if (!real && it.sound_en && settings.lang !== 'ur' && c.id !== 'animals') parts.push([`The ${it.en} says ${it.sound_en}`, 'en'])
    if (it.use_en && settings.lang !== 'ur') parts.push([it.use_en, 'en'])
    if (it.use_ur && settings.lang !== 'en') parts.push([it.use_ur, 'ur'])
    // animals: say the name, then play the animal's real voice
    say(...parts).then(() => { if (real) playAnimal(it.id) })
  }
  const groups = c.groups?.length
    ? c.groups.map(g => ({ en: g.en, ur: g.ur, items: c.items.filter(i => i.group === g.id) }))
    : [{ en: 'Outside my body', ur: 'جسم کے باہر', items: c.items.filter(i => !i.inside) }, { en: 'Inside my body', ur: 'جسم کے اندر', items: c.items.filter(i => i.inside) }]

  return (
    <Page title={c.en} titleUr={c.ur} bg={c.id === 'animals' ? 'farm' : c.id === 'vehicles' ? 'sky' : c.id === 'home' ? 'home' : 'grass'} back="/world">
      <div className="row" style={{ justifyContent: 'center', marginBottom: 16 }}>
        <button className="btn" onClick={() => nav(`/games/find?cat=${c.id}`)}><Icon.star /> Find game</button>
        <button className="btn mint" onClick={() => nav(`/games/memory?cat=${c.id}`)}><Icon.shuffle /> Memory</button>
        {c.items.some(i => i.sound_en || animalSound(i.id)) && <button className="btn sky" onClick={() => nav(`/games/sounds?cat=${c.id}`)}><Icon.speaker /> Sounds</button>}
      </div>
      {groups.filter(g => g.items.length).map((g, gi, all) => (
        <section key={gi} style={{ marginBottom: 20 }}>
          {all.length > 1 && (
            <div className="card" style={{ display: 'inline-block', padding: '6px 18px', marginBottom: 12, borderRadius: 999 }}>
              <BiLabel en={g.en} ur={g.ur} size={20} />
            </div>
          )}
          <div className="grid">
            {g.items.map((it, k) => (
              <button key={it.id} className="tile pop-in" style={{ animationDelay: `${Math.min(k, 16) * 25}ms` }}
                onClick={() => { sfx('pop'); speak(it); bumpProgress(`world:${c.id}`); setOpen(it) }}>
                <AnimalPic id={it.id} art={it.art} size={104} className="art" style={{ width: '100%', height: 'auto', aspectRatio: '4 / 3' }} />
                <BiLabel en={it.en} ur={it.ur} />
              </button>
            ))}
          </div>
        </section>
      ))}
      {open && (
        <div className="overlay" onClick={() => setOpen(null)}>
          <div className="card center pop-in" style={{ gap: 6 }} onClick={e => e.stopPropagation()}>
            <AnimalPic id={open.id} art={open.art} size={260} wide style={{ maxWidth: '100%', height: 'auto', aspectRatio: '4 / 3' }} />
            <BiLabel en={open.en} ur={open.ur} roman={open.roman} size={40} />
            {animalSound(open.id)
              ? <button className="btn mint" onClick={() => playAnimal(open.id)}><Icon.speaker /> Hear the {open.en}</button>
              : open.sound_en && settings.lang !== 'ur' && <div style={{ fontSize: 22, opacity: .8 }}>says "{open.sound_en}"</div>}
            {open.use_en && settings.lang !== 'ur' && <p style={{ fontSize: 24, fontWeight: 700, margin: '4px 0 0', maxWidth: 560, textAlign: 'center' }}>{open.use_en}</p>}
            {open.use_ur && settings.lang !== 'en' && <p className="ur" style={{ fontSize: 24, margin: 0, maxWidth: 560, textAlign: 'center' }}>{open.use_ur}</p>}
            <div className="row" style={{ justifyContent: 'center' }}>
              <button className="btn sky" onClick={() => speak(open)}><Icon.speaker /> Again</button>
              <button className="btn" onClick={() => setOpen(null)}>Done</button>
            </div>
            <div style={{ position: 'absolute', left: -30, bottom: -20 }}><Noor mood="cheer" size={90} /></div>
          </div>
        </div>
      )}
    </Page>
  )
}
