import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import Art, { ART_IDS } from '../art'
import { sayBi, sfx } from '../audio'
import Noor from '../noor/Noor'
import { done, sectionDone, sections, type Section } from '../progress'
import { STICKERS_EVERY, useStore } from '../store'
import { Icon } from '../ui/icons'
import { BiLabel, Page } from '../ui/kit'

const Bar = ({ value, max, color = '#FFD966' }: { value: number; max: number; color?: string }) => (
  <div style={{ height: 16, background: '#EEF1F7', borderRadius: 99, border: '3px solid #2B3550', overflow: 'hidden', width: '100%' }}>
    <div style={{ height: '100%', width: `${max ? (value / max) * 100 : 0}%`, background: color, transition: 'width .4s' }} />
  </div>
)

export default function Stickers() {
  const { profile, settings } = useStore()
  const nav = useNavigate()
  const [tab, setTab] = useState<'pages' | 'surprise'>('pages')
  const [page, setPage] = useState<Section | null>(null)
  const owned = profile?.stickers ?? []
  const stars = profile?.stars ?? 0
  const progress = profile?.progress ?? {}
  const toNext = STICKERS_EVERY - (stars % STICKERS_EVERY)
  const list = sections().filter(s => !s.islamic || settings.islamic)

  return (
    <Page title="Sticker Book" titleUr="اسٹیکر کتاب" bg="candy" back="/home">
      <div className="row" style={{ justifyContent: 'center', marginBottom: 14 }}>
        <button className={`pill ${tab === 'pages' ? 'on' : ''}`} onClick={() => { sfx('tap'); setTab('pages'); setPage(null) }}>Section pages</button>
        <button className={`pill ${tab === 'surprise' ? 'on' : ''}`} onClick={() => { sfx('tap'); setTab('surprise') }}>Surprise stickers</button>
      </div>

      {tab === 'pages' && !page && (
        <div className="grid big">
          {list.map(s => {
            const got = sectionDone(progress, s)
            const full = got === s.items.length
            return (
              <button key={s.id} className="tile" style={{ background: s.color, gap: 6 }} onClick={() => { sfx('pop'); sayBi(s, settings.lang); setPage(s) }}>
                <Art id={s.art} size={78} />
                <BiLabel en={s.en} ur={s.ur} size={19} />
                <span style={{ fontWeight: 800, fontSize: 16 }}>{got} / {s.items.length}</span>
                <Bar value={got} max={s.items.length} color={full ? '#8FDCC2' : '#FFD966'} />
                {full && <span className="pill on" style={{ fontSize: 14, padding: '2px 10px' }}>Certificate ready</span>}
              </button>
            )
          })}
        </div>
      )}

      {tab === 'pages' && page && (() => {
        const got = sectionDone(progress, page)
        const full = got === page.items.length
        return (
          <>
            <div className="card row" style={{ marginBottom: 14, flexWrap: 'wrap', gap: 12 }}>
              <button className="pill" style={{ whiteSpace: 'nowrap' }} onClick={() => { sfx('tap'); setPage(null) }}><Icon.back /> All pages</button>
              <BiLabel en={page.en} ur={page.ur} size={24} />
              <div style={{ flex: '1 1 180px' }}><Bar value={got} max={page.items.length} color={full ? '#8FDCC2' : '#FFD966'} /></div>
              <span style={{ fontWeight: 800 }}>{got} / {page.items.length}</span>
              {full
                ? <button className="btn" onClick={() => nav(`/certificate/${page.id}`)}><Icon.star /> My certificate</button>
                : <span style={{ fontSize: 15, opacity: .7 }}>Finish every sticker to earn a certificate</span>}
            </div>
            <div className="grid small">
              {page.items.map(it => {
                const has = done(progress, it.key)
                return (
                  <div key={it.key} className="tile" style={{ minHeight: 110, background: has ? '#fff' : 'rgba(255,255,255,.55)', borderStyle: has ? 'solid' : 'dashed', cursor: 'default' }}>
                    {it.art ? <Art id={it.art} size={64} style={has ? undefined : { filter: 'brightness(0) opacity(.12)' }} className={has ? 'wiggle' : ''} />
                      : <span className="ur" style={{ fontSize: 30, opacity: has ? 1 : .2 }}>{it.label}</span>}
                    {it.label && it.art && <span style={{ fontSize: 13, fontWeight: 700, opacity: has ? .9 : .35, textAlign: 'center', lineHeight: 1.1 }}>{it.label}</span>}
                  </div>
                )
              })}
            </div>
          </>
        )
      })()}

      {tab === 'surprise' && (
        <>
          <div className="card row" style={{ marginBottom: 18, flexWrap: 'nowrap' }}>
            <Noor mood="cheer" size={100} />
            <div style={{ flex: 1 }}>
              <BiLabel en={`You have ${owned.length} stickers`} ur={`آپ کے پاس ${owned.length} اسٹیکر ہیں`} size={26} />
              <div className="row" style={{ gap: 6, fontSize: 20, fontWeight: 700, margin: '4px 0 8px' }}>
                <span style={{ width: 28 }}><Icon.star /></span> {toNext} more stars for the next sticker
              </div>
              <div style={{ maxWidth: 360 }}><Bar value={stars % STICKERS_EVERY} max={STICKERS_EVERY} /></div>
            </div>
          </div>
          <div className="grid small">
            {ART_IDS.map(id => {
              const has = owned.includes(id)
              return (
                <button key={id} className="tile" style={{ minHeight: 110, background: has ? '#fff' : 'rgba(255,255,255,.55)', borderStyle: has ? 'solid' : 'dashed' }}
                  onClick={() => has && sfx('pop')} aria-label={has ? id : 'locked sticker'}>
                  <Art id={id} size={74} style={has ? undefined : { filter: 'brightness(0) opacity(.12)' }} className={has ? 'wiggle' : ''} />
                </button>
              )
            })}
          </div>
        </>
      )}
    </Page>
  )
}

/** A printable certificate for finishing every sticker in a section. */
export function Certificate() {
  const { id = '' } = useParams()
  const { profile } = useStore()
  const s = sections().find(x => x.id === id)
  const nav = useNavigate()
  if (!s || !profile) return <Page title="Certificate" back="/stickers"><div className="card">Not found.</div></Page>
  const full = sectionDone(profile.progress, s) === s.items.length
  const date = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
  return (
    <div className="cert-wrap">
      <div className="cert-tools row" style={{ justifyContent: 'center', padding: 12 }}>
        <button className="btn white" onClick={() => nav('/stickers')}><Icon.back /> Back</button>
        {full && <button className="btn" onClick={() => window.print()}>Print</button>}
      </div>
      {!full
        ? <div className="card center" style={{ maxWidth: 520, margin: '40px auto' }}>Finish every sticker on the {s.en} page to earn this certificate.</div>
        : (
          <div className="cert">
            <div className="cert-inner">
              <div className="cert-stars">{[0, 1, 2, 3, 4].map(i => <Art key={i} id="star" size={44} />)}</div>
              <div className="cert-kicker">Certificate of Achievement</div>
              <div className="ur" style={{ fontSize: 26 }}>سندِ کامیابی</div>
              <div style={{ fontSize: 20, marginTop: 14 }}>This is to say that</div>
              <div className="cert-name">{profile.name}</div>
              <div style={{ fontSize: 20 }}>has finished every activity in</div>
              <div className="row" style={{ justifyContent: 'center', gap: 14, margin: '10px 0' }}>
                <Art id={s.art} size={86} />
                <div>
                  <div className="cert-section">{s.en}</div>
                  <div className="ur" style={{ fontSize: 26 }}>{s.ur}</div>
                </div>
              </div>
              <div style={{ fontSize: 22, fontWeight: 800 }}>Well done</div>
              <div className="row" style={{ justifyContent: 'space-between', width: '100%', marginTop: 24, alignItems: 'flex-end' }}>
                <div style={{ textAlign: 'left' }}><div className="cert-line">{date}</div><div style={{ fontSize: 14 }}>Date</div></div>
                <Noor mood="cheer" size={110} />
                <div style={{ textAlign: 'right' }}><div className="cert-line">&nbsp;</div><div style={{ fontSize: 14 }}>Parent or teacher</div></div>
              </div>
              <div style={{ fontSize: 13, opacity: .6, marginTop: 8 }}>Guardian Kids Learning</div>
            </div>
          </div>
        )}
      <style>{`
        .cert-wrap { min-height: 100dvh; background: #FFF8EC; padding-bottom: 30px; }
        .cert { max-width: 900px; margin: 0 auto; background: #fff; border: 10px solid #FFD966; border-radius: 24px; padding: 14px; box-shadow: 0 8px 0 rgba(0,0,0,.08); }
        .cert-inner { border: 3px dashed #2B3550; border-radius: 16px; padding: 24px 28px; display: grid; justify-items: center; text-align: center; gap: 2px; color: #2B3550; }
        .cert-stars { display: flex; gap: 8px; }
        .cert-kicker { font-size: clamp(26px, 5vw, 40px); font-weight: 900; letter-spacing: .5px; margin-top: 6px; }
        .cert-name { font-size: clamp(40px, 8vw, 64px); font-weight: 900; color: #E2574C; line-height: 1.1; margin: 6px 0; }
        .cert-section { font-size: clamp(28px, 5vw, 40px); font-weight: 900; }
        .cert-line { border-bottom: 2px solid #2B3550; min-width: 180px; font-size: 18px; padding: 0 6px 2px; }
        @media print {
          @page { size: landscape; margin: 10mm; }
          body * { visibility: hidden; }
          .cert, .cert * { visibility: visible; }
          .cert { position: absolute; inset: 0; box-shadow: none; max-width: none; }
          .cert-tools { display: none; }
        }
      `}</style>
    </div>
  )
}
