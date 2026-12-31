import { BASE_LABEL, EXCESS_PER_KM, MILEAGE_PLANS, PLAN_RANGE_LABEL } from '../data/mileage.js'

const extra = MILEAGE_PLANS.filter((p) => p.delta).map((p) => `연 ${p.km / 10000}만km +${p.delta}만 원`).join(', ')
export const TERMS = [
  ['이용 기간', '3개월부터 36개월까지', '3개월이 지나면 위약금 없이 반납하거나 다른 차로 바꿀 수 있습니다.'],
  ['주행거리', `${BASE_LABEL} 기준, ${PLAN_RANGE_LABEL} 선택`, `${extra}. 넘긴 거리는 1km당 ${EXCESS_PER_KM}원입니다.`],
  ['보증금', '월 구독료 1개월분', '반납 후 차량 상태를 확인하고 돌려드립니다.'],
  ['구독료에 포함', '자동차세, 정기점검, 소모품, 고장 수리', '표시된 금액은 모두 부가세 포함입니다. 사업자와 법인은 세금계산서를 받을 수 있습니다.'],
  ['직접 부담', '보험료, 충전비', '종합보험은 만 26세 이상 운전자 기준으로 직접 가입합니다.'],
  ['배송', '서울, 경기, 인천 무료', '그 밖의 지역은 상담할 때 배송비를 안내합니다.'],
]

export default function Terms({ rows = TERMS, testId = 'terms' }) {
  return (
    <dl className="border-t border-ink" data-testid={testId}>
      {rows.map(([k, v, note]) => (
        <div key={k} className="grid gap-1 border-b border-line py-4 sm:grid-cols-[140px_1fr] sm:gap-6">
          <dt className="text-[15px] text-ink-soft">{k}</dt>
          <dd><p className="text-[15px] font-semibold sm:text-base">{v}</p>{note ? <p className="mt-1 text-sm leading-relaxed text-ink-soft">{note}</p> : null}</dd>
        </div>
      ))}
    </dl>
  )
}
