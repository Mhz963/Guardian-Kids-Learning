import { useId } from 'react'
import './noor.css'

export type NoorMood = 'idle' | 'wave' | 'cheer' | 'talk' | 'think' | 'sleep' | 'fly'

type Props = { mood?: NoorMood; size?: number; className?: string; onClick?: () => void; title?: string }

const LINE = '#2B3550'

/** Noor: the little guardian of light. A chibi character in pure SVG, animated with CSS per mood. */
export default function Noor({ mood = 'idle', size = 160, className = '', onClick, title = 'Noor' }: Props) {
  const uid = useId().replace(/:/g, '')
  const g = (n: string) => `noor-${n}-${uid}`
  const url = (n: string) => `url(#${g(n)})`
  const sleeping = mood === 'sleep'
  return (
    <svg
      viewBox="0 0 200 220"
      width={size}
      height={size * 1.1}
      className={`noor noor-${mood} ${className}`}
      onClick={onClick}
      role="img"
      aria-label={title}
    >
      <defs>
        <radialGradient id={g('glow')}>
          <stop offset="0%" stopColor="#FFF6C4" stopOpacity="0.95" />
          <stop offset="50%" stopColor="#FFE38A" stopOpacity="0.38" />
          <stop offset="100%" stopColor="#FFE38A" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={g('skin')} cx="45%" cy="40%" r="65%">
          <stop offset="0%" stopColor="#FFF7EA" />
          <stop offset="70%" stopColor="#FFE6C7" />
          <stop offset="100%" stopColor="#F9D2A8" />
        </radialGradient>
        <linearGradient id={g('hair')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFE27A" />
          <stop offset="100%" stopColor="#F0B429" />
        </linearGradient>
        <linearGradient id={g('robe')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#A9DDFB" />
          <stop offset="100%" stopColor="#5EB3EA" />
        </linearGradient>
        <linearGradient id={g('wing')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#FFE9A6" />
        </linearGradient>
        <radialGradient id={g('eye')} cx="50%" cy="35%" r="70%">
          <stop offset="0%" stopColor="#3B4F86" />
          <stop offset="100%" stopColor="#1B2A4A" />
        </radialGradient>
      </defs>

      <g className="noor-all">
        {/* soft light behind */}
        <circle className="noor-halo" cx="100" cy="112" r="98" fill={url('glow')} />

        {/* wings */}
        <g className="noor-wing noor-wing-l">
          <path d="M76 146 C 58 114, 24 104, 12 122 C 4 136, 16 148, 30 148 C 18 156, 24 172, 42 168 C 38 180, 54 186, 66 172 C 72 164, 76 156, 76 146 Z"
            fill={url('wing')} stroke="#D9A92B" strokeWidth="3" strokeLinejoin="round" />
          <path d="M70 148 C 56 132, 38 126, 24 128 M70 156 C 58 150, 46 150, 36 156 M70 164 C 64 164, 58 168, 52 174" fill="none" stroke="#F0C75A" strokeWidth="2.5" strokeLinecap="round" />
        </g>
        <g className="noor-wing noor-wing-r">
          <path d="M124 146 C 142 114, 176 104, 188 122 C 196 136, 184 148, 170 148 C 182 156, 176 172, 158 168 C 162 180, 146 186, 134 172 C 128 164, 124 156, 124 146 Z"
            fill={url('wing')} stroke="#D9A92B" strokeWidth="3" strokeLinejoin="round" />
          <path d="M130 148 C 144 132, 162 126, 176 128 M130 156 C 142 150, 154 150, 164 156 M130 164 C 136 164, 142 168, 148 174" fill="none" stroke="#F0C75A" strokeWidth="2.5" strokeLinecap="round" />
        </g>

        {/* little shoes */}
        <ellipse cx="87" cy="204" rx="11" ry="7" fill="#F6C453" stroke={LINE} strokeWidth="3" />
        <ellipse cx="113" cy="204" rx="11" ry="7" fill="#F6C453" stroke={LINE} strokeWidth="3" />

        {/* robe */}
        <path d="M76 140 C 88 134, 112 134, 124 140 L 140 194 C 120 206, 80 206, 60 194 Z" fill={url('robe')} stroke={LINE} strokeWidth="3.5" strokeLinejoin="round" />
        <path d="M63 186 C 84 197, 116 197, 137 186" fill="none" stroke="#FFD966" strokeWidth="5" strokeLinecap="round" />
        <path d="M100 160 l4 8 l9 1 l-7 6 l2 9 l-8 -5 l-8 5 l2 -9 l-7 -6 l9 -1 Z" fill="#FFD966" stroke="#C9A227" strokeWidth="2" strokeLinejoin="round" />
        {/* collar */}
        <path d="M80 140 C 90 150, 110 150, 120 140" fill="#FFF4D2" stroke={LINE} strokeWidth="3" strokeLinejoin="round" />

        {/* head */}
        <circle cx="100" cy="98" r="50" fill={url('skin')} stroke={LINE} strokeWidth="3.5" />

        {/* glowing hair */}
        <path
          d="M50 104 C 42 62, 70 40, 100 40 C 132 40, 158 62, 150 104 C 146 88, 136 76, 120 72 C 124 80, 122 86, 116 90 C 110 78, 96 72, 84 74 C 86 80, 84 84, 80 86 C 74 80, 70 76, 68 74 C 58 82, 52 92, 50 104 Z"
          fill={url('hair')} stroke={LINE} strokeWidth="3.5" strokeLinejoin="round"
        />
        <path d="M100 41 C 94 30, 102 20, 112 24 C 108 26, 106 30, 108 36" fill={url('hair')} stroke={LINE} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
        <path d="M70 58 C 78 50, 90 47, 100 48 M128 54 C 136 60, 142 70, 144 80" fill="none" stroke="#FFF3B8" strokeWidth="4" strokeLinecap="round" opacity="0.9" />

        {/* cheeks */}
        <ellipse cx="72" cy="120" rx="9" ry="5.5" fill="#FF9EAA" opacity="0.75" />
        <ellipse cx="128" cy="120" rx="9" ry="5.5" fill="#FF9EAA" opacity="0.75" />

        {/* eyes */}
        {sleeping ? (
          <g fill="none" stroke="#1B2A4A" strokeWidth="4" strokeLinecap="round">
            <path d="M73 106 Q 82 113, 91 106" />
            <path d="M109 106 Q 118 113, 127 106" />
          </g>
        ) : (
          <g className="noor-eyes">
            <ellipse cx="82" cy="105" rx="10" ry="12.5" fill={url('eye')} />
            <ellipse cx="118" cy="105" rx="10" ry="12.5" fill={url('eye')} />
            <circle cx="86" cy="99" r="4.6" fill="#FFFFFF" />
            <circle cx="122" cy="99" r="4.6" fill="#FFFFFF" />
            <circle cx="78.5" cy="110" r="2.2" fill="#FFFFFF" opacity="0.85" />
            <circle cx="114.5" cy="110" r="2.2" fill="#FFFFFF" opacity="0.85" />
          </g>
        )}

        {/* mouth */}
        {mood === 'talk' ? (
          <ellipse className="noor-mouth-talk" cx="100" cy="126" rx="7" ry="6" fill="#D9475A" stroke="#1B2A4A" strokeWidth="2.5" />
        ) : mood === 'cheer' ? (
          <path d="M88 122 Q 100 140, 112 122 Z" fill="#D9475A" stroke="#1B2A4A" strokeWidth="2.5" strokeLinejoin="round" />
        ) : mood === 'think' ? (
          <path d="M93 127 Q 100 123, 107 127" fill="none" stroke="#1B2A4A" strokeWidth="3.5" strokeLinecap="round" />
        ) : sleeping ? (
          <ellipse cx="100" cy="127" rx="4" ry="3.2" fill="#1B2A4A" />
        ) : (
          <path d="M90 123 Q 100 133, 110 123" fill="none" stroke="#1B2A4A" strokeWidth="3.5" strokeLinecap="round" />
        )}

        {/* arms */}
        <g className="noor-arm noor-arm-l">
          <path d="M78 150 C 68 160, 62 170, 62 180" fill="none" stroke={LINE} strokeWidth="14" strokeLinecap="round" />
          <path d="M78 150 C 68 160, 62 170, 62 180" fill="none" stroke="#8FD0F6" strokeWidth="8" strokeLinecap="round" />
          <circle cx="62" cy="183" r="7" fill="#FFE6C7" stroke={LINE} strokeWidth="3" />
        </g>
        <g className="noor-arm noor-arm-r">
          <path d="M122 150 C 132 160, 138 170, 138 180" fill="none" stroke={LINE} strokeWidth="14" strokeLinecap="round" />
          <path d="M122 150 C 132 160, 138 170, 138 180" fill="none" stroke="#8FD0F6" strokeWidth="8" strokeLinecap="round" />
          <circle cx="138" cy="183" r="7" fill="#FFE6C7" stroke={LINE} strokeWidth="3" />
        </g>

        {/* guiding star */}
        <g className="noor-star">
          <path d="M100 2 L106 15 L120 16.5 L109.5 25.5 L113 39 L100 31.5 L87 39 L90.5 25.5 L80 16.5 L94 15 Z"
            fill="#FFD966" stroke="#C9A227" strokeWidth="3" strokeLinejoin="round" />
          <circle cx="96" cy="17" r="2.4" fill="#FFFFFF" opacity="0.9" />
        </g>
        <g className="noor-glints" fill="#FFF3B0">
          <path d="M44 52 l2.5 6 l6 2.5 l-6 2.5 l-2.5 6 l-2.5 -6 l-6 -2.5 l6 -2.5 Z" />
          <path d="M160 40 l2 5 l5 2 l-5 2 l-2 5 l-2 -5 l-5 -2 l5 -2 Z" />
        </g>

        {mood === 'cheer' && (
          <g className="noor-sparkles" fill="#FFD966" stroke="#C9A227" strokeWidth="2">
            <path d="M26 86 l4 10 l10 4 l-10 4 l-4 10 l-4 -10 l-10 -4 l10 -4 Z" />
            <path d="M176 80 l3 8 l8 3 l-8 3 l-3 8 l-3 -8 l-8 -3 l8 -3 Z" />
            <path d="M168 192 l3 7 l7 3 l-7 3 l-3 7 l-3 -7 l-7 -3 l7 -3 Z" />
          </g>
        )}
        {sleeping && (
          <g className="noor-zz" fill="#FFFFFF" stroke={LINE} strokeWidth="2">
            <circle cx="150" cy="70" r="5" />
            <circle cx="163" cy="54" r="7" />
            <circle cx="180" cy="34" r="9" />
          </g>
        )}
      </g>
    </svg>
  )
}
