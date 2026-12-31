import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { CARS, DETAIL_FAQS } from '../data/cars.js'
import { cn, dateKo, earliestDelivery, km, man } from '../lib/format.js'
import { toggleWishlist, useIsWished } from '../lib/store.js'
import { BASE_ANNUAL_KM, monthlyFor } from '../data/mileage.js'
import Gallery from '../components/Gallery.jsx'
import BottomBar from '../components/BottomBar.jsx'
import ApplyModal from '../components/ApplyModal.jsx'
import MileagePlans from '../components/MileagePlans.jsx'
import Options from '../components/Options.jsx'
import Terms from '../components/Terms.jsx'
import FaqAccordion from '../components/FaqAccordion.jsx'
import CarCard from '../components/CarCard.jsx'
import NotFoundPage from './NotFoundPage.jsx'
import { IconCheck, IconChevronLeft, IconHeart } from '../components/Icons.jsx'

/** 차종이 같고 요금이 비슷한 차부터 */
const similar = (car) => CARS.filter((c) => c.id !== car.id)
  .sort((a, b) => (b.category === car.category) - (a.category === car.category) || Math.abs(a.monthly - car.monthly) - Math.abs(b.monthly - car.monthly))
  .slice(0, 3)

export default function CarDetailPage({ onContact }) {
  const { id } = useParams()
  const car = CARS.find((c) => c.id === id)
  return car ? <Detail key={car.id} car={car} onContact={onContact} /> : <NotFoundPage />
}

function Detail({ car, onContact }) {
  const [open, setOpen] = useState(false)
  const [annualKm, setAnnualKm] = useState(BASE_ANNUAL_KM)
  const wished = useIsWished(car.id)
  const monthly = monthlyFor(car, annualKm)
  const name = `${car.brandKo} ${car.model}`
  const cta = car.ready ? '구독 신청' : '입고 문의'
  const act = () => (car.ready ? setOpen(true) : onContact(`${name}(${car.year}년) 이용 가능한 시기가 궁금합니다.`))
  const h2 = 'text-xl font-bold sm:text-2xl'

  const facts = [
    ['연식', `${car.year}년`],
    ['주행거리', km(car.km)],
    ['1회 충전 거리', car.range ? `${car.range}km` : null, `국내 인증${car.rangeNote ? `, ${car.rangeNote}` : ''}`],
    ['구동 방식', car.engine],
    ['차종', `${car.category}, ${car.seats}인승`],
    ['색상', car.color],
  ].filter(([, v]) => v)

  return (
    <article data-testid="car-detail" data-car-id={car.id} className="mx-auto max-w-[1240px] px-4 pb-32 pt-3 sm:px-6 lg:pb-20">
      <Link to="/#catalog" className="inline-flex h-11 items-center gap-1 text-[15px] text-ink-soft hover:text-ink"><IconChevronLeft className="size-4" />차량 목록</Link>
      <div className="mt-1 lg:grid lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-12">
        <div className="min-w-0"><Gallery images={car.images} captions={car.captions} alt={name} /></div>

        <aside className="mt-6 lg:row-span-2 lg:mt-0">
          <div className="lg:sticky lg:top-20">
            <div className="flex items-start justify-between gap-3">
              <h1 className="text-2xl font-bold leading-tight sm:text-[28px]">{name}</h1>
              <button type="button" onClick={() => toggleWishlist(car.id)} aria-pressed={wished} data-testid="detail-wish" className={cn('inline-flex h-11 shrink-0 items-center gap-1.5 rounded-lg border border-line px-3 text-sm font-medium', wished && 'text-rose-600')}><IconHeart filled={wished} className="size-[18px]" />{wished ? '찜함' : '찜'}</button>
            </div>
            <p className="mt-1.5 text-[15px] text-ink-soft tabular">{car.year}년 · {km(car.km)} · {car.color}</p>
            {car.sample ? <p className="mt-3 rounded-lg bg-mist-2 px-3 py-2.5 text-sm leading-relaxed" data-testid="sample-note">화면 확인용 예시 차량입니다. 아직 구독할 수 없으며 요금도 확정된 금액이 아닙니다.</p> : null}
            <p className="mt-5 text-4xl font-bold leading-none tabular" data-testid="detail-price">월 {man(monthly)}</p>
            <p className="mt-2 text-sm text-ink-soft">부가세 포함, 보증금 {man(monthly)}</p>
            <div className="mt-6"><MileagePlans car={car} annualKm={annualKm} onChange={setAnnualKm} /></div>
            {car.ready ? <p className="mt-5 flex justify-between border-t border-line pt-4 text-[15px]"><span className="text-ink-soft">출고 가능일</span><strong className="font-semibold" data-testid="detail-delivery">{dateKo(earliestDelivery(car.deliveryLeadDays))}</strong></p> : null}
            <button type="button" onClick={act} data-testid="apply-cta" className="mt-5 hidden h-14 w-full rounded-lg bg-brand text-base font-semibold text-white transition-colors hover:bg-brand-dark lg:block">{cta}</button>
            <p className="mt-3 hidden text-center text-[13px] text-ink-soft lg:block">영업일 하루 안에 연락드립니다</p>
            <ul className="mt-5 space-y-2 rounded-lg bg-mist p-4 text-[15px]">{['3개월 뒤 위약금 없이 반납', '자동차세, 점검, 소모품, 고장 수리 포함', '서울, 경기, 인천 무료 탁송'].map((x) => <li key={x} className="flex items-center gap-2"><IconCheck className="size-4 shrink-0 text-brand" />{x}</li>)}</ul>
          </div>
        </aside>

        <div className="mt-10 min-w-0 space-y-14">
          <section aria-labelledby="facts-title" data-testid="spec-card">
            <h2 id="facts-title" className={h2}>차량 정보</h2>
            <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-5 border-t border-ink pt-5 sm:grid-cols-3">
              {facts.map(([k, v, note]) => <div key={k}><dt className="text-sm text-ink-soft">{k}</dt><dd className="mt-0.5 text-base font-semibold tabular">{v}</dd>{note ? <dd className="text-[13px] text-ink-soft">{note}</dd> : null}</div>)}
            </dl>
          </section>
          <Options car={car} />
          <section aria-labelledby="terms-title"><h2 id="terms-title" className={h2}>구독 조건</h2><div className="mt-5"><Terms testId="condition-table" /></div></section>
          <section aria-labelledby="detail-faq-title" data-testid="detail-faq"><h2 id="detail-faq-title" className={h2}>자주 묻는 질문</h2><div className="mt-5"><FaqAccordion items={DETAIL_FAQS} idPrefix="detail-faq" /></div></section>
        </div>
      </div>

      <section className="mt-16" aria-labelledby="similar-title" data-testid="similar">
        <h2 id="similar-title" className={h2}>비슷한 차</h2>
        <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{similar(car).map((c) => <CarCard key={c.id} car={c} />)}</div>
      </section>

      {car.ready ? <ApplyModal car={car} open={open} onClose={() => setOpen(false)} annualKm={annualKm} onAnnualKmChange={setAnnualKm} /> : null}
      <BottomBar monthly={monthly} annualKm={annualKm} label={cta} onApply={act} />
    </article>
  )
}
