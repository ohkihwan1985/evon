import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CARS } from '../data/cars.js'
import { BASE_ANNUAL_KM, MILEAGE_PLANS, monthlyFor } from '../data/mileage.js'
import { READY } from '../lib/cars.js'
import { cn, man } from '../lib/format.js'
import CarMedia from './CarMedia.jsx'
import { CarStatus } from './CarCard.jsx'

const LIST = (READY.length ? READY : CARS).slice(0, 4)
const pill = (on) => cn('min-h-11 rounded-lg border px-4 text-[15px] font-medium transition-colors', on ? 'border-white bg-white text-ink' : 'border-white/30 text-white hover:border-white')

/** 차와 1년 주행거리를 고르면 월 구독료를 바로 보여 줍니다. */
export default function Quote() {
  const [id, setId] = useState(LIST[0]?.id)
  const [annual, setAnnual] = useState(BASE_ANNUAL_KM)
  const car = LIST.find((c) => c.id === id)
  if (!car) return null
  const monthly = monthlyFor(car, annual)
  return (
    <section id="quote" aria-labelledby="quote-title" data-testid="quote" className="scroll-mt-14 bg-obsidian text-white">
      <div className="grid lg:grid-cols-2 lg:items-stretch">
        <div className="relative aspect-video overflow-hidden lg:order-2 lg:aspect-auto lg:min-h-[560px]"><CarMedia key={car.id} car={car} kind="quote" /></div>
        <div className="px-4 py-12 sm:px-6 lg:py-20 lg:pl-[max(1.5rem,calc((100vw-1240px)/2+1.5rem))] lg:pr-14">
          <h2 id="quote-title" className="text-[28px] font-bold leading-tight sm:text-4xl">내 월 구독료, 바로 확인하세요</h2>
          <fieldset className="mt-8"><legend className="mb-3 text-[15px] text-white/75">어떤 차를 타시겠어요?</legend><div className="flex flex-wrap gap-2">{LIST.map((c) => <button key={c.id} type="button" aria-pressed={c.id === id} data-testid={`quote-car-${c.id}`} onClick={() => setId(c.id)} className={pill(c.id === id)}>{c.shortName}</button>)}</div></fieldset>
          <fieldset className="mt-6"><legend className="mb-3 text-[15px] text-white/75">1년에 얼마나 타시나요?</legend><div className="flex flex-wrap gap-2">{MILEAGE_PLANS.map((p) => <button key={p.km} type="button" aria-pressed={p.km === annual} data-testid={`quote-km-${p.km}`} onClick={() => setAnnual(p.km)} className={pill(p.km === annual)}>{p.km / 10000}만km</button>)}</div></fieldset>
          <div className="mt-8 border-t border-white/20 pt-6" aria-live="polite">
            <p className="flex items-baseline gap-2 font-bold tabular" data-testid="quote-price"><span className="text-xl">월</span><span className="text-[56px] leading-none sm:text-[72px]">{monthly}</span><span className="text-xl">만 원</span></p>
            <p className="mt-3 text-[15px] text-white/80">부가세 포함, 보증금 {man(monthly)}</p>
            <p className="mt-1 text-[15px]"><CarStatus car={car} className="!text-white" /></p>
          </div>
          <Link to={`/cars/${car.id}`} data-testid="quote-go" className="mt-7 inline-flex h-[52px] items-center rounded-lg bg-brand px-7 text-base font-semibold transition-colors hover:bg-brand-dark">이 차 자세히 보기</Link>
        </div>
      </div>
    </section>
  )
}
