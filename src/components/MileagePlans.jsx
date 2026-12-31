import { cn, km, man } from '../lib/format.js'
import { BASE_ANNUAL_KM, BASE_LABEL, EXCESS_PER_KM, MILEAGE_PLANS, annualKmLabel } from '../data/mileage.js'

/** 약정 주행거리 고르기. 고른 거리에 따라 화면의 모든 월 구독료가 함께 바뀝니다. */
export default function MileagePlans({ car, annualKm, onChange }) {
  return (
    <fieldset data-testid="mileage-plans">
      <legend className="mb-2 text-sm font-semibold">1년에 얼마나 타시나요?</legend>
      <div className="grid grid-cols-2 gap-2">
        {MILEAGE_PLANS.map((p) => {
          const on = p.km === annualKm
          return (
            <label key={p.km} data-testid={`mileage-plan-${p.km}`} className={cn('flex min-h-14 cursor-pointer flex-col justify-center rounded-lg border px-3 py-2 transition-colors focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-brand', on ? 'border-brand bg-brand-soft' : 'border-line hover:border-ink-mute')}>
              <input type="radio" name="annual-km" value={p.km} checked={on} onChange={() => onChange(p.km)} className="sr-only" />
              <span className={cn('text-[15px] font-semibold', on && 'text-brand')}>{annualKmLabel(p.km)}</span>
              <span className="text-[13px] text-ink-soft tabular">월 {man(car.monthly + p.delta)}</span>
            </label>
          )
        })}
      </div>
      <p className="mt-2 text-[13px] leading-relaxed text-ink-soft" data-testid="mileage-note">넘긴 거리는 1km당 {EXCESS_PER_KM}원입니다. 6개월만 타면 {BASE_LABEL} 약정은 {km(BASE_ANNUAL_KM / 2)}로 계산합니다.</p>
    </fieldset>
  )
}
