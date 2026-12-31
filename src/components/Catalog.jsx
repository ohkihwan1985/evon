import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { CARS, PRICE_RANGES, SORT_OPTIONS } from '../data/cars.js'
import { BRAND_LOGOS } from '../data/brand-logos.js'
import { cn } from '../lib/format.js'
import { BRANDS, BRAND_GROUPS, READY, TYPES, findCars, readFilters, writeFilters } from '../lib/cars.js'
import CarCard from './CarCard.jsx'
import Modal, { ModalHeader } from './Modal.jsx'
import { IconClose, IconFilter, IconSearch } from './Icons.jsx'

/** 로고가 없는 브랜드는 첫 글자를 보여 줍니다. */
function Logo({ brand, label }) {
  const d = BRAND_LOGOS[brand]
  return <span aria-hidden="true" className="grid size-6 shrink-0 place-items-center text-ink">{d ? <svg viewBox="0 0 24 24" fill="currentColor" className="size-[22px]"><path d={d} /></svg> : <span className="text-sm font-bold">{label[0]}</span>}</span>
}

const EMPTY = { q: '', brands: [], type: '', price: '', ready: false, sort: 'recommend' }

function Choice({ on, n, onClick, children, ...p }) {
  return (
    <button type="button" aria-pressed={on} disabled={!n && !on} onClick={onClick} className={cn('flex min-h-11 items-center justify-between gap-2 rounded-lg border px-3 text-left text-[15px] transition-colors disabled:opacity-40 lg:min-h-9 lg:text-sm', on ? 'border-brand bg-brand-soft font-semibold text-brand' : 'border-line bg-white hover:border-ink-mute')} {...p}>
      {children}<span className="text-[13px] font-normal text-ink-mute tabular">{n}</span>
    </button>
  )
}

function Filters({ f, set, where }) {
  const count = (skip, test) => findCars(f, skip).filter(test).length
  const group = 'grid grid-cols-2 gap-2 lg:grid-cols-1 lg:gap-1.5'
  return (
    <div className="space-y-6" data-testid={`filters-${where}`}>
      <fieldset>
        <legend className="mb-2 text-sm font-semibold">브랜드</legend>
        <div className="space-y-4">{BRAND_GROUPS.map((g) => <div key={g.label} role="group" aria-label={`${g.label} 브랜드`} data-testid={`${where}-group-${g.label}`}><p className="mb-1.5 text-[13px] font-medium text-ink-mute">{g.label}</p><div className={group}>{g.brands.map((b) => { const on = f.brands.includes(b.key); return <Choice key={b.key} on={on} n={count('brand', (c) => c.brand === b.key)} data-testid={`${where}-brand-${b.key}`} onClick={() => set({ brands: on ? f.brands.filter((x) => x !== b.key) : [...f.brands, b.key] })}><span className="flex min-w-0 flex-1 items-center gap-2"><Logo brand={b.key} label={b.label} /><span className="truncate">{b.label}</span></span></Choice> })}</div></div>)}</div>
      </fieldset>
      <fieldset>
        <legend className="mb-2 text-sm font-semibold">차종</legend>
        <div className={group}>{TYPES.map((t) => <Choice key={t} on={f.type === t} n={count('type', (c) => c.category === t)} data-testid={`${where}-type-${t}`} onClick={() => set({ type: f.type === t ? '' : t })}>{t}</Choice>)}</div>
      </fieldset>
      <fieldset>
        <legend className="mb-2 text-sm font-semibold">월 구독료</legend>
        <div className={group}>{PRICE_RANGES.map((r) => <Choice key={r.key} on={f.price === r.key} n={count('price', (c) => c.monthly >= r.min && c.monthly < r.max)} data-testid={`${where}-price-${r.key}`} onClick={() => set({ price: f.price === r.key ? '' : r.key })}>{r.label}</Choice>)}</div>
      </fieldset>
    </div>
  )
}

export default function Catalog() {
  const [params, setParams] = useSearchParams()
  const [sheet, setSheet] = useState(false)
  const f = readFilters(params)
  const [text, setText] = useState(f.q)
  const typed = useRef(f.q)
  const set = (d) => { const next = { ...f, ...d }; typed.current = next.q; if (next.q !== text) setText(next.q); setParams(writeFilters(next), { replace: true, preventScrollReset: true }) }
  // 뒤로 가기로 검색어가 바뀌면 입력 칸도 맞춥니다.
  useEffect(() => { if (f.q !== typed.current) { typed.current = f.q; setText(f.q) } }, [f.q])

  const cars = findCars(f)
  const tags = [
    ...(f.q ? [[`"${f.q}"`, { q: '' }]] : []),
    ...f.brands.map((b) => [BRANDS.find((x) => x.key === b).label, { brands: f.brands.filter((x) => x !== b) }]),
    ...(f.type ? [[f.type, { type: '' }]] : []),
    ...(f.price ? [[PRICE_RANGES.find((r) => r.key === f.price).label, { price: '' }]] : []),
  ]
  return (
    <section id="catalog" aria-labelledby="catalog-title" className="mx-auto max-w-[1240px] scroll-mt-20 px-4 pb-20 pt-12 sm:px-6 sm:pt-20">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <div>
          <h1 id="catalog-title" className="text-[28px] font-bold leading-tight sm:text-4xl">전기차 한눈에 보기</h1>
          <p className="mt-2 text-base text-ink-soft">{READY.length ? <>즉시 출고 가능 <strong className="font-bold text-brand" data-testid="ready-count">{READY.length}대</strong></> : '차량별 출고 일정은 문의해 주세요'}</p>
        </div>
        <label className="relative w-full sm:w-80">
          <span className="sr-only">차량 검색</span>
          <IconSearch className="pointer-events-none absolute left-3.5 top-1/2 size-[18px] -translate-y-1/2 text-ink-mute" />
          <input type="search" data-testid="search" value={text} onChange={(e) => { setText(e.target.value); set({ q: e.target.value }) }} placeholder="어떤 차를 찾으세요?" className="h-12 w-full rounded-lg border border-line bg-white pl-10 pr-3 text-base outline-none placeholder:text-ink-mute focus:border-brand" />
        </label>
      </div>

      <div className="mt-6 lg:grid lg:grid-cols-[216px_minmax(0,1fr)] lg:gap-10">
        <aside aria-label="차량 조건" className="hidden lg:block"><div className="sticky top-20"><Filters f={f} set={set} where="side" /></div></aside>
        <div className="min-w-0">
          <div className="sticky top-14 z-20 -mx-4 flex items-center gap-2 bg-white px-4 py-2 sm:static sm:mx-0 sm:px-0 sm:py-0">
            <button type="button" data-testid="open-filters" onClick={() => setSheet(true)} className="inline-flex h-11 items-center gap-1.5 rounded-lg border border-line px-3.5 text-[15px] font-semibold lg:hidden"><IconFilter className="size-[18px]" />조건{tags.length ? ` ${tags.length}` : ''}</button>
            <button type="button" role="switch" aria-checked={f.ready} data-testid="ready-only" onClick={() => set({ ready: !f.ready })} className="inline-flex h-11 items-center gap-2 px-1 text-[15px] sm:text-sm">
              <span aria-hidden="true" className={cn('flex h-5 w-9 items-center rounded-full p-0.5 transition-colors', f.ready ? 'justify-end bg-brand' : 'bg-slate-300')}><span className="size-4 rounded-full bg-white" /></span>즉시 출고
            </button>
            <label className="ml-auto"><span className="sr-only">정렬</span><select data-testid="sort-select" value={f.sort} onChange={(e) => set({ sort: e.target.value })} className="h-11 rounded-lg bg-white pr-1 text-right text-[15px] font-medium sm:text-sm">{SORT_OPTIONS.map((o) => <option key={o.key} value={o.key}>{o.label}</option>)}</select></label>
          </div>
          <div className="mt-2 flex min-h-8 flex-wrap items-center gap-2 text-sm">
            <span data-testid="result-count" aria-live="polite" className="mr-1 text-ink-soft">{cars.length === CARS.length ? '전체 ' : ''}<strong className="font-semibold text-ink" data-testid="result-number">{cars.length}</strong>대</span>
            {tags.map(([l, d]) => <button key={l} type="button" onClick={() => set(d)} aria-label={`${l} 조건 빼기`} className="inline-flex h-8 items-center gap-1 rounded-md bg-mist-2 px-2.5 font-medium">{l}<IconClose className="size-3.5 text-ink-mute" /></button>)}
            {tags.length || f.ready ? <button type="button" data-testid="reset-filters" onClick={() => set({ ...EMPTY, sort: f.sort })} className="h-8 px-1 font-medium text-brand hover:underline">모두 지우기</button> : null}
          </div>
          {cars.length ? (
            <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3" data-testid="car-grid">{cars.map((c) => <CarCard key={c.id} car={c} />)}</div>
          ) : (
            <div data-testid="catalog-empty" className="mt-4 rounded-lg bg-mist px-6 py-16 text-center">
              <p className="text-lg font-semibold">조건에 맞는 차가 없습니다</p>
              <button type="button" data-testid="empty-reset" onClick={() => set(EMPTY)} className="mt-4 h-11 rounded-lg bg-ink px-5 text-[15px] font-semibold text-white">전체 차량 보기</button>
            </div>
          )}
        </div>
      </div>

      <Modal open={sheet} onClose={() => setSheet(false)} titleId="filter-title" name="filters">
        <ModalHeader titleId="filter-title" title="조건으로 찾기" onClose={() => setSheet(false)} />
        <div className="overflow-y-auto px-5 py-5"><Filters f={f} set={set} where="sheet" /></div>
        <div className="flex gap-2 border-t border-line p-4"><button type="button" onClick={() => set({ ...EMPTY, sort: f.sort })} className="h-12 rounded-lg border border-line px-5 font-semibold">초기화</button><button type="button" data-testid="filters-done" onClick={() => setSheet(false)} className="h-12 flex-1 rounded-lg bg-brand font-semibold text-white">{cars.length}대 보기</button></div>
      </Modal>
    </section>
  )
}
