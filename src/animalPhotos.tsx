import { useState, type CSSProperties } from 'react'
import Art from './art'
import PHOTOS from './data/credits-photos.json'

/* Real animal photos (free-licence pictures from Wikimedia Commons, credited in src/data/credits-photos.json).
 * They are plain files in public/animals/<animal id>.webp, loaded like any picture, so if a browser extension
 * blocks one photo only that picture is missing and the page still works. Anything without a photo keeps its drawing. */
const HAS = new Set(PHOTOS.map(p => p.what.toLowerCase()))

export const animalPhoto = (id: string): string | undefined =>
  HAS.has(id.toLowerCase()) ? `${import.meta.env.BASE_URL}animals/${id.toLowerCase()}.webp` : undefined

/** The animal's photo in a rounded frame, or its drawing when there is no photo. */
export function AnimalPic({ id, art, size = 120, wide = false, className = '', style }: {
  id: string; art?: string | null; size?: number; wide?: boolean; className?: string; style?: CSSProperties
}) {
  const [failed, setFailed] = useState(false)
  const src = failed ? undefined : animalPhoto(id)
  if (!src) return art ? <Art id={art} size={size} className={className} /> : null
  return (
    <img src={src} alt="" draggable={false} className="animal-photo" loading="lazy" decoding="async" onError={() => setFailed(true)}
      style={{ width: wide ? size * 4 / 3 : size, height: size, ...style }} />
  )
}
