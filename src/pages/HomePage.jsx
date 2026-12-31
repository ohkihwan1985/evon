import HeroSlider from '../components/HeroSlider.jsx'
import Catalog from '../components/Catalog.jsx'
import Terms from '../components/Terms.jsx'
import ProcessSteps from '../components/ProcessSteps.jsx'
import FaqAccordion from '../components/FaqAccordion.jsx'
import { FAQS } from '../data/cars.js'

export default function HomePage() {
  const title = 'text-2xl font-bold sm:text-[28px]'
  return (
    <>
      <HeroSlider />
      <Catalog />
      <section id="process" className="scroll-mt-16 bg-mist py-14 sm:py-16">
        <div className="mx-auto max-w-[1240px] px-4 sm:px-6"><h2 className={title}>이용 방법</h2><div className="mt-7"><ProcessSteps /></div></div>
      </section>
      <div className="mx-auto grid max-w-[1240px] gap-14 px-4 py-14 sm:px-6 sm:py-16 lg:grid-cols-2 lg:gap-16">
        <section id="terms" className="scroll-mt-20"><h2 className={title}>구독 조건</h2><p className="mb-6 mt-1 text-[15px] text-ink-soft">개인, 개인사업자, 법인 모두 같습니다.</p><Terms /></section>
        <section id="faq" className="scroll-mt-20"><h2 className={title}>자주 묻는 질문</h2><p className="mb-6 mt-1 text-[15px] text-ink-soft">더 궁금한 점은 문의로 남겨 주세요.</p><FaqAccordion items={FAQS} /></section>
      </div>
    </>
  )
}
