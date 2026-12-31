import { PROCESS_STEPS } from '../data/cars.js'

export default function ProcessSteps() {
  return (
    <ol className="grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-4" data-testid="process-steps">
      {PROCESS_STEPS.map((s, i) => (
        <li key={s.title} data-testid={`process-step-${i + 1}`} className="border-t-2 border-ink pt-5">
          <span aria-hidden="true" className="block text-5xl font-bold leading-none text-brand tabular">{i + 1}</span>
          <h3 className="mt-5 text-xl font-bold">{s.title}</h3>
          <p className="mt-1.5 text-[15px] leading-relaxed text-ink-soft">{s.desc}</p>
        </li>
      ))}
    </ol>
  )
}
