import { useEffect, useRef, useState } from 'react'
import { playRecording, sfx, stopVoice } from '../audio'
import { arWords, ayahWordAudio, wordAudio } from '../recitation'
import { Icon } from './icons'

/* Arabic text where every word that has a real recording can be tapped to hear it.
 * Words without a recording are shown plainly, so a child is never given a wrong sound. */
export function useWordAudio(text: string, verse?: [number, number]) {
  const words = arWords(text)
  const srcs = words.map((w, i) => (verse ? ayahWordAudio(verse[0], verse[1], i) : wordAudio(w)))
  return { words, srcs, all: srcs.length > 0 && srcs.every(Boolean), some: srcs.some(Boolean) }
}

export function ArabicWords({ text, verse, style, className = 'arabic', on, onTap }: {
  text: string; verse?: [number, number]; style?: React.CSSProperties; className?: string; on?: number; onTap?: (i: number) => void
}) {
  const { words, srcs } = useWordAudio(text, verse)
  const [lit, setLit] = useState(-1)
  const tap = async (i: number) => {
    onTap?.(i)
    setLit(i)
    await playRecording(srcs[i]!)
    setLit(v => (v === i ? -1 : v))
  }
  const cur = on ?? lit
  return (
    <p className={className} dir="rtl" style={{ margin: 0, ...style }}>
      {words.map((w, i) => (
        <span key={i}>
          {srcs[i]
            ? <span role="button" tabIndex={0} className={`ar-word ${cur === i ? 'on' : ''}`} onClick={e => { e.stopPropagation(); tap(i) }}
                onKeyDown={e => { if (e.key === 'Enter') tap(i) }}>{w}</span>
            : <span>{w}</span>}
          {i < words.length - 1 ? ' ' : ''}
        </span>
      ))}
    </p>
  )
}

/** Plays every word one after another, lighting each word up. Only offered when every word has a recording. */
export function WordByWord({ text, onWord }: { text: string; onWord: (i: number) => void }) {
  const { srcs, all } = useWordAudio(text)
  const [playing, setPlaying] = useState(false)
  const run = useRef(0)
  useEffect(() => () => { run.current++ }, [])
  if (!all) return null
  const play = async () => {
    const my = ++run.current
    sfx('tap', 0.3)
    setPlaying(true)
    for (let i = 0; i < srcs.length; i++) {
      if (my !== run.current) return
      onWord(i)
      if (!(await playRecording(srcs[i]!))) break
    }
    if (my === run.current) { setPlaying(false); onWord(-1) }
  }
  const stop = () => { run.current++; stopVoice(); setPlaying(false); onWord(-1) }
  return playing
    ? <button className="btn white" onClick={stop}><Icon.pause /> Stop</button>
    : <button className="btn mint" onClick={play}><Icon.speaker /> Word by word</button>
}

export const AR_WORD_CSS = `
.ar-word { cursor: pointer; border-radius: 10px; padding: 0 .08em; border-bottom: 2px dotted rgba(30,107,82,.45); transition: background .2s; }
.ar-word:hover { background: rgba(255,241,184,.6); }
.ar-word.on { background: #FFE27A; border-bottom-color: transparent; }
`
