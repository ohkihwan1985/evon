import { PROCESS_STEPS } from '../data/cars.js'

export default function ProcessSteps() {
  return (
    <ol className="grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-4" data-testid="process-steps">
      {PROCESS_STEPS.map((s, i) => (
        <li key={s.title} data-testid={`process-step-${i + 1}`} className="border-t-2 border-ink pt-4">
          <h3 className="text-base font-semibold">{i + 1}. {s.title}</h3>
          <p className="mt-1.5 text-[15px] leading-relaxed text-ink-soft">{s.desc}</p>
        </li>
      ))}
    </ol>
  )
}
