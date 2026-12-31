import credits from '../../CREDITS.md?raw'
import { CARS } from '../data/cars.js'

// 어드민에서 사진 출처를 적은 차 가운데 문서에 아직 없는 것
const extra = CARS.filter((c) => c.imageCredit && !credits.includes(c.model))

/** CREDITS.md를 그대로 읽어 보여 줍니다. 출처는 그 파일 한 곳에서만 고칩니다. */
const inline = (s) => s.split(/(\*\*[^*]+\*\*|`[^`]+`|https:\/\/[^\s,]+)/).map((p, i) => {
  if (p.startsWith('**')) return <strong key={i} className="font-semibold text-ink">{p.slice(2, -2)}</strong>
  if (p.startsWith('`')) return <span key={i}>{p.slice(1, -1)}</span>
  if (p.startsWith('https://')) return <a key={i} href={p} target="_blank" rel="noopener noreferrer" className="break-all text-brand hover:underline">{p.includes('/wiki/File:') ? '원본 사진' : p}</a>
  return p
})

export default function CreditsPage() {
  return (
    <div className="mx-auto max-w-[760px] px-4 py-10 text-[15px] leading-relaxed text-ink-soft sm:px-6 sm:py-14" data-testid="credits-page">
      {credits.split(/\r?\n\s*\r?\n/).map((b, i) => {
        if (b.startsWith('# ')) return <h1 key={i} className="mb-4 text-2xl font-bold text-ink sm:text-[28px]">사진과 영상 출처</h1>
        if (b.startsWith('## ')) return <h2 key={i} className="mb-2 mt-9 text-lg font-semibold text-ink">{b.slice(3)}</h2>
        if (b.startsWith('- ')) return <ul key={i} className="mt-2 space-y-1">{b.split(/\r?\n/).map((l) => <li key={l}>{inline(l.replace(/^- /, ''))}</li>)}</ul>
        return <p key={i} className="mt-2">{inline(b)}</p>
      })}
      {extra.length ? <><h2 className="mb-2 mt-9 text-lg font-semibold text-ink">그 밖의 차량 사진</h2><ul className="space-y-1">{extra.map((c) => <li key={c.id}>{c.brandKo} {c.model}: {inline(c.imageCredit)}</li>)}</ul></> : null}
    </div>
  )
}
