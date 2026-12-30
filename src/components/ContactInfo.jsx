import { COMPANY } from '../data/cars.js'

/** 대표번호 — 개통 전(null)이면 전화 링크 대신 안내 문구를 보여줍니다. */
export function CompanyPhone({ icon, className, linkClassName = '' }) {
  if (!COMPANY.phone) {
    return (
      <span className={className}>
        {icon}
        대표번호 준비 중
      </span>
    )
  }
  return (
    <a href={`tel:${COMPANY.phone}`} className={`${className} ${linkClassName}`}>
      {icon}
      {COMPANY.phone}
    </a>
  )
}

export const companyEmail = COMPANY.email || '이메일 준비 중'
