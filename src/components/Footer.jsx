import { Link } from 'react-router-dom'
import { COMPANY } from '../data/cars.js'
import { CompanyPhone, companyEmail } from './ContactInfo.jsx'
import { Wordmark } from './Icons.jsx'

const DOCS = [['/terms', '이용약관'], ['/privacy', '개인정보처리방침'], ['/policy', '구독 운영정책'], ['/credits', '사진과 영상 출처']]

export default function Footer() {
  return (
    <footer className="border-t border-line bg-mist text-sm text-ink-soft">
      <div className="mx-auto max-w-[1240px] px-4 py-10 sm:px-6">
        <div className="flex flex-wrap items-start justify-between gap-6">
          <div><Wordmark className="text-lg font-bold text-ink" /><p className="mt-1">개인, 개인사업자, 법인을 위한 전기차 구독</p></div>
          <div className="space-y-1"><CompanyPhone className="font-semibold text-ink" linkClassName="hover:text-brand" /><p>{COMPANY.hours}</p><p>{companyEmail}</p></div>
        </div>
        <nav aria-label="약관과 정책" className="mt-8 flex flex-wrap gap-x-5 border-t border-line pt-3">{DOCS.map(([to, l]) => <Link key={to} to={to} data-testid={`footer-${to.slice(1)}`} className="inline-flex h-11 items-center font-medium text-ink hover:text-brand">{l}</Link>)}</nav>
        <p className="mt-2 leading-relaxed" data-testid="footer-operator">EV:ON(이브이온), 법인 설립과 사업자등록 준비 중. 사업자등록번호: 운영 준비 중</p>
        <p className="leading-relaxed">정식 오픈 전 시범 사이트라 실제 계약과 결제는 이루어지지 않습니다.</p>
      </div>
    </footer>
  )
}
