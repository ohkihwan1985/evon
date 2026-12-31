import { useEffect, useRef, useState } from 'react'
import { cn } from '../lib/format.js'
import { thumbOf } from '../data/cars.js'
import { IconChevronLeft, IconChevronRight } from './Icons.jsx'

export default function Gallery({ images, captions = [], alt }) {
  const [index, setIndex] = useState(0)
  const total = images.length
  const strip = useRef(null)
  const startX = useRef(null)
  // 보고 있는 사진과 앞뒤 사진만 미리 받습니다.
  const seen = useRef(new Set())
  ;[index, (index + 1) % total, (index - 1 + total) % total].forEach((i) => seen.current.add(i))
  const go = (n) => setIndex(((n % total) + total) % total)

  useEffect(() => {
    const el = strip.current
    const t = el?.children[index]
    if (t) el.scrollTo({ left: t.offsetLeft - (el.clientWidth - t.clientWidth) / 2, behavior: 'smooth' })
  }, [index])

  const onKeyDown = (e) => {
    if (total < 2 || !['ArrowLeft', 'ArrowRight'].includes(e.key)) return
    e.preventDefault()
    go(index + (e.key === 'ArrowLeft' ? -1 : 1))
  }
  const onTouchEnd = (e) => {
    if (startX.current === null || total < 2) return
    const dx = e.changedTouches[0].clientX - startX.current
    startX.current = null
    if (Math.abs(dx) > 40) go(index + (dx < 0 ? 1 : -1))
  }
  const arrow = 'absolute top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-ink transition-colors hover:bg-white'
  return (
    <div data-testid="gallery" role="region" aria-label={`${alt} 사진`} onKeyDown={onKeyDown} tabIndex={0}>
      <div className="relative -mx-4 aspect-video touch-pan-y overflow-hidden bg-mist-2 sm:mx-0 sm:rounded-xl" onTouchStart={(e) => { startX.current = e.touches[0].clientX }} onTouchEnd={onTouchEnd}>
        {images.map((src, i) => (seen.current.has(i) ? <img key={src} src={src} alt={`${alt} ${captions[i] || `사진 ${i + 1}`}`} data-testid={`gallery-image-${i}`} aria-hidden={i !== index} className={cn('absolute inset-0 h-full w-full object-cover transition-opacity duration-300', i === index ? 'opacity-100' : 'opacity-0')} /> : null))}
        <span className="absolute bottom-3 right-3 rounded-md bg-ink/75 px-2.5 py-1 text-[13px] font-medium text-white tabular" data-testid="gallery-counter">{index + 1} / {total}</span>
        {total > 1 ? (
          <>
            <button type="button" onClick={() => go(index - 1)} aria-label="이전 사진" data-testid="gallery-prev" className={cn(arrow, 'left-3')}><IconChevronLeft className="size-5" /></button>
            <button type="button" onClick={() => go(index + 1)} aria-label="다음 사진" data-testid="gallery-next" className={cn(arrow, 'right-3')}><IconChevronRight className="size-5" /></button>
          </>
        ) : null}
      </div>
      {total > 1 ? (
        <div ref={strip} className="no-scrollbar relative mt-2 flex gap-2 overflow-x-auto p-0.5" data-testid="gallery-thumbs">
          {images.map((src, i) => (
            <button key={src} type="button" onClick={() => setIndex(i)} aria-label={`${i + 1}번째 사진 보기`} aria-current={i === index} data-testid={`gallery-thumb-${i}`} className={cn('aspect-video w-20 shrink-0 overflow-hidden rounded-md sm:w-24', i === index ? 'outline-2 outline-brand' : 'opacity-70 hover:opacity-100')}>
              <img src={thumbOf(src)} alt="" loading="lazy" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  )
}
