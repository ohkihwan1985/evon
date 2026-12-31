import { cn } from '../lib/format.js'
import { CARS } from '../data/cars.js'
import { BASE_ANNUAL_KM, PLAN_RANGE_LABEL } from '../data/mileage.js'

// 개인·개인사업자·법인 모두에게 동일한 기준을 숫자로 먼저 보여주는 영역.
const ITEMS = [
  { stat: String(CARS.length), unit: '대', title: '모두 100% 전기차', desc: '테슬라 Model Y 전용' },
  { stat: String(BASE_ANNUAL_KM / 10000), unit: '만km', title: '연간 기준 주행거리', desc: `${PLAN_RANGE_LABEL} 중 선택 · 거리에 따라 요금 변동` },
  { stat: '1', unit: '개월', title: '보증금', desc: '월 구독료 1개월분 · 반납 후 정산해 환급' },
  { stat: '3', unit: '개월', title: '이후 자유 반납 · 교체', desc: '위약금 없이 다른 전기차로 교체' },
]

export default function TrustStrip() {
  return (
    <section aria-label="서비스 핵심 혜택" data-testid="service-standard" className="border-b border-line bg-white">
      <div className="mx-auto max-w-[1200px] px-4 py-7 sm:px-6 sm:py-9">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-[11px] font-bold text-brand">EV:ON 기본 조건</p>
          <p className="text-[11px] font-medium text-ink-mute">개인·개인사업자·법인 모두 같은 조건 · 부가세 포함</p>
        </div>
        <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-6 lg:grid-cols-4 lg:gap-x-0">
          {ITEMS.map(({ stat, unit, title, desc }, i) => (
            <div
              key={title}
              className={cn(
                'flex flex-col border-l-2 border-line pl-4',
                i === 0 ? 'lg:border-l-0 lg:pl-0' : 'lg:pl-6',
                i === 0 && 'border-l-0 pl-0',
              )}
            >
              <dt className="order-2 mt-1 text-xs font-semibold text-ink-soft">{title}</dt>
              <dd className="order-1 flex items-baseline gap-1">
                <span className="text-[30px] font-extrabold leading-none tracking-tight text-ink tabular sm:text-[34px]">
                  {stat}
                </span>
                <span className="text-sm font-bold text-brand">{unit}</span>
              </dd>
              <dd className="order-3 mt-1 text-[11px] leading-relaxed text-ink-mute sm:text-xs">{desc}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
