import { useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import Noor from '../noor/Noor'
import { useStore, type Band } from '../store'
import { Icon } from '../ui/icons'
import { Confetti, Page } from '../ui/kit'

export const optionCount = (band: Band | undefined, base = 0) =>
  (band === 'little' ? 2 : band === 'reader' ? 4 : 3) + base

/** Round-based game shell: progress dots, finish screen, play again. */
export function GameShell({ title, titleUr, bg = 'sky', rounds, round, finished, onRestart, children }: {
  title: string; titleUr: string; bg?: string; rounds: number; round: number; finished: boolean; onRestart: () => void; children: ReactNode
}) {
  const nav = useNavigate()
  return (
    <Page title={title} titleUr={titleUr} bg={bg} back="/games">
      {!finished ? (
        <>
          <div className="row" style={{ justifyContent: 'center', gap: 8, marginBottom: 14 }}>
            {Array.from({ length: rounds }, (_, k) => (
              <span key={k} style={{ width: 22, height: 22, borderRadius: '50%', border: '3px solid #2B3550', background: k < round ? '#FFD966' : k === round ? '#fff' : 'rgba(255,255,255,.5)', transform: k === round ? 'scale(1.25)' : undefined, transition: 'all .3s' }} />
            ))}
          </div>
          {children}
        </>
      ) : (
        <div className="center" style={{ gap: 12, paddingTop: 20 }}>
          <Confetti />
          <Noor mood="cheer" size={200} />
          <div className="card center pop-in" style={{ gap: 8 }}>
            <div className="h1">Well done!</div>
            <div className="ur" style={{ fontSize: 30 }}>شاباش!</div>
            <div className="row" style={{ justifyContent: 'center' }}>
              {Array.from({ length: 3 }, (_, k) => <span key={k} className="pop-in" style={{ width: 70, animationDelay: `${k * 200}ms` }}><Icon.star /></span>)}
            </div>
            <div className="row" style={{ justifyContent: 'center' }}>
              <button className="btn" onClick={onRestart}><Icon.replay /> Play again</button>
              <button className="btn mint" onClick={() => nav('/games')}>More games</button>
            </div>
          </div>
        </div>
      )}
    </Page>
  )
}

/** Small state helper for N-round games. */
export function useRounds(total: number) {
  const [round, setRound] = useState(0)
  const [seed, setSeed] = useState(0)
  return {
    round, seed, total,
    finished: round >= total,
    next: () => setRound(r => r + 1),
    restart: () => { setRound(0); setSeed(s => s + 1) },
  }
}

export function ChoiceCard({ children, onClick, state, size = 170 }: { children: ReactNode; onClick: () => void; state?: 'right' | 'wrong' | null; size?: number }) {
  return (
    <button className={`tile ${state === 'wrong' ? 'shake-soft' : ''} ${state === 'right' ? 'wiggle' : ''}`}
      style={{ width: size, minHeight: size, background: state === 'right' ? '#C9F2D9' : undefined, borderColor: state === 'right' ? '#2E9E5B' : undefined }}
      onClick={onClick}>
      {children}
    </button>
  )
}

export function useBand() {
  return useStore().profile?.band
}
