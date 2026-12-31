import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { CARS, CAR_VIDEOS } from '../data/cars.js'
import { cn, man } from '../lib/format.js'
import { CarStatus } from './CarCard.jsx'
import CarMedia from './CarMedia.jsx'
import { IconChevronLeft, IconChevronRight, IconPause, IconPlay } from './Icons.jsx'

// 어드민에서 프로모션을 켠 차가 맨 앞에 옵니다. 그 뒤로 주행 영상이 있는 차를 보여 줍니다.
const byOrder = [...CARS].sort((a, b) => a.recommended - b.recommended)
const SLIDES = [...new Set([...byOrder.filter((c) => c.promo), ...byOrder.filter((c) => CAR_VIDEOS[c.id]), ...byOrder.slice(0, 1)])].slice(0, 5)
const SLIDE_MS = 7000

export default function HeroSlider() {
  const [index, setIndex] = useState(0)
  const [auto, setAuto] = useState(() => !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
  const [hover, setHover] = useState(false)
  const go = (n) => setIndex((n + SLIDES.length) % SLIDES.length)

  useEffect(() => {
    if (!auto || hover || SLIDES.length < 2) return undefined
    const t = setTimeout(() => setIndex((i) => (i + 1) % SLIDES.length), SLIDE_MS)
    return () => clearTimeout(t)
  }, [auto, hover, index])

  if (!SLIDES.length) return null
  return (
    <section aria-roledescription="carousel" aria-label="추천 차량" data-testid="hero-slider" className="mx-auto max-w-[1240px] sm:px-6 sm:pt-5" onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)} onFocusCapture={() => setHover(true)} onBlurCapture={() => setHover(false)}>
      <div className="relative h-[400px] overflow-hidden bg-obsidian text-white sm:h-[420px] sm:rounded-xl">
        {SLIDES.map((car, i) => {
          const on = i === index
          return (
            <div key={car.id} role="group" aria-roledescription="slide" aria-label={`${i + 1} / ${SLIDES.length}`} aria-hidden={!on} data-testid={`hero-slide-${car.id}`} className={cn('absolute inset-0 transition-opacity duration-700', on ? 'z-10 opacity-100' : 'pointer-events-none opacity-0')}>
              <CarMedia car={car} active={on} eager={i === 0} kind="hero" />
              <div className="absolute inset-0 bg-gradient-to-t from-obsidian/95 via-obsidian/50 to-transparent sm:bg-gradient-to-r sm:from-obsidian/85 sm:via-obsidian/35 sm:to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-5 pb-16 sm:inset-y-0 sm:flex sm:max-w-lg sm:flex-col sm:justify-center sm:p-12">
                {car.promo ? <p className="mb-2 w-fit rounded bg-brand px-2.5 py-1 text-[13px] font-semibold" data-testid="hero-promo">{car.promoText || '추천'}</p> : null}
                <h2 className="mt-1 text-2xl font-bold leading-tight sm:text-[34px]">{car.brandKo} {car.model}</h2>
                <p className="mt-2 text-xl font-bold tabular sm:text-2xl">월 {man(car.monthly)}</p>
                <p className="mt-1 text-sm text-white/80">연 2만km, 부가세 포함</p>
                <p className="mt-1 text-sm [&>span]:text-white/80"><CarStatus car={car} /></p>
                <Link to={`/cars/${car.id}`} tabIndex={on ? 0 : -1} data-testid={`hero-detail-${car.id}`} className="mt-4 inline-flex h-11 w-fit items-center rounded-lg bg-white px-5 text-[15px] font-semibold text-ink transition-colors hover:bg-mist-2">차량 보기</Link>
              </div>
            </div>
          )
        })}
        {SLIDES.length > 1 ? (
          <div className="absolute bottom-3 right-3 z-20 flex items-center rounded-full bg-obsidian/60 px-1 text-sm">
            <button type="button" aria-label="이전 차량" data-testid="hero-prev" onClick={() => go(index - 1)} className="grid size-10 place-items-center"><IconChevronLeft className="size-4" /></button>
            <span className="tabular" data-testid="hero-counter">{index + 1} / {SLIDES.length}</span>
            <button type="button" aria-label="다음 차량" data-testid="hero-next" onClick={() => go(index + 1)} className="grid size-10 place-items-center"><IconChevronRight className="size-4" /></button>
            <button type="button" aria-label={auto ? '자동 넘김 멈추기' : '자동 넘김 켜기'} data-testid="hero-auto" onClick={() => setAuto(!auto)} className="grid size-10 place-items-center">{auto ? <IconPause className="size-4" /> : <IconPlay className="size-4" />}</button>
          </div>
        ) : null}
      </div>
    </section>
  )
}
