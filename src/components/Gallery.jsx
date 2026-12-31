import { useEffect, useRef, useState } from 'react'
import { cn } from '../lib/format.js'
import { thumbOf } from '../data/cars.js'
import { IconChevronLeft, IconChevronRight } from './Icons.jsx'

export default function Gallery({ images, captions = [], alt }) {
  const [index, setIndex] = useState(0)
  const total = images.length
  const stripRef = useRef(null)
  const touchX = useRef(null)
  // 사진이 많아 한꺼번에 받지 않고, 보고 있는 사진과 앞뒤 사진만 미리 받습니다.
  const seen = useRef(new Set())
  ;[index, (index + 1) % total, (index - 1 + total) % total].forEach((i) => seen.current.add(i))

  // 고른 썸네일이 항상 보이도록 가로 목록만 움직입니다(페이지는 스크롤하지 않음).
  useEffect(() => {
    const strip = stripRef.current
    const thumb = strip?.children[index]
    if (thumb) strip.scrollTo({ left: thumb.offsetLeft - (strip.clientWidth - thumb.clientWidth) / 2, behavior: 'smooth' })
  }, [index])

  const onTouchEnd = (e) => {
    if (touchX.current === null || total < 2) return
    const dx = e.changedTouches[0].clientX - touchX.current
    touchX.current = null
    if (Math.abs(dx) > 40) go(index + (dx < 0 ? 1 : -1))
  }

  const go = (next) => setIndex(((next % total) + total) % total)

  const onKeyDown = (e) => {
    if (total < 2) return
    if (e.key === 'ArrowLeft') {
      e.preventDefault()
      go(index - 1)
    } else if (e.key === 'ArrowRight') {
      e.preventDefault()
      go(index + 1)
    }
  }

  return (
    <div data-testid="gallery" role="region" aria-label={`${alt} 사진 갤러리`} onKeyDown={onKeyDown} tabIndex={0}>
      <div
        className="relative aspect-video touch-pan-y overflow-hidden rounded-3xl border border-line bg-mist"
        onTouchStart={(e) => {
          touchX.current = e.touches[0].clientX
        }}
        onTouchEnd={onTouchEnd}
      >
        {images.map((src, i) => (seen.current.has(i) ? (
          <img
            key={src}
            src={src}
            alt={`${alt} 사진 ${i + 1}${captions[i] ? ` — ${captions[i]}` : ''}`}
            data-testid={`gallery-image-${i}`}
            aria-hidden={i !== index}
            className={cn(
              'absolute inset-0 h-full w-full object-cover transition-opacity duration-500',
              i === index ? 'opacity-100' : 'opacity-0',
            )}
          />
        ) : null))}

        {captions[index] ? (
          <span
            className="absolute bottom-3 left-3 max-w-[72%] truncate rounded-full bg-ink/70 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur"
            data-testid="gallery-caption"
          >
            {captions[index]}
          </span>
        ) : null}

        <span
          className="absolute bottom-3 right-3 rounded-full bg-ink/70 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur tabular"
          data-testid="gallery-counter"
        >
          {index + 1} / {total}
        </span>

        {total > 1 ? (
          <>
            <button
              type="button"
              onClick={() => go(index - 1)}
              aria-label="이전 사진"
              data-testid="gallery-prev"
              className="absolute left-3 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-ink shadow-md backdrop-blur transition hover:bg-white"
            >
              <IconChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => go(index + 1)}
              aria-label="다음 사진"
              data-testid="gallery-next"
              className="absolute right-3 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-ink shadow-md backdrop-blur transition hover:bg-white"
            >
              <IconChevronRight className="h-5 w-5" />
            </button>
          </>
        ) : null}
      </div>

      {total > 1 ? (
        <div ref={stripRef} className="relative mt-2 flex gap-2.5 overflow-x-auto p-1" data-testid="gallery-thumbs">
          {images.map((src, i) => (
            <button
              key={src}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`${i + 1}번째 사진 보기`}
              aria-current={i === index}
              data-testid={`gallery-thumb-${i}`}
              className={cn(
                'relative aspect-video w-24 shrink-0 overflow-hidden rounded-xl border transition sm:w-28',
                i === index ? 'border-brand ring-2 ring-brand/30' : 'border-line opacity-60 hover:opacity-100',
              )}
            >
              <img src={thumbOf(src)} alt="" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  )
}
