import { man } from '../lib/format.js'
import { annualKmLabel } from '../data/mileage.js'

/** 휴대폰에서만 보이는 신청 줄. PC에서는 오른쪽 요금 칸이 계속 보입니다. */
export default function BottomBar({ monthly, annualKm, label, onApply }) {
  return (
    <div data-testid="bottom-bar" className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white pb-[env(safe-area-inset-bottom)] lg:hidden">
      <div className="flex items-center justify-between gap-4 px-4 py-2.5">
        <div className="min-w-0">
          <p className="text-lg font-bold leading-tight tabular" data-testid="bottom-bar-price">월 {man(monthly)}</p>
          <p className="text-[13px] text-ink-soft">{annualKmLabel(annualKm)}, 부가세 포함</p>
        </div>
        <button type="button" onClick={onApply} data-testid="apply-cta-bottom" className="h-12 shrink-0 rounded-lg bg-brand px-6 text-base font-semibold text-white">{label}</button>
      </div>
    </div>
  )
}
