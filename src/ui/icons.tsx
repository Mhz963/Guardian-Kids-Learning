const S = { fill: 'none', stroke: '#1B2A4A', strokeWidth: 3.2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }

export const Icon = {
  home: () => (
    <svg viewBox="0 0 32 32"><path {...S} d="M5 15 16 6l11 9" /><path {...S} fill="#FFD966" d="M8 13v13h6v-7h4v7h6V13" /></svg>
  ),
  back: () => (
    <svg viewBox="0 0 32 32" className="dir-flip"><path {...S} strokeWidth={4} d="M19 7 10 16l9 9" /></svg>
  ),
  next: () => (
    <svg viewBox="0 0 32 32" className="dir-flip"><path {...S} strokeWidth={4} d="M13 7l9 9-9 9" /></svg>
  ),
  speaker: () => (
    <svg viewBox="0 0 32 32"><path {...S} fill="#FFD966" d="M5 12h5l7-6v20l-7-6H5z" /><path {...S} d="M21 11c2 2.5 2 7.5 0 10M24.5 8c4 4.5 4 11.5 0 16" /></svg>
  ),
  play: () => (
    <svg viewBox="0 0 32 32"><path {...S} fill="#8FDCC2" d="M10 6v20l17-10z" /></svg>
  ),
  pause: () => (
    <svg viewBox="0 0 32 32"><rect {...S} fill="#FFD966" x="8" y="6" width="5.5" height="20" rx="2" /><rect {...S} fill="#FFD966" x="18.5" y="6" width="5.5" height="20" rx="2" /></svg>
  ),
  replay: () => (
    <svg viewBox="0 0 32 32"><path {...S} d="M7 16a9 9 0 1 0 3-6.7" /><path {...S} d="M6 5v6h6" /></svg>
  ),
  star: () => (
    <svg viewBox="0 0 32 32"><path d="M16 3l3.9 8 8.7 1.1-6.4 6 1.7 8.7L16 22.6l-7.9 4.2 1.7-8.7-6.4-6 8.7-1.1z" fill="#FFD966" stroke="#C9A227" strokeWidth={2.2} strokeLinejoin="round" /></svg>
  ),
  lock: () => (
    <svg viewBox="0 0 32 32"><rect {...S} fill="#C7B3F5" x="7" y="14" width="18" height="13" rx="3" /><path {...S} d="M11 14v-4a5 5 0 0 1 10 0v4" /></svg>
  ),
  gear: () => (
    <svg viewBox="0 0 32 32"><circle {...S} fill="#C7B3F5" cx="16" cy="16" r="5" /><path {...S} d="M16 3v4M16 25v4M3 16h4M25 16h4M6.8 6.8l2.8 2.8M22.4 22.4l2.8 2.8M6.8 25.2l2.8-2.8M22.4 9.6l2.8-2.8" /></svg>
  ),
  check: () => (
    <svg viewBox="0 0 32 32"><path {...S} strokeWidth={4.5} stroke="#2E9E5B" d="M7 17l6 6 12-13" /></svg>
  ),
  eraser: () => (
    <svg viewBox="0 0 32 32"><path {...S} fill="#FFC9A8" d="M5 21 17 9l8 8-8 8H11z" /><path {...S} d="M12 25h15" /></svg>
  ),
  shuffle: () => (
    <svg viewBox="0 0 32 32"><path {...S} d="M4 10h5c6 0 8 12 14 12h5M4 22h5c2.5 0 4-2 5.5-4.5M18 10.5c1.4-.4 3-.5 5-.5h5M24 6l4 4-4 4M24 18l4 4-4 4" /></svg>
  ),
  pencil: () => (
    <svg viewBox="0 0 32 32"><path {...S} fill="#FFD966" d="M6 26l2-7L21 6l5 5L13 24z" /><path {...S} d="M18 9l5 5M6 26l7-2" /></svg>
  ),
  user: () => (
    <svg viewBox="0 0 32 32"><circle {...S} fill="#FFC9A8" cx="16" cy="11" r="6" /><path {...S} fill="#7EC8F2" d="M5 28c1-6 5.5-9 11-9s10 3 11 9z" /></svg>
  ),
}
export type IconName = keyof typeof Icon
