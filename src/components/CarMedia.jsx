import { useEffect, useRef, useState } from 'react'
import { CAR_VIDEOS, thumbOf, videoPoster } from '../data/cars.js'
import { cn } from '../lib/format.js'

const checked = new Map()
/** 영상 파일을 올릴 수 없는 환경에서는 같은 이름의 gif로 대신합니다. */
const hasVideo = (src) => {
  if (!checked.has(src)) checked.set(src, fetch(src, { method: 'HEAD' }).then((r) => r.ok).catch(() => false))
  return checked.get(src)
}

/** 주행 영상이 있는 차는 영상, 없는 차는 대표 사진. 화면에 보일 때만 재생합니다. */
export default function CarMedia({ car, eager, active = true, kind = 'car', className }) {
  const clip = CAR_VIDEOS[car.id]
  const [mode, setMode] = useState('poster')
  const [still] = useState(() => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
  const ref = useRef(null)

  useEffect(() => {
    if (!clip || still) return undefined
    let off = false
    hasVideo(clip).then((ok) => { if (!off) setMode(ok ? 'video' : 'gif') })
    return () => { off = true }
  }, [clip, still])

  useEffect(() => {
    const v = ref.current
    if (mode !== 'video' || !v) return undefined
    v.muted = true
    if (!active) { v.pause(); return undefined }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) v.play().catch(() => {}); else v.pause() }, { threshold: 0.2 })
    io.observe(v)
    return () => io.disconnect()
  }, [mode, active])

  const cls = cn('h-full w-full object-cover', className)
  if (clip && mode === 'video') {
    return <video ref={ref} src={clip} poster={videoPoster(clip)} muted loop playsInline preload={eager ? 'auto' : 'metadata'} onError={() => setMode('gif')} aria-hidden="true" tabIndex={-1} data-testid={`${kind}-video-${car.id}`} className={cls} />
  }
  const src = !clip ? car.images[0] : mode === 'gif' ? clip.replace(/\.mp4$/, '.gif') : videoPoster(clip)
  const sizes = !clip && kind === 'car' ? { srcSet: `${thumbOf(src)} 640w, ${src} 1600w`, sizes: '(min-width: 1280px) 310px, (min-width: 640px) 45vw, 92vw' } : {}
  return <img {...sizes} src={src} alt="" loading={eager ? 'eager' : 'lazy'} data-testid={clip && mode === 'gif' ? `${kind}-gif-${car.id}` : undefined} className={cls} />
}
