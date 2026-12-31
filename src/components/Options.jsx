import OPTIONS from '../data/options.json' with { type: 'json' }
import { cn } from '../lib/format.js'
import { IconCheck } from './Icons.jsx'

/** 차종 기본 옵션과 추가 옵션. 확인되지 않은 옵션은 '없음'이라고 적지 않고 보여 주지 않습니다. */
export default function Options({ car }) {
  const { base = [], extra = [] } = car.options || {}
  const groups = OPTIONS.groups.map((g) => ({ name: g.name, items: g.items.filter((i) => base.includes(i.key) || extra.includes(i.key)) })).filter((g) => g.items.length)
  if (!groups.length) return null
  const total = groups.reduce((n, g) => n + g.items.length, 0)
  const added = groups.flatMap((g) => g.items).filter((i) => extra.includes(i.key))
  return (
    <section aria-labelledby="options-title" data-testid="options">
      <h2 id="options-title" className="text-xl font-bold sm:text-2xl">옵션 <span className="font-medium text-ink-mute tabular" data-testid="options-count">{total}</span></h2>
      {added.length ? (
        <div className="mt-5 rounded-lg bg-brand-soft px-4 py-3.5" data-testid="options-extra">
          <h3 className="text-sm font-semibold text-brand">추가 선택 옵션</h3>
          <p className="mt-1 text-[15px] font-semibold">{added.map((i) => i.name).join(', ')}</p>
        </div>
      ) : null}
      <div className="mt-5 border-t border-ink">
        {groups.map((g) => (
          <div key={g.name} className="grid gap-3 border-b border-line py-5 sm:grid-cols-[140px_1fr] sm:gap-6">
            <h3 className="text-[15px] text-ink-soft">{g.name}</h3>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-2.5 md:grid-cols-3">
              {g.items.map((i) => (
                <li key={i.key} className={cn('flex items-start gap-1.5 text-[15px] leading-snug', extra.includes(i.key) && 'font-semibold text-brand')}>
                  <IconCheck className="mt-0.5 size-4 shrink-0 text-brand" /><span>{i.name}{extra.includes(i.key) ? <span className="sr-only"> (추가 선택)</span> : null}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  )
}
