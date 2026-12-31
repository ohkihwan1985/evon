import { Link } from 'react-router-dom'
import HeroSlider from '../components/HeroSlider.jsx'
import Catalog from '../components/Catalog.jsx'
import Quote from '../components/Quote.jsx'
import Terms from '../components/Terms.jsx'
import ProcessSteps from '../components/ProcessSteps.jsx'
import FaqAccordion from '../components/FaqAccordion.jsx'
import { FAQS } from '../data/cars.js'

const BENEFITS = [
  ['3개월', '타 보고 자유 반납', '이후에는 위약금이 없습니다'],
  ['1개월분', '보증금은 한 달 구독료만', '반납 후 확인하고 돌려드립니다'],
  ['다 포함', '세금, 점검, 소모품, 수리', '보험료와 충전비만 따로 냅니다'],
  ['무료', '서울, 경기, 인천 탁송', '원하는 날짜에 가져다드립니다'],
]

export default function HomePage({ onContact }) {
  const title = 'text-[28px] font-bold leading-tight sm:text-4xl'
  return (
    <>
      <HeroSlider />
      <section aria-label="구독 혜택" data-testid="benefits" className="bg-brand text-white">
        <ul className="mx-auto grid max-w-[1240px] grid-cols-2 gap-x-5 gap-y-7 px-5 py-8 sm:px-6 lg:grid-cols-4 lg:py-10">
          {BENEFITS.map(([big, l, note]) => <li key={big}><p className="text-[28px] font-bold leading-none sm:text-4xl">{big}</p><p className="mt-3 text-[15px] font-semibold sm:text-base">{l}</p><p className="mt-1 text-[13px] leading-relaxed text-white/85 sm:text-sm">{note}</p></li>)}
        </ul>
      </section>
      <Catalog />
      <Quote />
      <section id="process" className="scroll-mt-14 py-16 sm:py-24">
        <div className="mx-auto max-w-[1240px] px-4 sm:px-6"><h2 className={title}>신청부터 출고까지 네 단계</h2><div className="mt-10"><ProcessSteps /></div></div>
      </section>
      <div className="bg-mist"><div className="mx-auto grid max-w-[1240px] gap-14 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-2 lg:gap-16">
        <section id="terms" className="scroll-mt-20"><h2 className={title}>구독 조건</h2><p className="mb-6 mt-1 text-[15px] text-ink-soft">개인, 개인사업자, 법인 모두 같습니다.</p><Terms /></section>
        <section id="faq" className="scroll-mt-20"><h2 className={title}>자주 묻는 질문</h2><p className="mb-6 mt-1 text-[15px] text-ink-soft">더 궁금한 점은 문의로 남겨 주세요.</p><FaqAccordion items={FAQS} /></section>
      </div></div>
      <section aria-labelledby="closing-title" className="bg-obsidian text-white">
        <div className="mx-auto flex max-w-[1240px] flex-wrap items-center justify-between gap-8 px-4 py-16 sm:px-6 sm:py-20">
          <div><h2 id="closing-title" className={title}>타 보고 싶은 차가 있으신가요?</h2><p className="mt-3 text-base text-white/80">궁금한 점을 남겨 주시면 영업일 하루 안에 연락드립니다.</p></div>
          <div className="flex flex-wrap gap-3"><Link to="/#catalog" className="inline-flex h-[52px] items-center rounded-lg bg-white px-7 font-semibold text-ink hover:bg-mist-2">차량 고르기</Link><button type="button" onClick={() => onContact()} data-testid="closing-contact" className="h-[52px] rounded-lg border border-white/40 px-7 font-semibold hover:border-white">상담 신청</button></div>
        </div>
      </section>
    </>
  )
}
