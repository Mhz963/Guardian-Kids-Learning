import { useEffect, useRef, useState } from 'react'
import Art from '../art'

/** A child's picture: their own photo when they added one, otherwise the drawn avatar. */
export default function Avatar({ p, size = 96, className = '' }: { p: { avatar: string; photo?: string; name?: string }; size?: number; className?: string }) {
  if (p.photo) {
    return (
      <img src={p.photo} alt={p.name ?? 'photo'} width={size} height={size} className={className}
        style={{ width: size, height: size, borderRadius: '50%', objectFit: 'cover', border: '4px solid #2B3550', background: '#fff', display: 'block' }} />
    )
  }
  return <Art id={p.avatar} size={size} className={className} />
}

const OUT = 320

/** Crop the middle square of an image and shrink it so it stays small on the device. */
function toSquare(src: CanvasImageSource, w: number, h: number) {
  const c = document.createElement('canvas')
  c.width = OUT; c.height = OUT
  const s = Math.min(w, h)
  c.getContext('2d')!.drawImage(src, (w - s) / 2, (h - s) / 2, s, s, 0, 0, OUT, OUT)
  return c.toDataURL('image/jpeg', 0.85)
}

export function fileToPhoto(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => { URL.revokeObjectURL(url); resolve(toSquare(img, img.naturalWidth, img.naturalHeight)) }
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Could not read that picture')) }
    img.src = url
  })
}

/** Live camera view for computers without a phone camera picker. */
export function CameraBox({ onShot, onClose }: { onShot: (photo: string) => void; onClose: () => void }) {
  const video = useRef<HTMLVideoElement>(null)
  const [err, setErr] = useState('')
  useEffect(() => {
    let stream: MediaStream | null = null
    navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: 640, height: 640 }, audio: false })
      .then(s => { stream = s; if (video.current) { video.current.srcObject = s; video.current.play().catch(() => {}) } })
      .catch(() => setErr('The camera could not start. Please allow the camera, or choose a photo instead.'))
    return () => stream?.getTracks().forEach(t => t.stop())
  }, [])
  const shoot = () => {
    const v = video.current
    if (!v || !v.videoWidth) return
    // mirror the shot so it matches what the child saw
    const c = document.createElement('canvas')
    c.width = v.videoWidth; c.height = v.videoHeight
    const g = c.getContext('2d')!
    g.translate(c.width, 0); g.scale(-1, 1); g.drawImage(v, 0, 0)
    onShot(toSquare(c, c.width, c.height))
  }
  return (
    <div className="overlay" onClick={onClose}>
      <div className="card center pop-in" style={{ gap: 12 }} onClick={e => e.stopPropagation()}>
        {err ? <p style={{ maxWidth: 360, textAlign: 'center', fontWeight: 700 }}>{err}</p>
          : <video ref={video} playsInline muted style={{ width: 'min(72vw, 360px)', aspectRatio: '1', objectFit: 'cover', borderRadius: '50%', border: '5px solid #2B3550', transform: 'scaleX(-1)', background: '#222' }} />}
        <div className="row" style={{ justifyContent: 'center' }}>
          <button className="btn white" onClick={onClose}>Cancel</button>
          {!err && <button className="btn" onClick={shoot}>Take photo</button>}
        </div>
      </div>
    </div>
  )
}
