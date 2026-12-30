import { cn, man, km } from '../lib/format.js'
import {
  BASE_ANNUAL_KM,
  BASE_LABEL,
  EXCESS_PER_KM,
  MILEAGE_PLANS,
  annualKmLabel,
  deltaLabel,
  monthlyFor,
} from '../data/mileage.js'

/** 연간 약정 주행거리 선택 — 고른 거리에 따라 상세·하단 바·신청서의 월 구독료가 함께 바뀝니다. */
export default function MileagePlans({ car, annualKm, onChange }) {
  const monthly = monthlyFor(car, annualKm)
  const perMonth = Math.round(annualKm / 12 / 10) * 10

  return (
    <section aria-labelledby="mileage-title" className="scroll-mt-20" data-testid="mileage-plans">
      <div className="overflow-hidden rounded-3xl border border-line bg-white shadow-card">
        <div className="flex flex-col gap-2 border-b border-line bg-mist px-5 py-6 sm:flex-row sm:items-end sm:justify-between sm:gap-6 sm:px-8">
          <div>
            <p className="text-[11px] font-bold text-brand">주행거리별 요금</p>
            <h2 id="mileage-title" className="mt-1.5 text-[22px] font-extrabold leading-tight tracking-tight sm:text-[28px]">
              타는 만큼 고르는 <span className="text-brand">월 구독료</span>
            </h2>
          </div>
          <p className="max-w-xs text-[13px] leading-relaxed text-ink-soft sm:text-right sm:text-sm">
            {BASE_LABEL}가 기본이며, 더 많이 탈 예정이면 약정 거리를 늘릴 수 있습니다.
          </p>
        </div>

        <div className="grid lg:grid-cols-12">
          <div className="flex flex-col justify-center bg-obsidian px-5 py-7 text-white sm:px-7 lg:col-span-5" aria-live="polite">
            <p className="text-xs font-medium text-white/55">선택한 약정 거리</p>
            <p className="mt-1 text-[22px] font-extrabold leading-tight tracking-tight" data-testid="mileage-selected">
              {annualKmLabel(annualKm)}
              <span className="ml-2 text-[13px] font-medium text-white/55">월평균 약 {km(perMonth)}</span>
            </p>
            <p className="mt-6 text-xs font-medium text-white/55">월 구독료 (부가세 포함)</p>
            <p
              className="mt-1 text-[36px] font-extrabold leading-none tracking-tight text-brand-bright tabular"
              data-testid="mileage-price"
            >
              월 {man(monthly)}
            </p>
            <p className="mt-3 text-[13px] text-white/70">보증금 {man(monthly)} (1개월분)</p>
          </div>

          <div
            role="radiogroup"
            aria-label="연간 약정 주행거리"
            className="grid grid-cols-2 gap-2.5 px-5 py-6 sm:px-7 sm:py-7 lg:col-span-7"
          >
            {MILEAGE_PLANS.map((p) => {
              const active = p.km === annualKm
              return (
                <label
                  key={p.km}
                  data-testid={`mileage-plan-${p.km}`}
                  className={cn(
                    'cursor-pointer rounded-2xl border p-4 transition focus-within:ring-4 focus-within:ring-brand/20',
                    active ? 'border-brand bg-brand-soft' : 'border-line bg-white hover:border-ink/30',
                  )}
                >
                  <input
                    type="radio"
                    name="annual-km"
                    value={p.km}
                    checked={active}
                    onChange={() => onChange(p.km)}
                    className="sr-only"
                  />
                  <span className={cn('block text-[13px] font-bold', active ? 'text-brand' : 'text-ink-soft')}>
                    {annualKmLabel(p.km)}
                  </span>
                  <span className="mt-1.5 block text-[17px] font-extrabold tracking-tight tabular">월 {man(car.monthly + p.delta)}</span>
                  <span className="mt-1 block text-[11px] text-ink-mute">
                    {deltaLabel(p.delta)}
                  </span>
                </label>
              )
            })}
          </div>
        </div>

        <p className="border-t border-line bg-mist px-5 py-4 text-[12px] leading-relaxed text-ink-soft sm:px-8" data-testid="mileage-note">
          약정 거리를 넘기면 1km당 {EXCESS_PER_KM}원(부가세 포함)이 추가되며 반납할 때 정산합니다. 1년보다 짧게 이용하면 약정 거리도
          기간에 맞춰 계산합니다. 예) {BASE_LABEL} 약정으로 6개월 이용 시 {km(BASE_ANNUAL_KM / 2)}
        </p>
      </div>
    </section>
  )
}
