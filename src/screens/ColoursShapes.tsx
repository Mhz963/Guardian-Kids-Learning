import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { sayBi, sfx } from '../audio'
import { COLOURS, SHAPES } from '../data'
import { useStore } from '../store'
import { Icon } from '../ui/icons'
import { BiLabel, Page } from '../ui/kit'

export function ShapeSvg({ id, color = '#FFD966', size = 100 }: { id: string; color?: string; size?: number }) {
  const p = { fill: color, stroke: '#2B3550', strokeWidth: 4, strokeLinejoin: 'round' as const }
  let el
  switch (id) {
    case 'circle': el = <circle cx="50" cy="50" r="38" {...p} />; break
    case 'square': el = <rect x="14" y="14" width="72" height="72" rx="6" {...p} />; break
    case 'triangle': el = <path d="M50 12 L88 84 L12 84 Z" {...p} />; break
    case 'rectangle': el = <rect x="8" y="26" width="84" height="48" rx="6" {...p} />; break
    case 'star': el = <path d="M50 8 L61 37 L92 38 L67 57 L76 88 L50 70 L24 88 L33 57 L8 38 L39 37 Z" {...p} />; break
    case 'heart': el = <path d="M50 86 C 20 64, 8 46, 14 30 C 20 14, 42 12, 50 30 C 58 12, 80 14, 86 30 C 92 46, 80 64, 50 86 Z" {...p} />; break
    case 'oval': el = <ellipse cx="50" cy="50" rx="42" ry="28" {...p} />; break
    case 'diamond': el = <path d="M50 8 L88 50 L50 92 L12 50 Z" {...p} />; break
    default: el = <circle cx="50" cy="50" r="38" {...p} />
  }
  return <svg viewBox="0 0 100 100" width={size} height={size}>{el}</svg>
}

export default function ColoursShapes() {
  const nav = useNavigate()
  const { settings } = useStore()
  const [tab, setTab] = useState<'colours' | 'shapes'>('colours')
  return (
    <Page title="Colours and Shapes" titleUr="رنگ اور شکلیں" bg="candy" back="/home">
      <div className="row" style={{ justifyContent: 'center', marginBottom: 16 }}>
        <button className={`pill ${tab === 'colours' ? 'on' : ''}`} onClick={() => { sfx('tap'); setTab('colours') }}>Colours <span className="ur" style={{ fontSize: 16 }}>رنگ</span></button>
        <button className={`pill ${tab === 'shapes' ? 'on' : ''}`} onClick={() => { sfx('tap'); setTab('shapes') }}>Shapes <span className="ur" style={{ fontSize: 16 }}>شکلیں</span></button>
        <button className="btn mint" onClick={() => nav(`/games/${tab}`)}><Icon.star /> Play</button>
      </div>
      {tab === 'colours' ? (
        <div className="grid">
          {COLOURS.map((c, k) => (
            <button key={c.id} className="tile pop-in" style={{ animationDelay: `${k * 30}ms` }} onClick={() => { sfx('pop'); sayBi(c, settings.lang) }}>
              <svg viewBox="0 0 100 100" width="96" height="96">
                <path d="M50 8 C 78 8, 94 30, 90 54 C 86 80, 64 94, 44 90 C 20 86, 6 66, 10 42 C 14 22, 30 8, 50 8 Z" fill={c.hex} stroke="#2B3550" strokeWidth="4" />
                <ellipse cx="36" cy="32" rx="10" ry="6" fill="#fff" opacity=".45" />
              </svg>
              <BiLabel en={c.en} ur={c.ur} />
            </button>
          ))}
        </div>
      ) : (
        <div className="grid">
          {SHAPES.map((s, k) => (
            <button key={s.id} className="tile pop-in" style={{ animationDelay: `${k * 30}ms` }} onClick={() => { sfx('pop'); sayBi(s, settings.lang) }}>
              <ShapeSvg id={s.id} color={['#FFD966', '#7EC8F2', '#FF8A80', '#8FDCC2', '#C7B3F5', '#FFC9A8', '#7ED67A', '#F5A3C7'][k % 8]} />
              <BiLabel en={s.en} ur={s.ur} />
            </button>
          ))}
        </div>
      )}
    </Page>
  )
}
