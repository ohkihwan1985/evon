// 차량 목록에서 쓰는 검색·정렬 규칙. 조건은 주소창에 남겨 뒤로 가기와 공유가 그대로 됩니다.
import { CARS, PRICE_RANGES } from '../data/cars.js'

// 최근 국내 신규 등록이 많은 순서. 여기에 없는 브랜드는 수입차 맨 뒤에 가나다순으로 나옵니다.
const DOMESTIC = ['Kia', 'Hyundai', 'Genesis', 'KGM', 'Renault Korea', 'Chevrolet']
const POPULAR = ['Tesla', 'BMW', 'Mercedes-Benz', 'Polestar', ...DOMESTIC]
const rank = (key) => (POPULAR.includes(key) ? POPULAR.indexOf(key) : 99)

export const READY = CARS.filter((c) => c.ready)
export const BRANDS = [...new Map(CARS.map((c) => [c.brand, c.brandKo])).entries()]
  .map(([key, label]) => ({ key, label, n: CARS.filter((c) => c.brand === key).length }))
  .sort((a, b) => rank(a.key) - rank(b.key) || a.label.localeCompare(b.label, 'ko'))
export const BRAND_GROUPS = [['수입', false], ['국산', true]]
  .map(([label, domestic]) => ({ label, brands: BRANDS.filter((b) => DOMESTIC.includes(b.key) === domestic) }))
  .filter((g) => g.brands.length)
export const TYPES = [...new Set(CARS.map((c) => c.category))]

const SORTS = {
  recommend: (a, b) => b.promo - a.promo || b.ready - a.ready || a.recommended - b.recommended,
  'price-asc': (a, b) => a.monthly - b.monthly,
  'price-desc': (a, b) => b.monthly - a.monthly,
  'km-asc': (a, b) => a.km - b.km,
  'range-desc': (a, b) => b.range - a.range,
}

export function readFilters(params) {
  const brands = (params.get('brand') || '').split(',').filter((b) => BRANDS.some((x) => x.key === b))
  const type = TYPES.includes(params.get('type')) ? params.get('type') : ''
  const price = PRICE_RANGES.some((r) => r.key === params.get('price')) ? params.get('price') : ''
  const sort = params.get('sort') in SORTS ? params.get('sort') : 'recommend'
  return { q: params.get('q') || '', brands, type, price, ready: params.get('ready') === '1', sort }
}

export function writeFilters(f) {
  const p = new URLSearchParams()
  if (f.q) p.set('q', f.q)
  if (f.brands.length) p.set('brand', f.brands.join(','))
  if (f.type) p.set('type', f.type)
  if (f.price) p.set('price', f.price)
  if (f.ready) p.set('ready', '1')
  if (f.sort !== 'recommend') p.set('sort', f.sort)
  return p
}

const plain = (s) => s.toLowerCase().replace(/[\s-]/g, '')

export function findCars(f, skip) {
  const range = skip === 'price' ? null : PRICE_RANGES.find((r) => r.key === f.price)
  const words = f.q.trim().split(/\s+/).filter(Boolean).map(plain)
  return CARS.filter((c) => {
    if (skip !== 'brand' && f.brands.length && !f.brands.includes(c.brand)) return false
    if (skip !== 'type' && f.type && c.category !== f.type) return false
    if (range && !(c.monthly >= range.min && c.monthly < range.max)) return false
    if (skip !== 'ready' && f.ready && !c.ready) return false
    const text = plain(`${c.brandKo}${c.brand}${c.model}${c.shortName}${c.category}${c.color}${c.year}`)
    return words.every((w) => text.includes(w))
  }).sort((a, b) => SORTS[f.sort](a, b) || a.recommended - b.recommended)
}
