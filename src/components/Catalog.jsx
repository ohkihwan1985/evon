import { useEffect, useMemo, useRef, useState } from 'react'
import {
  CARS,
  CATEGORY_CHIPS,
  PRICE_RANGES,
  SORT_OPTIONS,
} from '../data/cars.js'
import { cn, man } from '../lib/format.js'
import CarCard from './CarCard.jsx'
import { IconChevronDown, IconChevronRight, IconClose, IconDoc } from './Icons.jsx'

const DEFAULT_FILTERS = { category: 'all', price: 'all' }

const chipBase =
  'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-4 py-2 text-[13px] font-semibold transition sm:text-sm'
const chipOn = 'border-brand bg-brand text-white shadow-sm shadow-brand/20'
const chipOff = 'border-line bg-white text-ink-soft hover:border-ink/30 hover:text-ink'

function matchesCategory(car, category) {
  if (category === 'all') return true
  if (category === 'new') return car.isNew
  if (category === 'ev') return car.fuel === 'EV'
  return true
}

export default function Catalog() {
  const [sort, setSort] = useState('recommend')
  const [filters, setFilters] = useState(DEFAULT_FILTERS)
  const [openPop, setOpenPop] = useState(null)
  const popRef = useRef(null)

  useEffect(() => {
    if (!openPop) return undefined
    const onDown = (e) => {
      if (popRef.current && !popRef.current.contains(e.target)) setOpenPop(null)
    }
    const onKey = (e) => {
      if (e.key === 'Escape') setOpenPop(null)
    }
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [openPop])

  const filtered = useMemo(() => {
    const priceRange = PRICE_RANGES.find((r) => r.key === filters.price)
    const list = CARS.filter((car) => {
      if (!matchesCategory(car, filters.category)) return false
      if (priceRange && !(car.monthly >= priceRange.min && car.monthly < priceRange.max)) return false
      return true
    })
    const sorted = [...list]
    if (sort === 'price-asc') sorted.sort((a, b) => a.monthly - b.monthly || a.recommended - b.recommended)
    else if (sort === 'price-desc') sorted.sort((a, b) => b.monthly - a.monthly || a.recommended - b.recommended)
    else if (sort === 'km-asc') sorted.sort((a, b) => a.km - b.km || a.recommended - b.recommended)
    else sorted.sort((a, b) => a.recommended - b.recommended)
    return sorted
  }, [filters, sort])

  const hasFilter = filters.category !== 'all' || filters.price !== 'all'
  const priceLabel = PRICE_RANGES.find((r) => r.key === filters.price)?.label

  const setCategory = (category) => {
    setFilters((f) => ({ ...f, category }))
    setOpenPop(null)
  }
  const reset = () => {
    setFilters(DEFAULT_FILTERS)
    setSort('recommend')
  }

  const scrollToReviews = () => {
    document.getElementById('reviews')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <section id="catalog" className="scroll-mt-20 bg-white py-14 sm:py-20">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
        {/* 섹션 헤더 + 이용 예시 바로가기 */}
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-bold text-brand">100% 전기차</p>
            <h2 className="mt-2 text-[28px] font-extrabold leading-tight tracking-tight sm:text-4xl">
              지금 구독 가능한 Model Y {CARS.length}대
            </h2>
            <p className="mt-2 text-sm text-ink-soft sm:text-[15px]">
              테슬라 Model Y만 운영합니다. 요금은 연 2만km 기준, 부가세 포함 월 구독료이며 개인·개인사업자·법인 모두 같은 조건입니다.
            </p>
            <p className="mt-1 text-xs text-ink-mute">카드의 주행 영상은 AI로 제작한 예시이며, 상세 페이지에서 실차 사진을 볼 수 있습니다.</p>
          </div>

          <button
            type="button"
            onClick={scrollToReviews}
            data-testid="review-badge"
            className="inline-flex w-fit items-center gap-2.5 rounded-full border border-line bg-white py-1.5 pl-2 pr-3.5 shadow-sm transition hover:border-ink/20 hover:shadow-md"
            aria-label="이용 예시로 이동"
          >
            <span className="grid h-7 w-7 place-items-center rounded-full bg-obsidian text-brand-bright" aria-hidden="true">
              <IconDoc className="h-4 w-4" />
            </span>
            <span className="text-[13px] font-bold sm:text-sm" data-testid="review-badge-text">
              이용 예시 보기
            </span>
            <IconChevronRight className="h-4 w-4 text-ink-mute" />
          </button>
        </div>

        {/* 필터 & 정렬 바 */}
        <div className="mt-8 rounded-3xl border border-line bg-mist/60 p-4 sm:p-5" data-testid="filter-bar">
          <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
            <div
              ref={popRef}
              className="flex flex-wrap items-center gap-2"
              role="group"
              aria-label="차량 유형 필터"
            >
              {CATEGORY_CHIPS.map((chip) => (
                <button
                  key={chip.key}
                  type="button"
                  aria-pressed={filters.category === chip.key}
                  data-testid={`chip-${chip.key}`}
                  onClick={() => setCategory(chip.key)}
                  className={cn(chipBase, filters.category === chip.key ? chipOn : chipOff)}
                >
                  {chip.label}
                </button>
              ))}

              <div className="relative">
                <button
                  type="button"
                  data-testid="filter-price"
                  aria-haspopup="listbox"
                  aria-expanded={openPop === 'price'}
                  onClick={() => setOpenPop(openPop === 'price' ? null : 'price')}
                  className={cn(chipBase, filters.price !== 'all' ? chipOn : chipOff)}
                >
                  {filters.price !== 'all' ? `월 구독료 · ${priceLabel}` : '월 구독료'}
                  <IconChevronDown
                    className={cn('h-3.5 w-3.5 transition-transform', openPop === 'price' && 'rotate-180')}
                  />
                </button>
                {openPop === 'price' ? (
                  <div
                    role="listbox"
                    aria-label="월 구독료 범위 선택"
                    data-testid="price-panel"
                    className="absolute left-0 top-[calc(100%+8px)] z-30 w-60 animate-fade-in rounded-2xl border border-line bg-white p-2 shadow-float"
                  >
                    {PRICE_RANGES.map((opt) => (
                      <button
                        key={opt.key}
                        type="button"
                        role="option"
                        aria-selected={filters.price === opt.key}
                        data-testid={`price-option-${opt.key}`}
                        onClick={() => {
                          setFilters((f) => ({ ...f, price: opt.key }))
                          setOpenPop(null)
                        }}
                        className={cn(
                          'flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm font-medium transition',
                          filters.price === opt.key ? 'bg-brand-soft text-brand' : 'text-ink-soft hover:bg-mist',
                        )}
                      >
                        {opt.label}
                        {filters.price === opt.key ? <span className="text-xs font-bold">선택됨</span> : null}
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>
            </div>

            <div className="flex items-center gap-3">
              <label htmlFor="sort-select" className="sr-only">
                정렬
              </label>
              <div className="relative">
                <select
                  id="sort-select"
                  data-testid="sort-select"
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                  className="appearance-none rounded-full border border-line bg-white py-2 pl-4 pr-9 text-[13px] font-semibold text-ink shadow-sm outline-none transition hover:border-ink/30 sm:text-sm"
                >
                  {SORT_OPTIONS.map((o) => (
                    <option key={o.key} value={o.key}>
                      {o.label}
                    </option>
                  ))}
                </select>
                <IconChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-mute" />
              </div>
              <span data-testid="result-count" className="whitespace-nowrap text-[13px] text-ink-mute">
                전체 {CARS.length}대 중{' '}
                <strong className="font-bold text-ink" data-testid="result-number">
                  {filtered.length}
                </strong>
                대 표시
              </span>
            </div>
          </div>

          {hasFilter ? (
            <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-line/80 pt-3 text-[13px]">
              <span className="font-semibold text-ink-soft">적용된 필터</span>
              {filters.category !== 'all' ? (
                <button
                  type="button"
                  onClick={() => setCategory('all')}
                  className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-xs font-semibold text-ink ring-1 ring-line hover:ring-ink/30"
                >
                  {CATEGORY_CHIPS.find((c) => c.key === filters.category)?.label}
                  <IconClose className="h-3 w-3" />
                </button>
              ) : null}
              {filters.price !== 'all' ? (
                <button
                  type="button"
                  onClick={() => setFilters((f) => ({ ...f, price: 'all' }))}
                  className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-xs font-semibold text-ink ring-1 ring-line hover:ring-ink/30"
                >
                  월 구독료 · {priceLabel}
                  <IconClose className="h-3 w-3" />
                </button>
              ) : null}
              <button
                type="button"
                onClick={reset}
                data-testid="reset-filters"
                className="ml-auto text-xs font-semibold text-brand underline-offset-2 hover:underline"
              >
                필터 초기화
              </button>
            </div>
          ) : null}
        </div>

        {/* 차량 그리드 */}
        {filtered.length > 0 ? (
          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3" data-testid="car-grid">
            {filtered.map((car) => (
              <CarCard key={car.id} car={car} />
            ))}
          </div>
        ) : (
          <div
            data-testid="catalog-empty"
            className="mt-8 flex flex-col items-center justify-center rounded-3xl border border-dashed border-line bg-mist/50 px-6 py-20 text-center"
          >
            <p className="text-lg font-bold">조건에 맞는 차량이 없어요</p>
            <p className="mt-1.5 text-sm text-ink-mute">
              필터를 조금 넓히거나, 월 구독료 {man(Math.min(...CARS.map((c) => c.monthly)))}부터 시작하는 전체 차량을 확인해 보세요.
            </p>
            <button
              type="button"
              onClick={reset}
              data-testid="empty-reset"
              className="mt-5 rounded-full bg-ink px-5 py-2.5 text-sm font-bold text-white hover:bg-ink-2"
            >
              필터 초기화
            </button>
          </div>
        )}
      </div>
    </section>
  )
}
