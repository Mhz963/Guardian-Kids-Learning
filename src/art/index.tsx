import type { CSSProperties } from 'react'
import type { ArtFn } from './types'

// Collect every exported record from the art files (animals, food, objects, ...).
const modules = import.meta.glob<Record<string, Record<string, ArtFn>>>('./*.tsx', { eager: true })
export const ART: Record<string, ArtFn> = {}
for (const [path, mod] of Object.entries(modules)) {
  if (path.endsWith('index.tsx')) continue
  for (const rec of Object.values(mod)) {
    if (rec && typeof rec === 'object' && !Array.isArray(rec)) Object.assign(ART, rec)
  }
}

export const ART_IDS = Object.keys(ART)
export const hasArt = (id?: string | null) => !!id && id in ART

type Props = { id?: string | null; size?: number | string; className?: string; style?: CSSProperties; label?: string }

/** Renders one illustration from the art library. Unknown ids render a soft placeholder star. */
export default function Art({ id, size = 100, className = '', style, label }: Props) {
  const fn = id ? ART[id] : undefined
  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      className={`art ${className}`}
      style={style}
      role="img"
      aria-label={label ?? id ?? ''}
    >
      {fn ? fn() : (
        <path
          d="M50 12 L60 38 L88 40 L66 58 L74 86 L50 70 L26 86 L34 58 L12 40 L40 38 Z"
          fill="#FFD966" stroke="#2B3550" strokeWidth={2.5} strokeLinejoin="round"
        />
      )}
    </svg>
  )
}
