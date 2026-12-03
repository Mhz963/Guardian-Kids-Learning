import type { ReactNode } from 'react'

export type Bg = 'sky' | 'grass' | 'night' | 'home' | 'sea' | 'forest' | 'desert' | 'school' | 'farm' | 'candy'

function Cloud({ x, y, s = 1, slow = false }: { x: number; y: number; s?: number; slow?: boolean }) {
  return (
    <g className={`cloud-drift ${slow ? 'slow' : ''}`}>
      <g transform={`translate(${x} ${y}) scale(${s})`} fill="#FFFFFF" opacity="0.95">
        <ellipse cx="0" cy="0" rx="46" ry="22" />
        <circle cx="-22" cy="-10" r="20" />
        <circle cx="10" cy="-20" r="26" />
        <circle cx="34" cy="-6" r="18" />
      </g>
    </g>
  )
}

function Sun({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className="spin-slow">
        {Array.from({ length: 12 }, (_, i) => (
          <rect key={i} x="-4" y="-78" width="8" height="22" rx="4" fill="#FFD966" transform={`rotate(${i * 30})`} />
        ))}
      </g>
      <circle r="46" fill="#FFE27A" stroke="#F2C14E" strokeWidth="5" />
    </g>
  )
}

function Stars() {
  const pts = [[80, 90], [220, 60], [380, 140], [520, 70], [700, 120], [860, 50], [1040, 110], [1180, 70], [1320, 150], [160, 240], [620, 230], [980, 220], [1260, 260], [460, 300], [820, 320]]
  return (
    <g>
      {pts.map(([x, y], i) => (
        <path key={i} className="twinkle" style={{ animationDelay: `${(i % 5) * 0.5}s` }}
          d={`M${x} ${y - 10} L${x + 3} ${y - 3} L${x + 10} ${y} L${x + 3} ${y + 3} L${x} ${y + 10} L${x - 3} ${y + 3} L${x - 10} ${y} L${x - 3} ${y - 3} Z`}
          fill="#FFF3B0" />
      ))}
    </g>
  )
}

function Hills({ c1 = '#8FDCC2', c2 = '#7ED67A' }) {
  return (
    <g>
      <path d="M0 640 C 240 540, 420 560, 640 620 C 860 680, 1080 540, 1440 600 L1440 900 L0 900 Z" fill={c1} />
      <path d="M0 720 C 300 640, 560 700, 820 690 C 1080 680, 1240 620, 1440 680 L1440 900 L0 900 Z" fill={c2} />
    </g>
  )
}

/** Full-screen illustrated background used behind every page. */
export default function Scene({ bg = 'sky', children }: { bg?: Bg | string; children?: ReactNode }) {
  let content: ReactNode
  switch (bg) {
    case 'night':
      content = (
        <>
          <rect width="1440" height="900" fill="#24306B" />
          <rect y="450" width="1440" height="450" fill="#2E3D80" />
          <Stars />
          <g transform="translate(1180 160)"><circle r="60" fill="#FFF3B0" /><circle cx="26" cy="-14" r="54" fill="#24306B" /></g>
          <path d="M0 740 C 300 680, 600 720, 900 700 C 1150 690, 1300 660, 1440 690 L1440 900 L0 900 Z" fill="#1F2A5C" />
        </>
      )
      break
    case 'home':
      content = (
        <>
          <rect width="1440" height="900" fill="#FFE9D2" />
          <g opacity="0.5" fill="#FFD9B5">{Array.from({ length: 16 }, (_, i) => <rect key={i} x={i * 96} y="0" width="44" height="640" />)}</g>
          <rect y="640" width="1440" height="260" fill="#E8B98A" />
          <rect y="640" width="1440" height="14" fill="#D29A66" />
          <g transform="translate(1040 120)"><rect width="260" height="220" rx="14" fill="#BDE6FF" stroke="#8A5A3B" strokeWidth="14" /><path d="M130 0v220M0 110h260" stroke="#8A5A3B" strokeWidth="10" /></g>
          <ellipse cx="420" cy="760" rx="260" ry="40" fill="#FF8A80" opacity="0.55" />
        </>
      )
      break
    case 'sea':
      content = (
        <>
          <rect width="1440" height="900" fill="#9ED8F7" />
          <Sun x={240} y={150} />
          <Cloud x={700} y={140} /><Cloud x={1100} y={90} s={0.8} slow />
          <path d="M0 520 Q 90 490 180 520 T 360 520 T 540 520 T 720 520 T 900 520 T 1080 520 T 1260 520 T 1440 520 V900 H0Z" fill="#3FA3DD" />
          <path d="M0 600 Q 90 570 180 600 T 360 600 T 540 600 T 720 600 T 900 600 T 1080 600 T 1260 600 T 1440 600 V900 H0Z" fill="#2E8BC9" />
          <path d="M0 760 C 300 720, 700 780, 1440 740 V900 H0Z" fill="#F6DFA4" />
        </>
      )
      break
    case 'forest':
      content = (
        <>
          <rect width="1440" height="900" fill="#BDEBD6" />
          <Cloud x={300} y={120} /><Cloud x={1000} y={170} s={0.7} slow />
          {Array.from({ length: 9 }, (_, i) => (
            <g key={i} transform={`translate(${80 + i * 165} ${520 + (i % 2) * 40})`}>
              <rect x="-12" y="40" width="24" height="120" rx="6" fill="#9C6B43" />
              <circle cy="0" r="80" fill={i % 2 ? '#5DBB63' : '#4FA85A'} />
              <circle cx="-40" cy="30" r="50" fill={i % 2 ? '#6CCB72' : '#5DBB63'} />
            </g>
          ))}
          <rect y="720" width="1440" height="180" fill="#7ED67A" />
        </>
      )
      break
    case 'desert':
      content = (
        <>
          <rect width="1440" height="900" fill="#FFE6B3" />
          <Sun x={1180} y={170} />
          <path d="M0 620 C 300 520, 540 600, 760 590 C 1000 580, 1200 500, 1440 560 V900 H0Z" fill="#F5C77E" />
          <path d="M0 740 C 380 660, 760 760, 1440 690 V900 H0Z" fill="#EDB461" />
        </>
      )
      break
    case 'school':
      content = (
        <>
          <rect width="1440" height="900" fill="#E6F4FF" />
          <rect x="260" y="110" width="920" height="420" rx="20" fill="#2F6E5A" stroke="#8A5A3B" strokeWidth="18" />
          <rect y="660" width="1440" height="240" fill="#C9A27A" />
        </>
      )
      break
    case 'candy':
      content = (
        <>
          <rect width="1440" height="900" fill="#FDE7F1" />
          <g opacity="0.55">{Array.from({ length: 30 }, (_, i) => <circle key={i} cx={(i * 197) % 1440} cy={(i * 131) % 900} r={14 + (i % 4) * 8} fill={['#C7B3F5', '#FFD966', '#8FDCC2', '#7EC8F2'][i % 4]} />)}</g>
        </>
      )
      break
    case 'grass':
    case 'farm':
      content = (
        <>
          <rect width="1440" height="900" fill="#A8DDF7" />
          <Sun x={1220} y={140} />
          <Cloud x={260} y={130} /><Cloud x={760} y={90} s={0.8} slow /><Cloud x={1040} y={220} s={0.6} />
          <Hills />
          {bg === 'farm' && (
            <g stroke="#8A5A3B" strokeWidth="10" strokeLinecap="round">
              {Array.from({ length: 16 }, (_, i) => <line key={i} x1={i * 96 + 20} y1="700" x2={i * 96 + 20} y2="800" />)}
              <line x1="0" y1="725" x2="1440" y2="725" /><line x1="0" y1="770" x2="1440" y2="770" />
            </g>
          )}
        </>
      )
      break
    default:
      content = (
        <>
          <rect width="1440" height="900" fill="#BFE6FA" />
          <rect y="0" width="1440" height="420" fill="#A8DDF7" />
          <Sun x={1220} y={140} />
          <Cloud x={200} y={140} /><Cloud x={700} y={100} s={0.9} slow /><Cloud x={1000} y={260} s={0.6} />
          <Hills c1="#BDEBD6" c2="#A6E3C8" />
        </>
      )
  }
  return (
    <div className="scene" aria-hidden>
      <svg className="bg" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice">{content}</svg>
      {children}
    </div>
  )
}
