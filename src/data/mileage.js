// 연간 약정 주행거리 요금표 — 숫자를 바꾸면 상세·신청·내 신청·FAQ·약관에 모두 반영됩니다.
// cars.js의 monthly는 기준 약정(연 2만km)의 월 구독료입니다. 금액은 모두 부가세 포함입니다.

/** 기준 약정 거리 (km/년) */
export const BASE_ANNUAL_KM = 20000

/** 약정 거리별 월 구독료 가감액 (만원, 기준 약정 대비) */
export const MILEAGE_PLANS = [
  { km: 20000, delta: 0 },
  { km: 25000, delta: 5 },
  { km: 30000, delta: 10 },
  { km: 40000, delta: 20 },
]

/** 약정 거리를 넘겼을 때 1km당 요금 (원) */
export const EXCESS_PER_KM = 250

export function monthlyFor(car, annualKm = BASE_ANNUAL_KM) {
  const plan = MILEAGE_PLANS.find((p) => p.km === annualKm)
  return car.monthly + (plan ? plan.delta : 0)
}

/** 20000 → "연 2만km", 25000 → "연 2.5만km" */
export function annualKmLabel(annualKm) {
  return `연 ${annualKm / 10000}만km`
}

export function deltaLabel(delta) {
  if (delta === 0) return '기준 요금'
  return `월 ${delta > 0 ? '+' : '-'}${Math.abs(delta)}만 원`
}

const FIRST = MILEAGE_PLANS[0]
const LAST = MILEAGE_PLANS[MILEAGE_PLANS.length - 1]

/** "연 2만~4만km" */
export const PLAN_RANGE_LABEL = `연 ${FIRST.km / 10000}만~${LAST.km / 10000}만km`
export const BASE_LABEL = annualKmLabel(BASE_ANNUAL_KM)
