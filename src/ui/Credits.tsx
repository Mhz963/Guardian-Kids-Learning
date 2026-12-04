import { load, POEMS } from '../data'

/* Who made the outside material used in the app: animal sound recordings, banknote pictures and rhyme videos. */
type Credit = { what: string; author: string; licence: string; source: string }
const SOUNDS = load<Credit[]>('credits-sounds', [])
const PHOTOS = load<Credit[]>('credits-photos', [])
const NOTES = load<{ en: string; side?: string; author: string; licence: string; source: string; draw?: boolean }[]>('banknotes', []).filter(n => !n.draw)

export default function Credits() {
  const channels = [...new Set(POEMS.map(p => p.channel))].sort()
  const sec = (title: string, rows: { what: string; who: string; src?: string }[]) => rows.length > 0 && (
    <details style={{ fontSize: 15 }}>
      <summary style={{ fontWeight: 800, cursor: 'pointer' }}>{title} ({rows.length})</summary>
      <ul style={{ margin: '6px 0 0', paddingLeft: 20, lineHeight: 1.5 }}>
        {rows.map((r, k) => <li key={k}>{r.what}: {r.who}{r.src && <> (<a href={r.src} target="_blank" rel="noreferrer">source</a>)</>}</li>)}
      </ul>
    </details>
  )
  return (
    <div style={{ display: 'grid', gap: 6 }}>
      <span style={{ fontWeight: 900, fontSize: 18 }}>Credits</span>
      {sec('Animal photos, Wikimedia Commons', PHOTOS.map(c => ({ what: c.what, who: `${c.author}, ${c.licence}`, src: c.source })))}
      {sec('Animal sounds, Wikimedia Commons', SOUNDS.map(c => ({ what: c.what, who: `${c.author}, ${c.licence}`, src: c.source })))}
      {sec('Money pictures', NOTES.map(n => ({ what: `${n.en}${n.side ? ` (${n.side})` : ''}`, who: `${n.author}, ${n.licence}`, src: n.source || undefined })))}
      {sec('Rhyme and poem videos, played from these YouTube channels', channels.map(c => ({ what: c, who: `${POEMS.filter(p => p.channel === c).length} videos` })))}
      {sec('Quran recitation', [
        { what: 'Sheikh Mahmoud Khalil Al-Husary (teaching style)', who: 'EveryAyah.com', src: 'https://everyayah.com' },
        { what: 'Word timings used to play part of a verse', who: 'Quran.com', src: 'https://quran.com' },
        { what: 'The six Kalimas', who: 'Hawk786, Wikimedia Commons, CC BY 3.0 (1, 2, 5) and CC BY-SA 3.0 (3, 4, 6)', src: 'https://en.wikipedia.org/wiki/Six_Kalmas' },
      ])}
    </div>
  )
}
