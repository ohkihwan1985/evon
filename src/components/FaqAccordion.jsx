import { IconChevronDown } from './Icons.jsx'

export default function FaqAccordion({ items, idPrefix = 'faq' }) {
  return (
    <div className="border-t border-ink">
      {items.map((item, i) => (
        <details key={item.q} data-testid={`${idPrefix}-item-${i}`} className="group border-b border-line">
          <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-3 text-base font-medium [&::-webkit-details-marker]:hidden">{item.q}<IconChevronDown className="size-5 shrink-0 text-ink-mute transition-transform group-open:rotate-180" /></summary>
          <p className="pb-5 pr-8 text-[15px] leading-relaxed text-ink-soft">{item.a}</p>
        </details>
      ))}
    </div>
  )
}
