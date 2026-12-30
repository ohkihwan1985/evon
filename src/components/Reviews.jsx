import { USE_CASES } from '../data/cars.js'
import { IconCheck } from './Icons.jsx'

// 이용 예시 — 실제 후기가 아닌 상황별 예시입니다. 별점·만족도 같은 실적 수치는 표시하지 않습니다.
export default function Reviews({ limit, heading = '이렇게 이용할 수 있어요' }) {
  const list = limit ? USE_CASES.slice(0, limit) : USE_CASES

  return (
    <section
      id="reviews"
      aria-labelledby="reviews-title"
      className="relative scroll-mt-20 overflow-hidden bg-obsidian py-16 text-white sm:py-24"
    >
      <div aria-hidden="true" className="case-grid pointer-events-none absolute inset-0" />

      <div className="relative mx-auto max-w-[1200px] px-4 sm:px-6">
        <p className="text-xs font-bold text-brand-bright">이용 예시</p>
        <h2
          id="reviews-title"
          className="mt-2 text-balance text-[28px] font-extrabold leading-tight tracking-tight sm:text-4xl"
        >
          {heading}
        </h2>
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/65 sm:text-[15px]" data-testid="use-case-notice">
          개인·개인사업자·법인이 어떤 상황에서 어떻게 쓸 수 있는지 정리한 예시입니다. 실제 고객 후기가 아닙니다.
        </p>

        <div className="mt-8 grid gap-4 sm:gap-5 md:grid-cols-2 xl:grid-cols-3">
          {list.map((r) => (
            <article
              key={r.id}
              data-testid={`review-${r.id}`}
              className="flex flex-col rounded-2xl border border-titanium/70 bg-ink/95 p-5 sm:p-6"
            >
              <p className="flex flex-wrap items-center gap-2 text-[13px] text-white/70">
                <span className="rounded-md bg-brand px-2 py-1 text-[11px] font-bold text-white">{r.badge}</span>
                {r.who}
              </p>

              <h3 className="mt-4 text-pretty text-[18px] font-extrabold leading-[1.45] tracking-tight sm:text-[19px]">
                {r.headline}
              </h3>

              <dl className="mt-4 space-y-3 text-[13px] leading-relaxed sm:text-sm">
                <div>
                  <dt className="text-[12px] font-bold text-white/55">이런 상황이라면</dt>
                  <dd className="mt-1 text-white/70">{r.need}</dd>
                </div>
                <div className="border-t border-titanium/70 pt-3">
                  <dt className="text-[12px] font-bold text-brand-bright">이렇게 해결됩니다</dt>
                  <dd className="mt-1 font-medium text-white/90">{r.fit}</dd>
                </div>
              </dl>

              <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5 text-[12px] text-white/70" aria-label="핵심 조건">
                {r.tags.map((t) => (
                  <li key={t} className="inline-flex items-center gap-1">
                    <IconCheck className="h-3.5 w-3.5 text-brand-bright" />
                    {t}
                  </li>
                ))}
              </ul>

              <div className="mt-auto pt-5">
                <p className="border-t border-titanium/70 pt-4 text-[12px] leading-relaxed text-white/60">
                  <strong className="font-bold text-white">{r.car}</strong>
                  <br />
                  이용 {r.term} · {r.mileage} 가정
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
