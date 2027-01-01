import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { CARS, CAR_VIDEOS, thumbOf, videoPoster } from '../data/cars.js'
import { cn, km, man } from '../lib/format.js'
import { CarStatus } from './CarCard.jsx'
import CarMedia from './CarMedia.jsx'
import { IconChevronLeft, IconChevronRight, IconPause, IconPlay } from './Icons.jsx'

// 어드민에서 프로모션을 켠 차가 맨 앞에 옵니다. 그 뒤로 주행 영상이 있는 차를 보여 줍니다.
const byOrder = [...CARS].sort((a, b) => a.recommended - b.recommended)
const SLIDES = [...new Set([...byOrder.filter((c) => c.promo), ...byOrder.filter((c) => CAR_VIDEOS[c.id]), ...byOrder.slice(0, 1)])].slice(0, 5)
const SLIDE_MS = 7000
const still = (car) => (CAR_VIDEOS[car.id] ? videoPoster(CAR_VIDEOS[car.id]) : thumbOf(car.images[0]))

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
    <section aria-roledescription="carousel" aria-label="추천 차량" data-testid="hero-slider" className="relative h-[600px] overflow-clip bg-obsidian text-white sm:h-[clamp(560px,82vh,780px)]" onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)} onFocusCapture={() => setHover(true)} onBlurCapture={() => setHover(false)}>
      {SLIDES.map((car, i) => {
        const on = i === index
        return (
          <div key={car.id} role="group" aria-roledescription="slide" aria-label={`${i + 1} / ${SLIDES.length}`} aria-hidden={!on} data-testid={`hero-slide-${car.id}`} className={cn('absolute inset-0 transition-opacity duration-700', on ? 'z-10 opacity-100' : 'pointer-events-none opacity-0')}>
            <CarMedia car={car} active={on} eager={i === 0} kind="hero" />
            <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/45 to-obsidian/10 sm:hidden" />
            <div className="absolute inset-0 hidden bg-gradient-to-r from-obsidian/85 via-obsidian/30 to-transparent sm:block" />
            <div className="absolute inset-x-0 bottom-0 hidden h-48 bg-gradient-to-t from-obsidian/80 to-transparent sm:block" />
            <div className="absolute inset-x-0 bottom-0 pb-[84px] sm:inset-y-0 sm:flex sm:items-center sm:pb-28">
              <div className="mx-auto w-full max-w-[1240px] px-5 sm:px-6">
                {car.promo ? <p className="mb-3 w-fit rounded-md bg-brand px-3 py-1.5 text-sm font-semibold" data-testid="hero-promo">{car.promoText || '추천'}</p> : null}
                <h2 className="text-[34px] font-bold leading-[1.15] tracking-tight sm:text-5xl lg:text-[60px]">{car.brandKo}<br />{car.model}</h2>
                <p className="mt-3 text-[15px] text-white/85 tabular sm:mt-4 sm:text-lg">{car.year}년 · {km(car.km)}{car.range ? ` · 1회 충전 ${car.range}km` : ''}</p>
                <p className="mt-4 flex items-baseline gap-2 font-bold tabular sm:mt-6"><span className="text-lg sm:text-2xl">월</span><span className="text-4xl leading-none sm:text-[56px]">{car.monthly}</span><span className="text-lg sm:text-2xl">만 원</span></p>
                <p className="mt-2 text-sm text-white/80 sm:text-[15px]">연 2만km, 부가세 포함</p>
                <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-3 sm:mt-7">
                  <Link to={`/cars/${car.id}`} tabIndex={on ? 0 : -1} data-testid={`hero-detail-${car.id}`} className="inline-flex h-[52px] items-center rounded-lg bg-white px-7 text-base font-semibold text-ink transition-colors hover:bg-mist-2">차량 보기</Link>
                  <CarStatus car={car} className="text-[15px] !text-white" />
                </div>
              </div>
            </div>
          </div>
        )
      })}
      {SLIDES.length > 1 ? (
        <div className="absolute inset-x-0 bottom-0 z-20 pb-4 sm:pb-6">
          <div className="mx-auto flex max-w-[1240px] items-end justify-between gap-6 px-5 sm:px-6">
            <div className="hidden min-w-0 flex-1 gap-2 md:flex">
              {SLIDES.map((car, i) => (
                <button key={car.id} type="button" onClick={() => setIndex(i)} aria-label={`${car.brandKo} ${car.model} 보기`} aria-current={i === index} data-testid={`hero-tab-${i}`} className={cn('flex min-w-0 max-w-60 flex-1 items-center gap-3 rounded-lg px-3 py-2 text-left transition-colors xl:px-2', i === index ? 'bg-white text-ink' : 'bg-obsidian/60 text-white hover:bg-obsidian/85')}>
                  <img src={still(car)} alt="" className="hidden h-11 w-[60px] shrink-0 rounded object-cover xl:block" />
                  <span className="min-w-0"><span className="block truncate text-sm font-semibold">{car.shortName}</span><span className={cn('block text-sm tabular', i === index ? 'text-ink-soft' : 'text-white/80')}>월 {man(car.monthly)}</span></span>
                </button>
              ))}
            </div>
            <div className="ml-auto flex shrink-0 items-center rounded-full bg-obsidian/60 px-1 text-sm">
              <button type="button" aria-label="이전 차량" data-testid="hero-prev" onClick={() => go(index - 1)} className="grid size-11 place-items-center"><IconChevronLeft className="size-4" /></button>
              <span className="whitespace-nowrap tabular" data-testid="hero-counter">{index + 1} / {SLIDES.length}</span>
              <button type="button" aria-label="다음 차량" data-testid="hero-next" onClick={() => go(index + 1)} className="grid size-11 place-items-center"><IconChevronRight className="size-4" /></button>
              <button type="button" aria-label={auto ? '자동 넘김 멈추기' : '자동 넘김 켜기'} data-testid="hero-auto" onClick={() => setAuto(!auto)} className="grid size-11 place-items-center">{auto ? <IconPause className="size-4" /> : <IconPlay className="size-4" />}</button>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  )
}
