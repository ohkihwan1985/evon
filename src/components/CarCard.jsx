import { Link } from 'react-router-dom'
import { cn, km, dateKo, earliestDelivery } from '../lib/format.js'
import { toggleWishlist, useIsWished } from '../lib/store.js'
import { IconHeart } from './Icons.jsx'
import CarMedia from './CarMedia.jsx'

export function CarStatus({ car, className }) {
  if (car.sample) return <span className={cn('text-ink-mute', className)}>예시 차량</span>
  if (!car.ready) return <span className={cn('text-ink-mute', className)}>구독 중</span>
  return <span className={cn('font-semibold text-brand', className)}>{dateKo(earliestDelivery(car.deliveryLeadDays))} 출고 가능</span>
}

export default function CarCard({ car }) {
  const wished = useIsWished(car.id)
  return (
    <article data-testid={`car-card-${car.id}`} data-car-id={car.id} className="group relative flex flex-col overflow-hidden rounded-xl border border-line bg-white transition-[border-color,box-shadow] duration-200 hover:border-ink-mute hover:shadow-[0_8px_24px_rgba(15,23,42,0.10)]">
      <div className="relative aspect-[16/10] overflow-hidden bg-mist-2">
        <CarMedia car={car} className="transition-transform duration-500 group-hover:scale-[1.03]" />
        {car.promo ? <span className="absolute left-0 top-3 rounded-r bg-brand px-2.5 py-1 text-xs font-semibold text-white">{car.promoText || '추천'}</span> : car.sample ? <span className="absolute left-0 top-3 rounded-r bg-ink/85 px-2.5 py-1 text-xs font-semibold text-white">예시</span> : null}
      </div>
      <button
        type="button"
        onClick={() => toggleWishlist(car.id)}
        aria-pressed={wished}
        aria-label={wished ? `${car.shortName} 찜 해제` : `${car.shortName} 찜하기`}
        data-testid={`wish-${car.id}`}
        className="absolute right-1.5 top-1.5 z-10 grid size-11 place-items-center rounded-full"
      >
        <span className={cn('grid size-8 place-items-center rounded-full bg-white/90', wished ? 'text-rose-600' : 'text-ink-soft')}><IconHeart filled={wished} className="size-[18px]" /></span>
      </button>
      <div className="flex flex-1 flex-col p-4 sm:p-5">
      <h3 className="text-lg font-bold leading-snug">
        <Link to={`/cars/${car.id}`} data-testid={`car-link-${car.id}`} className="after:absolute after:inset-0">
          {car.brandKo} {car.model}
        </Link>
      </h3>
      <p className="mt-1 text-sm text-ink-soft tabular">{car.year}년 · {km(car.km)} · {car.category}</p>
      <p className="mt-0.5 min-h-5 text-sm text-ink-soft tabular">{car.range ? `1회 충전 ${car.range}km` : ''}</p>
      <p className="mt-4 flex items-baseline gap-1 font-bold tabular"><span className="text-base">월</span> <span className="text-[28px] leading-none">{car.monthly}</span><span className="text-base">만 원</span></p>
      <p className="mt-2 text-sm"><CarStatus car={car} /></p>
      </div>
    </article>
  )
}
