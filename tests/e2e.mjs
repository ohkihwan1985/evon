// EV:ON MVP — Playwright(headless Chromium) E2E 검증 스크립트
// 실행: npm run test:e2e   (내부에서 `vite preview`를 띄우고 검증 후 종료합니다)
import { spawn } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import { chromium } from 'playwright-core'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')
const PORT = Number(process.env.PREVIEW_PORT || 4173)
const BASE = `http://127.0.0.1:${PORT}`
// 브라우저 찾는 순서: CHROMIUM_PATH → Playwright가 설치한 Chromium → PC에 설치된 Chrome
const CHROME = [
  process.env.CHROMIUM_PATH,
  chromium.executablePath(),
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
].find((p) => p && existsSync(p))
const SHOTS = path.join(ROOT, 'screenshots')
const DOWNLOADS = process.env.SHOT_DIR || SHOTS

if (process.env.PW_LIBS) {
  process.env.LD_LIBRARY_PATH = `${process.env.PW_LIBS}:${process.env.LD_LIBRARY_PATH || ''}`
}
// 임시 폴더 용량이 작은 환경에서는 PW_TMP로 다른 경로를 지정할 수 있습니다.
if (process.env.PW_TMP) {
  mkdirSync(process.env.PW_TMP, { recursive: true })
  for (const k of ['TMPDIR', 'TMP', 'TEMP']) process.env[k] = process.env.PW_TMP
}

if (!CHROME) {
  console.error('Chromium을 찾을 수 없습니다. npx playwright-core install chromium 을 실행하거나 CHROMIUM_PATH를 지정하세요.')
  process.exit(1)
}
mkdirSync(SHOTS, { recursive: true })
mkdirSync(DOWNLOADS, { recursive: true })

const results = []
let failed = 0
function check(name, cond, detail = '') {
  const ok = !!cond
  if (!ok) failed += 1
  results.push({ name, ok, detail })
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}`)
}

// 정적 점검: 카탈로그 데이터가 참조하는 이미지 파일이 실제로 존재하는지
const carsSrc = readFileSync(path.join(ROOT, 'src/data/cars.js'), 'utf8')
const carsJson = readFileSync(path.join(ROOT, 'src/data/cars.json'), 'utf8')
const imgNames = [...carsJson.matchAll(/"\.\/images\/([^"]+)\.webp"/g)].map((m) => m[1])
const missingImgs = imgNames.filter((n) => !existsSync(path.join(ROOT, 'public/images', `${n}.webp`)))
check(
  '정적: 카탈로그가 참조하는 이미지 파일 모두 존재',
  imgNames.length > 0 && missingImgs.length === 0,
  `총 ${imgNames.length}개 참조, 누락 ${missingImgs.join(',') || '없음'}`,
)

// 정적 점검: 주행 영상(CAR_VIDEOS)이 있는 모든 차의 .mp4(웹)와 .gif(미니앱 대체)가 모두 존재하는지
const CARS = JSON.parse(readFileSync(path.join(ROOT, 'src/data/cars.json'), 'utf8'))
const OPTIONS = JSON.parse(readFileSync(path.join(ROOT, 'src/data/options.json'), 'utf8'))
const READY = CARS.filter((c) => c.ready)
const carOf = (id) => CARS.find((c) => c.id === id)
const optionKeys = new Set(OPTIONS.groups.flatMap((g) => g.items.map((i) => i.key)))
check('정적: 차량 10대 이상, 주소 이름이 겹치지 않음', CARS.length >= 10 && new Set(CARS.map((c) => c.id)).size === CARS.length, `${CARS.length}대`)
check('정적: 예시 차량은 바로 출고로 세지 않음', CARS.every((c) => !(c.sample && c.ready)) && READY.length > 0, `바로 출고 ${READY.length}대`)
check('정적: 옵션이 모두 옵션표에 있고 기본·추가가 겹치지 않음', CARS.every((c) => [...c.options.base, ...c.options.extra].every((k) => optionKeys.has(k)) && !c.options.extra.some((k) => c.options.base.includes(k))))
check('정적: 공개 자료에 원가·개인정보 칸 없음', !/purchase|residual|plate|"vin"|seller|memo|customer|phone/i.test(JSON.stringify(CARS)))
const videoMapBlock = (carsSrc.match(/export const CAR_VIDEOS = \{([\s\S]*?)\n\}/) || [])[1] || ''
const videoEntries = [...videoMapBlock.matchAll(/'([a-z0-9-]+)':\s*'\.\/videos\/([^']+)'/g)].map((m) => ({ id: m[1], file: m[2] }))
const missingVideos = videoEntries.flatMap((e) => {
  const base = e.file.replace(/\.mp4$/, '')
  return [`${base}.mp4`, `${base}.gif`].filter((f) => !existsSync(path.join(ROOT, 'public/videos', f))).map((f) => `${e.id}:${f}`)
})
check(
  '정적: CAR_VIDEOS의 차가 모두 등록된 차이고 mp4·gif·첫 장면 파일이 있음',
  videoEntries.length >= 3 && missingVideos.length === 0 && videoEntries.every((e) => carOf(e.id) && existsSync(path.join(ROOT, 'public/images', e.file.replace(/\.mp4$/, '-poster.webp')))),
  `총 ${videoEntries.length}대, 누락 ${missingVideos.join(',') || '없음'}`,
)
const gifOverLimit = videoEntries
  .map((e) => e.file.replace(/\.mp4$/, '.gif'))
  .filter((f) => existsSync(path.join(ROOT, 'public/videos', f)) && statSync(path.join(ROOT, 'public/videos', f)).size > 5120 * 1024)
check('정적: GIF 개당 5,120KB 이하', gifOverLimit.length === 0, gifOverLimit.join(',') || '전체 통과')
const gifTotalBytes = videoEntries
  .map((e) => e.file.replace(/\.mp4$/, '.gif'))
  .filter((f) => existsSync(path.join(ROOT, 'public/videos', f)))
  .reduce((s, f) => s + statSync(path.join(ROOT, 'public/videos', f)).size, 0)
check('정적: GIF 합계 26MB 이하', gifTotalBytes <= 26 * 1024 * 1024, `${(gifTotalBytes / 1024 / 1024).toFixed(2)} MiB`)
// 미니앱 업로드 제한: .mp4는 올릴 수 없고, 나머지 파일(html·js·css·webp·gif·svg) 합계 30,720KB 이하·개당 5,120KB 이하
const distDir = path.join(ROOT, 'dist')
if (existsSync(distDir)) {
  const uploadFiles = readdirSync(distDir, { recursive: true })
    .map((f) => ({ f, p: path.join(distDir, f) }))
    .filter(({ p }) => statSync(p).isFile() && !p.endsWith('.mp4'))
  const uploadTotal = uploadFiles.reduce((s, { p }) => s + statSync(p).size, 0)
  const uploadOver = uploadFiles.filter(({ p }) => statSync(p).size > 5120 * 1024).map(({ f }) => f)
  check(
    '정적: 미니앱 업로드 대상(mp4 제외) 합계 30,720KB 이하·개당 5,120KB 이하',
    uploadTotal <= 30720 * 1024 && uploadOver.length === 0,
    `${(uploadTotal / 1024).toFixed(0)} KB / ${(uploadTotal / 1024 / 1024).toFixed(2)} MiB, ${uploadFiles.length}개, 초과 ${uploadOver.join(',') || '없음'}`,
  )
} else {
  check('정적: 미니앱 업로드 대상(mp4 제외) 합계 30,720KB 이하·개당 5,120KB 이하', false, 'dist 없음 — 먼저 npm run build')
}

const CATALOG_VIDEO_IDS = videoEntries.map((e) => e.id)
const CARD_VIDEO_FILES = Object.fromEntries(videoEntries.map((e) => [e.id, e.file]))

async function waitForServer(url, timeoutMs = 20000) {
  const start = Date.now()
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url)
      if (res.ok) return
    } catch {
      /* retry */
    }
    await new Promise((r) => setTimeout(r, 200))
  }
  throw new Error(`Server did not start at ${url}`)
}

const server = spawn(
  process.execPath,
  [path.join(ROOT, 'node_modules/vite/bin/vite.js'), 'preview', '--host', '127.0.0.1', '--port', String(PORT), '--strictPort'],
  { cwd: ROOT, stdio: ['ignore', 'pipe', 'pipe'], env: process.env },
)
let serverLog = ''
server.stdout.on('data', (d) => (serverLog += d))
server.stderr.on('data', (d) => (serverLog += d))

const consoleErrors = []
const pageErrors = []
const badResponses = []

let browser

try {
  await waitForServer(BASE)

  browser = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--disable-dev-shm-usage', '--mute-audio'] })

  /* ------------------------------------------------------------------ helpers */
  const newPage = async (viewport) => {
    const context = await browser.newContext({ viewport, locale: 'ko-KR', timezoneId: 'Asia/Seoul' })
    const page = await context.newPage()
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(`[console] ${msg.text()} @ ${page.url()}`)
    })
    page.on('pageerror', (err) => pageErrors.push(`[pageerror] ${err.message} @ ${page.url()}`))
    page.on('response', (res) => {
      if (res.status() >= 400) badResponses.push(`${res.status()} ${res.url()}`)
    })
    page.on('requestfailed', (req) => {
      const err = req.failure()?.errorText || ''
      const url = req.url()
      // 페이지 이동·슬라이드 전환으로 진행 중이던 미디어(영상) 요청이 중단되는 것은 정상 동작
      if (err.includes('ERR_ABORTED') && (req.resourceType() === 'media' || /\.(mp4|webm)(\?|$)/.test(url))) return
      badResponses.push(`REQFAILED ${url} ${err}`)
    })
    return { context, page }
  }

  /* ============================================================== DESKTOP RUN */
  const { context: desktopCtx, page } = await newPage({ width: 1280, height: 800 })

  await page.goto(`${BASE}/`, { waitUntil: 'networkidle' })
  await page.waitForSelector('[data-testid="hero-slider"]')

  // 1) 메인 페이지 기본
  const cardIds = (p) => p.locator('[data-testid="car-grid"] article').evaluateAll((els) => els.map((e) => e.dataset.carId))
  const resultN = async (p) => Number(await p.textContent('[data-testid="result-number"]'))
  check('홈: 타이틀에 EV:ON·이브이온', (await page.title()).includes('EV:ON') && (await page.title()).includes('이브이온'), await page.title())
  check('브랜드: 헤더 로고 EV:ON', (await page.textContent('header')).includes('EV:ON'))
  const footerText = await page.textContent('footer')
  check('브랜드: 푸터', footerText.includes('개인, 개인사업자, 법인을 위한 전기차 구독') && footerText.includes('이브이온'))
  const mintLeft = await page.evaluate(() => {
    const bad = ['rgb(89, 240, 195)', 'rgb(79, 255, 176)', 'rgb(31, 94, 255)']
    const off = []
    for (const el of document.querySelectorAll('*')) {
      const s = getComputedStyle(el)
      for (const v of [s.color, s.backgroundColor, s.borderTopColor, s.outlineColor]) if (bad.includes(v)) off.push(el.tagName + ':' + v)
    }
    return off.slice(0, 5)
  })
  check('디자인: 형광 민트·예전 파랑 없음', mintLeft.length === 0, mintLeft.join(', '))
  check('디자인: 자체 포함 글꼴(Pretendard) 적용', await page.evaluate(() => getComputedStyle(document.body).fontFamily.includes('Pretendard') && [...document.fonts].some((f) => f.family.includes('Pretendard') && f.status === 'loaded')))
  const outside = await page.evaluate((o) => performance.getEntriesByType('resource').map((x) => x.name).filter((n) => !n.startsWith(o) && !n.startsWith('data:')), BASE)
  check('외부 주소로 나가는 요청 없음', outside.length === 0, outside.slice(0, 3).join(', '))
  const homeText = await page.textContent('body')
  check('브랜드: 이전 브랜드명 없음(홈)', !/MY GARAGE|마이개러지/.test(homeText))
  check('홈: 바로 출고할 수 있는 차 대수 표시', (await page.textContent('[data-testid="ready-count"]')).trim() === `${READY.length}대`)
  check('홈: 오해할 문구 없음(3대 모두·Model Y 전용·실차 사진 안내)', !/3대 모두|Model Y 전용|실차 사진입니다|CC BY/.test(homeText))
  check('홈: 가상 실적·이용 예시 없음', !/만족도|재계약|별점|이용 예시|플릿/.test(homeText))
  check('홈: 무제한·추가 요금 없음 문구 없음', !/무제한|추가 요금이 없|초과 요금이 없/.test(homeText))
  check('홈: 뺀 차종 없음(Model 3, EQB)', !/EQB|Model 3|하이랜드/i.test(homeText))
  check('홈: 구독 조건(연 2만km·250원·보증금·부가세)', ['연 2만km', '1km당 250원', '월 구독료 1개월분', '부가세 포함', '서울, 경기, 인천 무료'].every((k) => homeText.includes(k)))
  check('홈: FAQ에 개인 이용 안내', homeText.includes('개인도 구독할 수 있나요?'))
  check('홈: 어색한 문구 없음', !/받을 수 있음|브랜드나 차 이름/.test(homeText) && (await page.getAttribute('[data-testid="search"]', 'placeholder')) === '어떤 차를 찾으세요?')
  check('홈: 혜택 네 가지', (await page.locator('[data-testid="benefits"] li').count()) === 4)
  const quote = async (id, km) => { await page.click(`[data-testid="quote-car-${id}"]`); await page.click(`[data-testid="quote-km-${km}"]`); return (await page.textContent('[data-testid="quote-price"]')).replace(/\D/g, '') }
  check('홈: 월 구독료 계산', (await Promise.resolve(quote(READY[1].id, 30000))) === String(READY[1].monthly + 10) && (await quote(READY[0].id, 20000)) === String(READY[0].monthly))
  check('홈: 이용 방법 4단계', (await page.locator('[data-testid^="process-step-"]').count()) === 4)
  check('홈: 전체 차량 카드', (await resultN(page)) === CARS.length && (await cardIds(page)).length === CARS.length, `${await resultN(page)}대`)
  const first = (await cardIds(page))[0]
  check('프로모션: 켠 차가 목록 맨 앞', !CARS.some((c) => c.promo) || carOf(first).promo, first)
  check('카드: 예시 차량은 모두 예시로 표시', (await Promise.all(CARS.filter((c) => c.sample).map((c) => page.textContent(`[data-testid="car-card-${c.id}"]`)))).every((x) => x.includes('예시 차량') && !x.includes('출고 가능')))
  check('카드: 바로 출고 차는 받을 수 있는 날 표시', (await Promise.all(READY.map((c) => page.textContent(`[data-testid="car-card-${c.id}"]`)))).every((x) => /\d+월 \d+일\([월화수목금]\) 출고 가능/.test(x)))
  check('홈: 내비 찜/내 신청/문의 존재', (await page.isVisible('[data-testid="nav-wishlist"]')) && (await page.isVisible('[data-testid="nav-applications"]')) && (await page.isVisible('[data-testid="nav-contact"]')))

  // 모든 이미지가 정상 로드되었는지 (lazy 이미지까지 모두 로드되도록 끝까지 스크롤)
  await page.evaluate(async () => {
    const step = window.innerHeight * 0.8
    for (let y = 0; y <= document.body.scrollHeight; y += step) {
      window.scrollTo({ top: y, behavior: 'instant' })
      await new Promise((r) => setTimeout(r, 80))
    }
    window.scrollTo({ top: 0, behavior: 'instant' })
  })
  await page.waitForLoadState('networkidle')
  await page.waitForTimeout(400)
  const imgStatus = await page.evaluate(() =>
    Array.from(document.images).map((i) => ({ src: i.currentSrc || i.src, ok: i.complete && i.naturalWidth > 0 })),
  )
  const broken = imgStatus.filter((i) => !i.ok && i.src)
  check('홈: 로드된 이미지 깨짐 없음', broken.length === 0, broken.map((b) => b.src).join(', '))

  // 영상이 있는 모든 차의 카드 주행 영상 — 일반 웹(HEAD 200)에서는 <video> 고화질 .mp4 재생
  await page
    .waitForFunction((ids) => ids.every((id) => !!document.querySelector(`[data-testid="car-video-${id}"]`)), CATALOG_VIDEO_IDS, { timeout: 8000 })
    .catch(() => {})
  const cardVideos = await page.evaluate((ids) => {
    const out = {}
    for (const id of ids) {
      const v = document.querySelector(`[data-testid="car-video-${id}"]`)
      const g = document.querySelector(`[data-testid="car-gif-${id}"]`)
      out[id] = v
        ? {
            isVideo: v.tagName === 'VIDEO',
            src: v.currentSrc || v.src,
            poster: v.poster,
            muted: v.muted,
            loop: v.loop,
            playsInline: v.playsInline,
            readyState: v.readyState,
          }
        : g
          ? { isVideo: false, gif: g.currentSrc || g.src }
          : null
    }
    return out
  }, CATALOG_VIDEO_IDS)
  check(
    '카드: 영상이 있는 모든 차 <video> 주행 영상 렌더',
    CATALOG_VIDEO_IDS.every((id) => cardVideos[id] && cardVideos[id].isVideo),
    Object.entries(cardVideos)
      .filter(([, v]) => !v || !v.isVideo)
      .map(([id, v]) => `${id}:${v ? v.gif : 'none'}`)
      .join(', ') || `${CATALOG_VIDEO_IDS.length}대 video`,
  )
  const expectedCardSrc = (id) => `/videos/${CARD_VIDEO_FILES[id] || `${id}.mp4`}`
  check(
    '카드: 차종별 서로 다른 .mp4 클립 연결',
    CATALOG_VIDEO_IDS.every((id) => cardVideos[id]?.isVideo && cardVideos[id].src.endsWith(expectedCardSrc(id))) && new Set(CATALOG_VIDEO_IDS.map((id) => cardVideos[id]?.src)).size === CATALOG_VIDEO_IDS.length,
    CATALOG_VIDEO_IDS.map((id) => cardVideos[id]?.src?.split('/').pop()).join(','),
  )
  check(
    '카드: <video> muted·loop·playsInline + poster',
    CATALOG_VIDEO_IDS.every((id) => {
      const v = cardVideos[id]
      return v && v.isVideo && v.muted && v.loop && v.playsInline && v.poster.includes('/images/')
    }),
    `${CATALOG_VIDEO_IDS.length}대`,
  )
  check(
    '카드: <video> 메타데이터 로드(readyState ≥ 1)',
    CATALOG_VIDEO_IDS.every((id) => cardVideos[id]?.isVideo && cardVideos[id].readyState >= 1),
    CATALOG_VIDEO_IDS.map((id) => `${id}:${cardVideos[id]?.readyState}`).join(' '),
  )
  // 2) 히어로 슬라이더 — 대표 전기차 3종
  const heroIds = await page.locator('[data-testid^="hero-slide-"]').evaluateAll((els) => els.map((e) => e.dataset.testid.replace('hero-slide-', '')))
  const UA_VIDEO_IDS = ['tesla-model-y-juniper', 'tesla-model-y-rwd', 'tesla-model-y-lr']
  const counter = async () => (await page.textContent('[data-testid="hero-counter"]')).trim()
  const shown = (id) => page.getAttribute(`[data-testid="hero-slide-${id}"]`, 'aria-hidden').then((v) => v === 'false')
  await page.hover('[data-testid="hero-slider"]')
  check('히어로: 첫 화면 = 프로모션 차', (await counter()) === `1 / ${heroIds.length}` && (await shown(heroIds[0])) && (!CARS.some((c) => c.promo) || carOf(heroIds[0]).promo), heroIds.join(','))
  check('히어로: 프로모션 문구', !carOf(heroIds[0]).promo || (await page.textContent('[data-testid="hero-promo"]')).trim() === (carOf(heroIds[0]).promoText || '추천'))
  check('히어로: 영상이 있는 차 모두 포함', UA_VIDEO_IDS.every((id) => heroIds.includes(id)))
  const heroVideos = await page.evaluate((ids) => {
    const info = {}
    for (const id of ids) {
      const v = document.querySelector(`[data-testid="hero-video-${id}"]`)
      info[id] = v
        ? {
            src: v.currentSrc || v.src,
            poster: v.poster,
            muted: v.muted,
            loop: v.loop,
            playsInline: v.playsInline,
            readyState: v.readyState,
            isVideo: v.tagName === 'VIDEO',
          }
        : null
    }
    return info
  }, UA_VIDEO_IDS)
  await page.click('[data-testid="hero-next"]')
  check('히어로: 다음 → 2번', (await counter()) === `2 / ${heroIds.length}` && (await shown(heroIds[1])))
  await page.waitForTimeout(900)
  await page.screenshot({ path: path.join(SHOTS, 'hero-slide2-desktop.png') })
  await page.click('[data-testid="hero-prev"]')
  await page.click('[data-testid="hero-prev"]')
  check('히어로: 이전으로 돌면 마지막', (await counter()) === `${heroIds.length} / ${heroIds.length}`)
  for (const width of [768, 1024, 1280, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    const fit = await page.evaluate(() => {
      const hero = document.querySelector('[data-testid="hero-slider"]')
      const box = document.querySelector('[data-testid="hero-auto"]').parentElement.getBoundingClientRect()
      const tabs = [...document.querySelectorAll('[data-testid^="hero-tab-"]')].map((t) => t.getBoundingClientRect())
      return { scroll: hero.scrollLeft, over: hero.scrollWidth - hero.clientWidth, right: box.right <= window.innerWidth, clear: tabs.every((t) => t.left >= 0 && t.right <= box.left) }
    })
    check(`히어로: 차량 버튼이 넘치지 않음 (${width}px)`, fit.scroll === 0 && fit.over <= 0 && fit.right && fit.clear, JSON.stringify(fit))
  }
  await page.setViewportSize({ width: 1440, height: 900 })
  const autoLabel = await page.getAttribute('[data-testid="hero-auto"]', 'aria-label')
  await page.click('[data-testid="hero-auto"]')
  check('히어로: 자동 넘김 멈추기', autoLabel !== (await page.getAttribute('[data-testid="hero-auto"]', 'aria-label')))
  for (let i = 0; i < heroIds.length && !(await shown('tesla-model-y-lr')); i += 1) await page.click('[data-testid="hero-next"]')
  await page.click('[data-testid="hero-detail-tesla-model-y-lr"]')
  await page.waitForURL('**/cars/tesla-model-y-lr')
  check('히어로: 차량 보기 → 상세 라우팅', page.url().endsWith('/cars/tesla-model-y-lr'), page.url())
  await page.waitForSelector('[data-testid="car-detail"]')
  check('상세(Model Y 롱레인지): 제목/가격 표시', (await page.textContent('h1')).includes('Model Y 롱레인지') && (await page.textContent('[data-testid="detail-price"]')).includes('109만 원'))

  // 히어로 주행 영상 <video> 점검 (autoPlay muted loop playsInline + poster + 슬라이드별 서로 다른 클립)
  check('히어로: Model Y 주행 영상 <video> 적용', !!heroVideos['tesla-model-y-juniper'] && heroVideos['tesla-model-y-juniper'].isVideo && heroVideos['tesla-model-y-juniper'].src.includes('/videos/hero-model-y.mp4') && heroVideos['tesla-model-y-juniper'].poster.includes('hero-model-y-poster.webp'), JSON.stringify(heroVideos['tesla-model-y-juniper']))
  check('히어로: Model Y RWD·Model Y 롱레인지 주행 영상 <video> 적용', !!heroVideos['tesla-model-y-rwd'] && !!heroVideos['tesla-model-y-lr'] && heroVideos['tesla-model-y-rwd'].src.includes('/videos/tesla-model-y-rwd.mp4') && heroVideos['tesla-model-y-lr'].src.includes('/videos/tesla-model-y-lr-2023.mp4') && heroVideos['tesla-model-y-rwd'].poster.includes('tesla-model-y-rwd-poster.webp') && heroVideos['tesla-model-y-lr'].poster.includes('tesla-model-y-lr-2023-poster.webp'), JSON.stringify(heroVideos))
  check('히어로: <video> muted·loop·playsInline 속성', Object.values(heroVideos).every((v) => v && v.muted && v.loop && v.playsInline), JSON.stringify(Object.fromEntries(Object.entries(heroVideos).map(([k, v]) => [k, v && { m: v.muted, l: v.loop, p: v.playsInline }]))))
  check('히어로: 슬라이드별 영상 서로 다름', new Set(Object.values(heroVideos).map((v) => v && v.src)).size === Object.keys(heroVideos).length, Object.values(heroVideos).map((v) => v && v.src.split('/').pop()).join(','))
  check('브랜드: 이전 브랜드명(MY GARAGE) 잔재 없음(상세)', !(await page.evaluate(() => document.body.innerText.includes('MY GARAGE') || document.body.innerHTML.includes('마이개러지'))))
  const detailBody = await page.textContent('[data-testid="car-detail"]')
  check('상세: 차량 정보(국내 인증 468km·19인치)', ['차량 정보', '1회 충전 거리', '468km', '국내 인증, 19인치 휠 기준', '듀얼모터'].every((k) => detailBody.includes(k)))
  check('상세: 사진 출처·안내 문구 없음', !/CC BY|Wikimedia|실차 사진/.test(detailBody))
  check('상세: 비슷한 차 3대', (await page.locator('[data-testid="similar"] article').count()) === 3)
  // 옵션표: 차종 기본 옵션 + 추가 옵션이 어드민 자료와 같은지 모든 차에서 확인
  const optName = Object.fromEntries(OPTIONS.groups.flatMap((g) => g.items.map((i) => [i.key, i.name])))
  const optBad = []
  for (const c of CARS) {
    await page.goto(`${BASE}/#/cars/${c.id}`)
    await page.waitForSelector(`[data-testid="car-detail"][data-car-id="${c.id}"]`)
    const want = [...c.options.base, ...c.options.extra]
    const n = want.length ? Number(await page.textContent('[data-testid="options-count"]')) : 0
    const text = want.length ? await page.textContent('[data-testid="options"]') : ''
    if (n !== want.length || !want.every((k) => text.includes(optName[k]))) optBad.push(c.id)
    if (c.options.extra.length && !c.options.extra.every((k) => optName[k])) optBad.push(`${c.id} 추가`)
    if (c.sample) {
      if (!(await page.isVisible('[data-testid="sample-note"]'))) optBad.push(`${c.id} 예시 안내`)
      if ((await page.textContent('[data-testid="apply-cta"]')).trim() !== '입고 문의') optBad.push(`${c.id} 버튼`)
    }
  }
  check('옵션표: 모든 차의 기본·추가 옵션 표시, 예시 차는 신청 불가', optBad.length === 0, optBad.join(', '))
  const demo = CARS.find((c) => c.sample)
  if (demo) {
    await page.goto(`${BASE}/#/cars/${demo.id}`)
    await page.waitForSelector(`[data-testid="car-detail"][data-car-id="${demo.id}"]`)
    await page.click('[data-testid="apply-cta"]')
    await page.waitForSelector('[data-testid="modal-contact"]')
    check('예시 차: 입고 문의 창에 차 이름이 들어 있음', (await page.inputValue('[data-testid="contact-message"]')).includes(demo.model))
    await page.keyboard.press('Escape')
    await page.locator('[data-testid="options"]').scrollIntoViewIfNeeded().catch(() => {})
    await page.screenshot({ path: path.join(SHOTS, 'detail-sample-desktop.png') })
  }
  await page.goto(`${BASE}/#/cars/tesla-model-y-lr`)
  await page.waitForSelector('[data-testid="car-detail"][data-car-id="tesla-model-y-lr"]')

  // 직접 URL 새로고침 (SPA fallback)
  await page.reload({ waitUntil: 'networkidle' })
  check('상세: 새로고침(직접 진입) 정상 동작', await page.isVisible('[data-testid="car-detail"]'))
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
  await page.waitForTimeout(700)
  await page.screenshot({ path: path.join(SHOTS, 'detail-tesla-model-y-lr-top-desktop.png') })

  // 갤러리 (Model Y 롱레인지 10장)
  check('갤러리: 1 / 10 초기', (await page.textContent('[data-testid="gallery-counter"]')).trim() === '1 / 10')
  await page.click('[data-testid="gallery-next"]')
  await page.waitForTimeout(100)
  check('갤러리: 다음 사진 → 2 / 10', (await page.textContent('[data-testid="gallery-counter"]')).trim() === '2 / 10')
  await page.click('[data-testid="gallery-prev"]')
  await page.waitForTimeout(100)
  check('갤러리: 이전 사진 → 1 / 10', (await page.textContent('[data-testid="gallery-counter"]')).trim() === '1 / 10')
  await page.click('[data-testid="gallery-prev"]')
  await page.waitForTimeout(100)
  check('갤러리: 이전 사진 순환 → 10 / 10', (await page.textContent('[data-testid="gallery-counter"]')).trim() === '10 / 10')
  await page.click('[data-testid="gallery-thumb-0"]')
  await page.waitForTimeout(100)
  check('갤러리: 썸네일 클릭 → 1 / 10', (await page.textContent('[data-testid="gallery-counter"]')).trim() === '1 / 10')
  for (const [id, words] of [['tesla-model-y-juniper', 'model-y-juniper-white'], ['tesla-model-y-rwd', 'model-y-rwd-silver'], ['tesla-model-y-lr', 'model-y-lr-black']]) {
    await page.goto(`${BASE}/#/cars/${id}`)
    await page.waitForFunction((n) => document.querySelector('[data-testid="car-detail"]') && location.hash.endsWith(n), id)
    await page.waitForTimeout(300)
    const thumbs = await page.locator('[data-testid^="gallery-thumb-"]').count()
    const bad = []
    for (let i = 0; i < thumbs; i += 1) {
      await page.click(`[data-testid="gallery-thumb-${i}"]`)
      const ok = await page
        .waitForFunction((n) => { const im = document.querySelector(`[data-testid="gallery-image-${n}"]`); return im && im.complete && im.naturalWidth >= 1600 && im.getAttribute('aria-hidden') === 'false' }, i, { timeout: 4000 })
        .then(() => true, () => false)
      if (!ok) bad.push(i)
    }
    check(`갤러리(${id}): 사진 10장 모두 표시`, thumbs === 10 && bad.length === 0, `thumbs=${thumbs} bad=${bad}`)
    await page.click('[data-testid="gallery-thumb-0"]')
    const srcs = await page.locator('[data-testid^="gallery-image-"]').evaluateAll((els) => els.map((e) => e.getAttribute('src')))
    check(`갤러리(${id}): 10장 모두 같은 차 사진`, srcs.length === 10 && srcs.every((x) => x.includes(words)), srcs.join(','))
  }

  const condText = await page.textContent('[data-testid="condition-table"]')
  check('상세: 구독 조건 6개', (await page.locator('[data-testid="condition-table"] > div').count()) === 6 && ['연 2만km', '1km당 250원', '3개월부터 36개월', '월 구독료 1개월분', '종합보험', '서울, 경기, 인천 무료'].every((k) => condText.includes(k)))

  // 연간 약정 주행거리별 요금
  const txt = async (id) => (await page.textContent(`[data-testid="${id}"]`)).trim()
  check('주행거리 요금: 약정 4개(연 2만km 미만 없음)', (await page.locator('[data-testid^="mileage-plan-"]').count()) === 4 && !(await page.isVisible('[data-testid="mileage-plan-10000"]')) && !(await page.isVisible('[data-testid="mileage-plan-15000"]')))
  const plan = () => page.locator('[data-testid^="mileage-plan-"]:has(input:checked)').getAttribute('data-testid')
  check('주행거리 요금: 기본 = 연 2만km·109만 원', (await plan()) === 'mileage-plan-20000' && (await txt('detail-price')) === '월 109만 원')
  for (const [n, price] of [[25000, 114], [40000, 129], [30000, 119]]) {
    await page.click(`[data-testid="mileage-plan-${n}"]`)
    const want = `월 ${price}만 원`
    const both = [await txt('detail-price'), await txt('bottom-bar-price')]
    check(`주행거리 요금: ${n}km → ${want} (위·아래 표시 일치)`, both.every((v) => v === want), both.join(' / '))
  }
  check('주행거리 요금: 보증금도 함께 바뀜', (await page.textContent('[data-testid="car-detail"]')).includes('보증금 119만 원'))
  await page.locator('[data-testid="mileage-plan-30000"] input').focus()
  await page.keyboard.press('ArrowLeft')
  check('주행거리 요금: 키보드로 변경(연 2.5만km)', (await plan()) === 'mileage-plan-25000')
  check('주행거리 요금: 초과 안내', (await txt('mileage-note')).includes('250원'), await txt('mileage-note'))
  check('상세: 무제한·추가 요금 0원 문구 없음', !/무제한|추가 요금 0원|초과 요금 0원|초과 요금이 없/.test(await page.evaluate(() => document.body.textContent)))
  await page.locator('[data-testid="mileage-plans"]').screenshot({ path: path.join(SHOTS, 'mileage-plans-desktop.png') })
  await page.click('[data-testid="mileage-plan-20000"]')

  const faqOpen = () => page.evaluate(() => document.querySelector('[data-testid="detail-faq-item-0"]').open)
  await page.click('[data-testid="detail-faq-item-0"] summary')
  check('FAQ: 눌러서 펼치기', await faqOpen())
  check('상세: PC에서는 하단 바 대신 옆 요금 칸', !(await page.isVisible('[data-testid="bottom-bar"]')) && (await page.isVisible('[data-testid="apply-cta"]')))
  check('상세: 받을 수 있는 날 표시', /^\d+월 \d+일\([월화수목금]\)$/.test(await txt('detail-delivery')))
  await page.screenshot({ path: path.join(SHOTS, 'detail-tesla-model-y-lr-desktop.png') })

  // 3) 상세 → 신청 모달 (검증 → 성공)
  await page.click('[data-testid="apply-cta"]')
  await page.waitForSelector('[data-testid="modal-apply"]')
  check('신청 모달: 열림', await page.isVisible('[data-testid="apply-form"]'))
  check('신청 모달: 차량 요약', (await page.textContent('[data-testid="apply-summary"]')).includes('Model Y 롱레인지'))

  // 빈 제출 → 유효성 오류
  await page.fill('[data-testid="apply-name"]', '')
  await page.fill('[data-testid="apply-phone"]', '')
  await page.click('[data-testid="apply-submit"]')
  await page.waitForTimeout(100)
  const alertCount = await page.locator('[role="alert"]').count()
  check('신청 모달: 빈 제출 시 유효성 오류 표시', alertCount >= 2, `alerts=${alertCount}`)
  check('신청 모달: 성공 화면 아님', !(await page.isVisible('[data-testid="apply-success"]')))

  // 잘못된 입력
  await page.fill('[data-testid="apply-name"]', '오')
  await page.fill('[data-testid="apply-phone"]', '0101234')
  await page.click('[data-testid="apply-submit"]')
  await page.waitForTimeout(100)
  const alertsText = (await page.locator('[role="alert"]').allTextContents()).join(' | ')
  check('신청 모달: 짧은 이름/잘못된 번호 오류', alertsText.includes('이름을 2자 이상') && alertsText.includes('휴대폰 번호를 정확히'), alertsText)

  // 정상 입력
  await page.fill('[data-testid="apply-name"]', '홍길동')
  await page.fill('[data-testid="apply-phone"]', '01000000000')
  const formattedPhone = await page.inputValue('[data-testid="apply-phone"]')
  check('신청 모달: 전화번호 자동 하이픈', formattedPhone === '010-0000-0000', formattedPhone)
  await page.click('[data-testid="apply-term-24"]')
  check('신청 모달: 이용 기간 24개월 선택', (await page.getAttribute('[data-testid="apply-term-24"]', 'aria-checked')) === 'true')
  await page.selectOption('[data-testid="apply-mileage"]', '30000')
  check('신청 모달: 연 3만km 선택 → 119만 원', (await page.textContent('[data-testid="apply-summary"]')).includes('119만 원'))
  const dateMin = await page.getAttribute('[data-testid="apply-delivery-date"]', 'min')
  const dateVal = await page.inputValue('[data-testid="apply-delivery-date"]')
  check('신청 모달: 배송일 최소값 = 기본값', dateMin === dateVal && /^\d{4}-\d{2}-\d{2}$/.test(dateVal), `${dateVal} (min ${dateMin})`)
  await page.selectOption('[data-testid="apply-region"]', '경기')
  await page.fill('[data-testid="apply-memo"]', '오후 6시 이후 배송 희망')
  await page.locator('[data-testid="apply-form"]').evaluate((el) => { el.scrollTop = 0 })
  await page.waitForTimeout(500)
  await page.screenshot({ path: path.join(SHOTS, 'apply-modal-desktop.png') })

  // 약관·개인정보 동의 체크 없이 제출 → 오류
  await page.click('[data-testid="apply-submit"]')
  await page.waitForTimeout(120)
  const agreeErrText = (await page.locator('[role="alert"]').allTextContents()).join(' | ')
  check('신청 모달: 약관·개인정보 동의 미체크 시 오류', agreeErrText.includes('동의해 주세요') && !(await page.isVisible('[data-testid="apply-success"]')), agreeErrText)
  check('신청 모달: 동의 영역·전문 링크 3종(#/terms·#/privacy·#/policy)', (await page.isVisible('[data-testid="apply-consent"]')) && (await page.getAttribute('[data-testid="apply-link-terms"]', 'href')) === '#/terms' && (await page.getAttribute('[data-testid="apply-link-privacy"]', 'href')) === '#/privacy' && (await page.getAttribute('[data-testid="apply-link-policy"]', 'href')) === '#/policy')
  await page.locator('[data-testid="apply-consent"]').scrollIntoViewIfNeeded()
  await page.waitForTimeout(200)
  await page.screenshot({ path: path.join(SHOTS, 'apply-consent-desktop.png') })
  await page.check('[data-testid="apply-agree"]')
  check('신청 모달: 동의 체크 시 오류 메시지 해제', (await page.locator('#apply-agree-err').count()) === 0)
  await page.click('[data-testid="apply-submit"]')
  await page.waitForSelector('[data-testid="apply-success"]')
  check('신청 모달: 제출 → 완료 화면', await page.isVisible('[data-testid="apply-success"]'))
  check('신청 모달: 완료 화면에 EV:ON 브랜드', (await page.textContent('[data-testid="apply-success"]')).includes('EV:ON 구독 신청이 접수되었습니다'))
  const ticket = (await page.textContent('[data-testid="apply-ticket"]')).trim()
  check('신청 모달: 접수번호 발급', /^EV-\d{8}-\d{4}$/.test(ticket), ticket)
  const successText = await page.textContent('[data-testid="apply-success-summary"]')
  check('신청 모달: 완료 요약에 차량/기간/지역', successText.includes('Model Y 롱레인지') && successText.includes('24개월') && successText.includes('경기') && successText.includes('연 3만km') && successText.includes('119만 원'))
  await page.screenshot({ path: path.join(SHOTS, 'apply-success-desktop.png') })

  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('evon.applications.v1') || '[]'))
  check('localStorage: 신청 내역 1건 저장', stored.length === 1 && stored[0].id === ticket && stored[0].status === '접수 완료')
  check('localStorage: 신청 필드 저장', stored[0].name === '홍길동' && stored[0].term === 24 && stored[0].annualKm === 30000 && stored[0].monthly === 119 && stored[0].region === '경기' && stored[0].phone === '010-0000-0000' && stored[0].memo === '오후 6시 이후 배송 희망')

  // 내 신청 확인
  await page.click('[data-testid="apply-go-applications"]')
  await page.waitForURL('**/applications')
  await page.waitForSelector('[data-testid="applications-list"]')
  check('내 신청: 1건 표시', (await page.locator('[data-testid="applications-list"] > li').count()) === 1)
  check('내 신청: 약정 주행거리·요금 표시', /연 3만km/.test(await page.textContent('[data-testid="applications-list"]')) && /119만 원/.test(await page.textContent('[data-testid="applications-list"]')))
  check('내 신청: 접수번호 일치', (await page.textContent('[data-testid="application-ticket"]')).trim() === ticket)
  check('내 신청: 상태 "접수 완료"', (await page.getAttribute('[data-testid="applications-list"] > li', 'data-status')) === '접수 완료')
  check('헤더: 내 신청 배지 1', (await page.textContent('[data-testid="applications-count"]')).trim() === '1')
  await page.screenshot({ path: path.join(SHOTS, 'applications-desktop.png') })

  // 새로고침 후 유지
  await page.reload({ waitUntil: 'networkidle' })
  check('내 신청: 새로고침 후 유지', (await page.locator('[data-testid="applications-list"] > li').count()) === 1)

  // 신청 취소
  await page.click(`[data-testid="cancel-${ticket}"]`)
  await page.waitForSelector(`[data-testid="confirm-box-${ticket}"]`)
  await page.click(`[data-testid="keep-${ticket}"]`)
  check('내 신청: 취소 확인 "아니요" → 유지', (await page.getAttribute('[data-testid="applications-list"] > li', 'data-status')) === '접수 완료')
  await page.click(`[data-testid="cancel-${ticket}"]`)
  await page.click(`[data-testid="confirm-cancel-${ticket}"]`)
  await page.waitForTimeout(150)
  check('내 신청: 취소 → 상태 "취소됨"', (await page.getAttribute('[data-testid="applications-list"] > li', 'data-status')) === '취소됨')
  check('헤더: 접수 완료 배지 사라짐', !(await page.isVisible('[data-testid="applications-count"]')))
  const storedAfterCancel = await page.evaluate(() => JSON.parse(localStorage.getItem('evon.applications.v1') || '[]'))
  check('localStorage: 취소 상태 저장', storedAfterCancel[0].status === '취소됨')
  await page.reload({ waitUntil: 'networkidle' })
  check('내 신청: 취소 상태 새로고침 유지', (await page.getAttribute('[data-testid="applications-list"] > li', 'data-status')) === '취소됨')
  await page.click(`[data-testid="remove-${ticket}"]`)
  await page.waitForTimeout(100)
  check('내 신청: 내역 삭제 → 빈 상태', await page.isVisible('[data-testid="applications-empty"]'))

  // 4) 문의 모달
  await page.click('[data-testid="nav-contact"]')
  await page.waitForSelector('[data-testid="modal-contact"]')
  await page.click('[data-testid="contact-submit"]')
  await page.waitForTimeout(100)
  check('문의: 빈 제출 오류', !(await page.isVisible('[data-testid="contact-success"]')))
  await page.fill('[data-testid="contact-name"]', '홍길동')
  await page.fill('[data-testid="contact-phone"]', '01000000000')
  await page.fill('[data-testid="contact-message"]', 'Model Y 주니퍼 12개월 구독료와 배송 가능일이 궁금합니다.')
  await page.click('[data-testid="contact-submit"]')
  await page.waitForTimeout(120)
  check('문의: 개인정보 동의 미체크 시 오류', (await page.locator('[role="alert"]').allTextContents()).join(' ').includes('동의해 주세요') && !(await page.isVisible('[data-testid="contact-success"]')))
  check('문의: 개인정보처리방침 링크(#/privacy)', (await page.getAttribute('[data-testid="contact-link-privacy"]', 'href')) === '#/privacy')
  await page.check('[data-testid="contact-agree"]')
  await page.click('[data-testid="contact-submit"]')
  await page.waitForSelector('[data-testid="contact-success"]')
  check('문의: 접수 완료 화면', await page.isVisible('[data-testid="contact-success"]'))
  await page.click('[data-testid="contact-close"]')
  await page.waitForTimeout(100)
  await page.goto(`${BASE}/#/applications`, { waitUntil: 'networkidle' })
  check('문의 내역: 내 신청 페이지에 표시', await page.isVisible('[data-testid="inquiries-list"]'))

  // 5) 메인 — 검색/조건/정렬. 기대값은 자료에서 직접 셉니다.
  await page.goto(`${BASE}/`, { waitUntil: 'networkidle' })
  await page.waitForSelector('[data-testid="car-grid"]')
  const wantIds = (test) => CARS.filter(test).map((c) => c.id).sort().join()
  const now = async (test) => (await page.isVisible('[data-testid="car-grid"]') ? (await cardIds(page)).sort().join() : '') === wantIds(test) && (await resultN(page)) === CARS.filter(test).length
  // 조건이 바뀐 화면이 그려질 때까지 최대 2초 기다립니다.
  const until = async (f) => { for (let i = 0; i < 20; i += 1) { if (await f()) return true; await page.waitForTimeout(100) } return false }
  const same = (test) => until(() => now(test))
  const pick = (id) => page.click(`[data-testid="${id}"]`)
  const reset = () => pick('reset-filters')
  const RANGES = { under100: [0, 100], '100to120': [100, 120], '120to150': [120, 150], over150: [150, 1e9] }
  for (const b of new Set(CARS.map((c) => c.brand))) {
    await pick(`side-brand-${b}`)
    check(`브랜드: ${b}`, await same((c) => c.brand === b))
    await pick(`side-brand-${b}`)
  }
  for (const k of new Set(CARS.map((c) => c.category))) {
    await pick(`side-type-${k}`)
    check(`차종: ${k}`, await same((c) => c.category === k))
    await pick(`side-type-${k}`)
  }
  for (const [k, [lo, hi]] of Object.entries(RANGES)) {
    const test = (c) => c.monthly >= lo && c.monthly < hi
    if (!CARS.some(test)) { check(`월 구독료 ${k}: 없는 구간은 못 누름`, await page.isDisabled(`[data-testid="side-price-${k}"]`)); continue }
    await pick(`side-price-${k}`)
    check(`월 구독료: ${k}`, await same(test))
    await pick(`side-price-${k}`)
  }
  await pick('side-brand-Tesla'); await pick('side-price-under100')
  check('브랜드: 수입이 위, 국산이 아래, 인기 순서', JSON.stringify(await page.locator('[data-testid="filters-side"] [data-testid^="side-group-"]').evaluateAll((els) => els.map((e) => [e.dataset.testid.slice(11), ...[...e.querySelectorAll('button')].map((x) => x.dataset.testid.slice(11))]))) === JSON.stringify([['수입', 'Tesla', 'BMW', 'Mercedes-Benz', 'Polestar'], ['국산', 'Kia', 'Hyundai']]))
  check('브랜드: 로고와 이름 함께', (await page.locator('[data-testid^="side-brand-"] svg path').count()) === new Set(CARS.map((c) => c.brand)).size)
  check('조건 두 개 함께', await same((c) => c.brand === 'Tesla' && c.monthly < 100))
  check('조건이 주소에 남음', page.url().includes('brand=Tesla') && page.url().includes('price=under100'))
  await page.reload({ waitUntil: 'networkidle' })
  check('새로고침해도 조건 유지', await same((c) => c.brand === 'Tesla' && c.monthly < 100))
  await page.click('[data-testid="car-grid"] a'); await page.waitForSelector('[data-testid="car-detail"]')
  await page.goBack(); await page.waitForSelector('[data-testid="car-grid"]')
  check('상세에서 뒤로 가도 조건 유지', await same((c) => c.brand === 'Tesla' && c.monthly < 100))
  await reset()
  check('모두 지우기', await same(() => true))
  await pick('ready-only')
  check('바로 출고만 보기', await same((c) => c.ready))
  await reset()
  await page.fill('[data-testid="search"]', '테슬라 롱레인지')
  check('검색: 테슬라 롱레인지', await until(async () => (await cardIds(page)).join() === 'tesla-model-y-lr'))
  await page.fill('[data-testid="search"]', 'modely')
  check('검색: 띄어쓰기 없이 영어로', await same((c) => c.model.includes('Model Y')))
  await page.fill('[data-testid="search"]', '없는차이름')
  check('검색: 결과 없음 안내', await until(() => page.isVisible('[data-testid="catalog-empty"]')))
  await pick('empty-reset')
  check('검색: 전체 차량 보기로 복귀', (await same(() => true)) && (await page.inputValue('[data-testid="search"]')) === '')
  for (const [k, f] of [['price-asc', (a, b) => a.monthly - b.monthly], ['price-desc', (a, b) => b.monthly - a.monthly], ['km-asc', (a, b) => a.km - b.km], ['range-desc', (a, b) => b.range - a.range]]) {
    await page.selectOption('[data-testid="sort-select"]', k)
    check(`정렬: ${k}`, await until(async () => { const list = (await cardIds(page)).map(carOf); return list.length === CARS.length && list.every((c, i) => !i || f(list[i - 1], c) <= 0) }))
  }
  await page.selectOption('[data-testid="sort-select"]', 'recommend')
  check('정렬: 추천순이면 프로모션 차가 맨 앞', await until(async () => (await cardIds(page))[0] === first))
  await page.click('[data-testid="footer-credits"]')
  await page.waitForSelector('[data-testid="credits-page"]')
  const creditText = await page.textContent('[data-testid="credits-page"]')
  check('출처: 푸터에서 가는 페이지에 모든 차의 출처', CARS.filter((c) => c.imageCredit).every((c) => creditText.includes(c.model)) && creditText.includes('CC BY-SA 4.0'))

  // 이전 브랜드 저장 데이터 이전
  await page.evaluate(() => {
    localStorage.clear()
    localStorage.setItem('mygarage.wishlist.v1', JSON.stringify(['tesla-model-y-lr-2023', 'benz-eqb300', 'tesla-model-3-' + 'highland']))
    localStorage.setItem('mygarage.applications.v1', JSON.stringify([{ id: 'MG-20261220-1234', carId: 'tesla-model-y-lr-2023', status: '접수 완료' }]))
  })
  await page.reload({ waitUntil: 'networkidle' })
  const moved = await page.evaluate(() => ({
    wish: JSON.parse(localStorage.getItem('evon.wishlist.v1') || '[]'),
    apps: JSON.parse(localStorage.getItem('evon.applications.v1') || '[]'),
    old: Object.keys(localStorage).filter((k) => k.startsWith('mygarage.')),
  }))
  check(
    '저장: 이전 키(mygarage.*)의 찜·신청을 새 키(evon.*)로 이전하고 빠진 차량(EQB)은 찜에서 정리',
    moved.wish.join() === 'tesla-model-y-lr' && moved.apps[0]?.id === 'MG-20261220-1234' && moved.apps[0]?.carId === 'tesla-model-y-lr' && moved.old.length === 0,
    JSON.stringify(moved),
  )
  await page.evaluate(() => localStorage.clear())

  // 6) 찜 토글 & 찜 목록 페이지
  await page.goto(`${BASE}/`, { waitUntil: 'networkidle' })
  check('찜: 초기 빈 상태 아님(배지 없음)', !(await page.isVisible('[data-testid="wishlist-count"]')))
  await page.click('[data-testid="wish-tesla-model-y-juniper"]')
  check('찜: 카드 하트 토글 → aria-pressed', (await page.getAttribute('[data-testid="wish-tesla-model-y-juniper"]', 'aria-pressed')) === 'true')
  check('찜: 헤더 배지 1', (await page.textContent('[data-testid="wishlist-count"]')).trim() === '1')
  await page.click('[data-testid="wish-tesla-model-y-lr"]')
  check('찜: 헤더 배지 2', (await page.textContent('[data-testid="wishlist-count"]')).trim() === '2')
  const wishStored = await page.evaluate(() => JSON.parse(localStorage.getItem('evon.wishlist.v1') || '[]'))
  check('찜: localStorage 저장(2개)', wishStored.length === 2 && wishStored.includes('tesla-model-y-juniper') && wishStored.includes('tesla-model-y-lr'))
  await page.reload({ waitUntil: 'networkidle' })
  check('찜: 새로고침 후 유지(하트 활성)', (await page.getAttribute('[data-testid="wish-tesla-model-y-juniper"]', 'aria-pressed')) === 'true')

  await page.click('[data-testid="nav-wishlist"]')
  await page.waitForURL('**/wishlist')
  await page.waitForSelector('[data-testid="wishlist-grid"]')
  check('찜 페이지: 2대 표시', (await page.locator('[data-testid="wishlist-grid"] article').count()) === 2)
  check('찜 페이지: 총 2대 라벨', (await page.textContent('[data-testid="wishlist-total"]')).trim() === '2')
  await page.click('[data-testid="wish-tesla-model-y-lr"]')
  await page.waitForTimeout(100)
  check('찜 페이지: 하트 해제 → 1대', (await page.locator('[data-testid="wishlist-grid"] article').count()) === 1)
  await page.click('[data-testid="wish-tesla-model-y-juniper"]')
  await page.waitForTimeout(100)
  check('찜 페이지: 모두 해제 → 빈 상태', await page.isVisible('[data-testid="wishlist-empty"]'))

  // 상세 페이지 찜 버튼
  await page.goto(`${BASE}/#/cars/tesla-model-y-lr`, { waitUntil: 'networkidle' })
  await page.click('[data-testid="detail-wish"]')
  check('상세: 찜하기 버튼 토글', (await page.getAttribute('[data-testid="detail-wish"]', 'aria-pressed')) === 'true' && (await page.textContent('[data-testid="detail-wish"]')).includes('찜함'))
  check('상세: 헤더 찜 배지 1', (await page.textContent('[data-testid="wishlist-count"]')).trim() === '1')

  // 상세 → 제안(apply-cta) 모달이 아닌 다른 카에서 신청 → 차량별 저장 확인
  await page.click('[data-testid="apply-cta"]')
  await page.waitForSelector('[data-testid="apply-form"]')
  check('상세: 상단 "이 차로 신청하기" → 모달', (await page.textContent('[data-testid="apply-summary"]')).includes('Model Y 롱레인지'))
  await page.keyboard.press('Escape')
  await page.waitForTimeout(150)
  check('모달: ESC 닫힘', !(await page.isVisible('[data-testid="modal-apply"]')))

  // 404
  await page.goto(`${BASE}/#/cars/does-not-exist`, { waitUntil: 'networkidle' })
  check('404: 없는 차량 → NotFound', await page.isVisible('[data-testid="not-found"]'))

  // ============================================== 약관·개인정보·구독 운영정책 페이지
  await page.goto(`${BASE}/`, { waitUntil: 'networkidle' })
  await page.waitForSelector('footer')
  check(
    '푸터: 약관·정책 링크 3종(#/terms·#/privacy·#/policy)',
    (await page.getAttribute('[data-testid="footer-terms"]', 'href')) === '#/terms' &&
      (await page.getAttribute('[data-testid="footer-privacy"]', 'href')) === '#/privacy' &&
      (await page.getAttribute('[data-testid="footer-policy"]', 'href')) === '#/policy',
  )
  check('푸터: 운영 주체 표기(가짜 사업자번호 없음)', (await page.textContent('[data-testid="footer-operator"]')).includes('운영 준비 중') && !/\d{3}-\d{2}-\d{5}/.test(await page.textContent('footer')))

  // 이용약관 — 푸터 링크 클릭으로 진입
  await page.click('[data-testid="footer-terms"]')
  await page.waitForURL('**/#/terms')
  await page.waitForSelector('[data-testid="legal-page"][data-doc="terms"]')
  check('약관: 푸터 클릭 → #/terms 렌더', page.url().endsWith('/#/terms') && (await page.textContent('[data-testid="legal-title"]')).trim() === '이용약관')
  check('약관: 브라우저 타이틀', (await page.title()).includes('이용약관') && (await page.title()).includes('EV:ON'), await page.title())
  check('약관: 시행일·버전 표기', (await page.textContent('[data-testid="legal-effective-date"]')).trim() === '2026년 12월 30일' && (await page.textContent('[data-testid="legal-page"]')).includes('v1.1'))
  check('약관: 프로토타입 안내', (await page.textContent('[data-testid="legal-prototype-notice"]')).includes('프로토타입'))
  const termsText = await page.textContent('[data-testid="legal-article"]')
  check(
    '약관: 필수 항목 포함(목적·자격·계약 성립·요금·보증금·금지행위·해지·면책·분쟁)',
    ['목적', '이용 자격', '계약의 성립', '요금', '보증금', '금지행위', '전대', '유상운송', '개조', '해지', '면책', '분쟁'].every((k) => termsText.includes(k)),
  )
  check('약관: 운전면허·연령 기준(만 26세) 기재', termsText.includes('운전면허') && termsText.includes('만 26세') && !termsText.includes('만 30세'))
  check('약관: 조항 섹션 17개', (await page.locator('[data-testid="legal-article"] section').count()) === 17, `${await page.locator('[data-testid="legal-article"] section').count()}개`)
  check('약관: 데스크톱 목차 17개', (await page.locator('[data-testid^="toc-desktop-"]').count()) === 17)
  check('약관: 가짜 사업자번호 없음 · 운영 준비 중 표기', !/\d{3}-\d{2}-\d{5}/.test(termsText) && termsText.includes('운영 준비 중'))
  await page.screenshot({ path: path.join(SHOTS, 'legal-terms-desktop.png') })

  // 목차 클릭 → 해당 조항으로 스크롤 + 해시 라우팅
  await page.click('[data-testid="toc-desktop-termination"]')
  await page.waitForTimeout(350)
  const termSecPos = await page.evaluate(() => {
    const r = document.getElementById('termination').getBoundingClientRect()
    return { top: r.top, vh: window.innerHeight, hash: location.hash }
  })
  check('약관: 목차 클릭 → #/terms#termination 스크롤', page.url().endsWith('#/terms#termination') && termSecPos.top >= 0 && termSecPos.top < termSecPos.vh, JSON.stringify(termSecPos))
  check('약관: 스크롤 위치에 따라 목차 활성 항목 갱신', (await page.getAttribute('[data-testid="toc-desktop-termination"]', 'aria-current')) === 'location')

  // 상단 뒤로 가기 → 직전 화면(홈)
  await page.click('[data-testid="legal-back-top"]')
  await page.waitForSelector('[data-testid="hero-slider"]')
  await page.waitForLoadState('networkidle').catch(() => {})
  await page.waitForTimeout(200)
  check('약관: 뒤로 가기 → 홈 복귀', await page.evaluate(() => (location.hash === '' || location.hash === '#/') && !!document.querySelector('[data-testid="hero-slider"]')), page.url())

  // 다른 문서 이동 (탭·하단 링크)
  await page.waitForTimeout(200)
  await page.goto(`${BASE}/#/privacy`, { waitUntil: 'networkidle' })
  await page.waitForSelector('[data-testid="legal-page"][data-doc="privacy"]')
  check('개인정보: #/privacy 렌더', (await page.textContent('[data-testid="legal-title"]')).trim() === '개인정보처리방침')
  await page.reload({ waitUntil: 'networkidle' })
  check('개인정보: 새로고침(직접 진입) 정상', await page.isVisible('[data-testid="legal-page"][data-doc="privacy"]'))
  const privacyText = await page.textContent('[data-testid="legal-article"]')
  check(
    '개인정보: 필수 항목 포함(수집 항목·목적·보유 기간·제3자 제공·위탁·권리·문의처)',
    ['이름', '휴대폰 번호', '수집·이용 목적', '보유 및 이용 기간', '제3자 제공', '처리의 위탁', '정보주체의 권리', '파기', '안전성 확보', '개인정보 보호책임자', '문의처'].every((k) => privacyText.includes(k)),
  )
  check('개인정보: 상담·신청 입력 항목 기준(이용 기간·배송일·지역·문의 내용)', ['희망 이용 기간', '희망 배송일', '배송 지역', '문의 내용'].every((k) => privacyText.includes(k)))
  check('개인정보: 프로토타입은 브라우저 로컬 저장·외부 미전송 안내', privacyText.includes('로컬 저장소') && (await page.textContent('[data-testid="legal-prototype-notice"]')).includes('외부로 전송되지 않습니다'))
  check('개인정보: 미개통 연락처는 준비 중으로 표기', privacyText.includes('전화 준비 중') && !privacyText.includes('1600-0000') && !/@[a-z]+\.kr/.test(privacyText))
  check('개인정보: 처리방침 문의처(보호책임자) 섹션', await page.isVisible('#officer'))
  await page.screenshot({ path: path.join(SHOTS, 'legal-privacy-desktop.png') })

  await page.click('[data-testid="legal-tab-policy"]')
  await page.waitForURL('**/#/policy')
  await page.waitForSelector('[data-testid="legal-page"][data-doc="policy"]')
  check('운영정책: 문서 탭 → #/policy 렌더', (await page.textContent('[data-testid="legal-title"]')).trim() === '구독 운영정책')
  const policyText = await page.textContent('[data-testid="legal-article"]')
  check(
    '운영정책: 필수 항목 포함(최소 3개월·보증금 1개월분·보험 직접 가입·약정 주행거리·정비·사고·과태료)',
    ['최소 이용기간', '3개월', '보증금', '1개월분', '직접 가입', '약정 주행거리', '초과 요금', '정비', '소모품', '사고', '과태료', '범칙금', '환급'].every((k) => policyText.includes(k)),
  )
  check('운영정책: 중도 해지 위약금 30%·환급 5영업일 기준', policyText.includes('중도 해지') && policyText.includes('구독료의 30%') && policyText.includes('영업일 기준 5일 이내'))
  check('운영정책: 무제한 문구 없음', !policyText.includes('무제한'))
  check('운영정책: 보험료 구독료 미포함(별도)', policyText.includes('월 구독료에 보험료는 포함되지 않습니다'))
  check('운영정책: 조항 섹션 12개', (await page.locator('[data-testid="legal-article"] section').count()) === 12, `${await page.locator('[data-testid="legal-article"] section').count()}개`)
  await page.screenshot({ path: path.join(SHOTS, 'legal-policy-desktop.png') })

  // 다른 문서 카드(하단) → 이용약관
  await page.click('[data-testid="legal-other-terms"]')
  await page.waitForURL('**/#/terms')
  await page.waitForSelector('[data-testid="legal-page"][data-doc="terms"]')
  check('약관: 하단 다른 문서 카드로 이동', (await page.textContent('[data-testid="legal-title"]')).trim() === '이용약관')

  // 하단 홈으로 돌아가기
  await page.click('[data-testid="legal-home-bottom"]')
  await page.waitForSelector('[data-testid="hero-slider"]')
  await page.waitForLoadState('networkidle').catch(() => {})
  await page.waitForTimeout(200)
  check('약관: 하단 홈으로 돌아가기 → 홈', page.url().endsWith('/#/'), page.url())

  // 직접 진입(해시 URL 새로 열기) + 뒤로 가기 fallback → 홈
  await page.waitForTimeout(200)
  await page.goto(`${BASE}/#/policy`, { waitUntil: 'networkidle' })
  await page.reload({ waitUntil: 'networkidle' })
  await page.waitForSelector('[data-testid="legal-page"][data-doc="policy"]')
  await page.click('[data-testid="legal-back-top"]')
  await page.waitForSelector('[data-testid="hero-slider"]')
  await page.waitForLoadState('networkidle').catch(() => {})
  await page.waitForTimeout(200)
  check('운영정책: 직접 진입 후 뒤로 가기 → 홈 fallback', await page.evaluate(() => (location.hash === '' || location.hash === '#/') && !!document.querySelector('[data-testid="hero-slider"]')), page.url())

  // ============================================== 미니앱 시뮬레이션 (.mp4 서빙 불가 → GIF 대체)
  {
    const simCtx = await browser.newContext({ viewport: { width: 1280, height: 800 }, locale: 'ko-KR', timezoneId: 'Asia/Seoul' })
    const sim = await simCtx.newPage()
    await sim.route('**/videos/*.mp4', (route) => route.fulfill({ status: 404, contentType: 'text/plain', body: 'not found' }))
    await sim.goto(`${BASE}/`, { waitUntil: 'networkidle' })
    await sim.waitForSelector('[data-testid="car-grid"] article')
    await sim.waitForTimeout(600)
    const simState = await sim.evaluate((ids) => ({
      gifs: ids.filter((id) => !!document.querySelector(`[data-testid="car-gif-${id}"]`)).length,
      videos: ids.filter((id) => !!document.querySelector(`[data-testid="car-video-${id}"]`)).length,
      firstGif: document.querySelector(`[data-testid="car-gif-${ids[0]}"]`)?.currentSrc || '',
      heroGif: document.querySelector('[data-testid="hero-slide-tesla-model-y-juniper"] img')?.currentSrc || '',
    }), CATALOG_VIDEO_IDS)
    check('미니앱 시뮬레이션: .mp4 없을 때 영상이 있는 모든 차 GIF로 대체', simState.gifs === CATALOG_VIDEO_IDS.length && simState.videos === 0, JSON.stringify(simState))
    check('미니앱 시뮬레이션: GIF src가 같은 차종 .gif 경로', simState.firstGif.endsWith('/videos/hero-model-y.gif') && simState.heroGif.endsWith('/videos/hero-model-y.gif'), `${simState.firstGif} | ${simState.heroGif}`)
    for (const el of await sim.locator('[data-testid="car-grid"] article').all()) { await el.scrollIntoViewIfNeeded(); await sim.waitForTimeout(80) }
    await sim.waitForLoadState('networkidle')
    const simGifOk = await sim.evaluate(() => Array.from(document.querySelectorAll('[data-testid="car-grid"] img')).every((i) => i.complete && i.naturalWidth > 0))
    check('미니앱 시뮬레이션: GIF 이미지 정상 로드', simGifOk)
    await simCtx.close()
  }

  // =============================================================== MOBILE RUN
  const { context: mobileCtx, page: m } = await newPage({ width: 390, height: 844 })
  await m.goto(`${BASE}/`, { waitUntil: 'networkidle' })
  await m.waitForSelector('[data-testid="hero-slider"]')

  const overflow = await m.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: window.innerWidth }))
  check('모바일: 가로 스크롤 없음 (홈)', overflow.sw <= overflow.iw, JSON.stringify(overflow))
  check('모바일: 헤더 + 찜/내 신청/문의 버튼 보임', (await m.isVisible('[data-testid="nav-wishlist"]')) && (await m.isVisible('[data-testid="nav-applications"]')) && (await m.isVisible('[data-testid="nav-contact"]')))
  check('모바일: 히어로 슬라이더 + CTA 보임', await m.isVisible('[data-testid="hero-detail-tesla-model-y-juniper"]'))
  check('모바일: 전체 카드', (await cardIds(m)).length === CARS.length)
  await m.waitForTimeout(600)
  check('모바일: 영상이 있는 모든 차 카드 주행 영상(<video>) 렌더', (await m.locator('[data-testid^="car-video-"]').count()) === CATALOG_VIDEO_IDS.length, `videos=${await m.locator('[data-testid^="car-video-"]').count()}`)
  check('모바일: 히어로 <video> 로드', await m.evaluate(() => !!document.querySelector('[data-testid="hero-video-tesla-model-y-juniper"]')))
  await m.click('[data-testid="open-filters"]')
  await m.waitForSelector('[data-testid="filters-sheet"]')
  await m.click('[data-testid="sheet-type-세단"]')
  await m.waitForTimeout(400)
  await m.screenshot({ path: path.join(SHOTS, 'filters-mobile.png') })
  await m.click('[data-testid="filters-done"]')
  check('모바일: 조건 창에서 세단만', (await cardIds(m)).sort().join() === CARS.filter((c) => c.category === '세단').map((c) => c.id).sort().join())
  await m.click('[data-testid="reset-filters"]')
  const small = await m.evaluate(() => [...document.querySelectorAll('main button, header a, header button')].filter((e) => { const b = e.getBoundingClientRect(); return b.width && b.height < 32 }).map((e) => e.dataset.testid || e.textContent.slice(0, 12)))
  check('모바일: 누르는 단추 높이 32px 이상', small.length === 0, small.join(', '))
  await m.click('[data-testid="hero-next"]')
  await m.waitForTimeout(900)
  await m.screenshot({ path: path.join(SHOTS, 'hero-slide2-mobile.png') })

  // 모바일 상세
  await m.goto(`${BASE}/#/cars/tesla-model-y-juniper`, { waitUntil: 'networkidle' })
  await m.waitForSelector('[data-testid="car-detail"]')
  await m
    .waitForFunction(
      () => Array.from(document.querySelectorAll('[data-testid="gallery"] img')).every((i) => i.complete && i.naturalWidth > 0),
      null,
      { timeout: 5000 },
    )
    .catch(() => {})
  const gImgs = await m.evaluate(() => Array.from(document.querySelectorAll('[data-testid="gallery"] img')).map((i) => i.complete && i.naturalWidth > 0))
  check('모바일 상세: 갤러리 이미지 13장(보는 사진+앞뒤 3장, 썸네일 10장) 모두 로드', gImgs.length === 13 && gImgs.every(Boolean), JSON.stringify(gImgs))
  const overflowDetail = await m.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: window.innerWidth }))
  check('모바일: 가로 스크롤 없음 (상세)', overflowDetail.sw <= overflowDetail.iw, JSON.stringify(overflowDetail))
  check('모바일: 하단 고정 바 보임', await m.isVisible('[data-testid="bottom-bar"]'))
  const barBox = await m.locator('[data-testid="apply-cta-bottom"]').boundingBox()
  check('모바일: 하단 바 신청 버튼 화면 안', !!barBox && barBox.x >= 0 && barBox.x + barBox.width <= 390 && barBox.y + barBox.height <= 844, JSON.stringify(barBox))
  await m.screenshot({ path: path.join(SHOTS, 'detail-model-y-mobile.png') })

  await m.click('[data-testid="apply-cta-bottom"]')
  await m.waitForSelector('[data-testid="modal-apply"]')
  check('모바일: 신청 모달 열림', await m.isVisible('[data-testid="apply-form"]'))
  await m.waitForTimeout(600)
  await m.screenshot({ path: path.join(SHOTS, 'apply-modal-mobile.png') })
  await m.fill('[data-testid="apply-name"]', '홍길동')
  await m.fill('[data-testid="apply-phone"]', '01000000000')
  await m.click('[data-testid="apply-term-12"]')
  await m.selectOption('[data-testid="apply-region"]', '서울')
  await m.check('[data-testid="apply-agree"]')
  await m.click('[data-testid="apply-submit"]')
  await m.waitForSelector('[data-testid="apply-success"]')
  check('모바일: 신청 완료 화면', await m.isVisible('[data-testid="apply-success"]'))
  await m.waitForTimeout(500)
  await m.screenshot({ path: path.join(SHOTS, 'apply-success-mobile.png') })
  await m.click('[data-testid="apply-close"]')
  await m.waitForTimeout(150)

  const mStored = await m.evaluate(() => JSON.parse(localStorage.getItem('evon.applications.v1') || '[]'))
  check('모바일: 신청 1건 저장(Model Y 주니퍼)', mStored.length === 1 && mStored[0].carId === 'tesla-model-y-juniper' && mStored[0].term === 12)

  // ============================================== 모바일 — 약관·개인정보·운영정책
  for (const [slug, title] of [
    ['terms', '이용약관'],
    ['privacy', '개인정보처리방침'],
    ['policy', '구독 운영정책'],
  ]) {
    await m.goto(`${BASE}/#/${slug}`, { waitUntil: 'networkidle' })
    await m.waitForSelector(`[data-testid="legal-page"][data-doc="${slug}"]`)
    const ov = await m.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: window.innerWidth }))
    check(`모바일 ${title}: 가로 스크롤 없음`, ov.sw <= ov.iw, JSON.stringify(ov))
    check(`모바일 ${title}: 제목·시행일 표시`, (await m.textContent('[data-testid="legal-title"]')).trim() === title && (await m.textContent('[data-testid="legal-effective-date"]')).trim() === '2026년 12월 30일')
    check(`모바일 ${title}: 본문 렌더(조항 10개 이상)`, (await m.locator('[data-testid="legal-article"] section').count()) >= 10)
  }

  // 모바일 약관 — 접힘 목차 → 펼침 → 조항 이동 → 자동 접힘 → 홈
  await m.goto(`${BASE}/#/terms`, { waitUntil: 'networkidle' })
  await m.waitForSelector('[data-testid="legal-page"][data-doc="terms"]')
  check('모바일 약관: 목차 카드 접힘 상태', await m.isVisible('[data-testid="toc-mobile-details"]') && !(await m.evaluate(() => document.querySelector('[data-testid="toc-mobile-details"]').hasAttribute('open'))))
  await m.click('[data-testid="toc-mobile-details"] summary')
  await m.waitForTimeout(150)
  await m.click('[data-testid="toc-mobile-prohibited"]')
  await m.waitForTimeout(350)
  const mSecPos = await m.evaluate(() => {
    const r = document.getElementById('prohibited').getBoundingClientRect()
    return { top: r.top, vh: window.innerHeight, open: document.querySelector('[data-testid="toc-mobile-details"]').hasAttribute('open') }
  })
  check('모바일 약관: 목차 링크 → 금지행위 조항 스크롤', m.url().endsWith('#/terms#prohibited') && mSecPos.top >= 0 && mSecPos.top < mSecPos.vh, JSON.stringify(mSecPos))
  check('모바일 약관: 조항 이동 후 목차 자동 접힘', mSecPos.open === false)
  await m.waitForTimeout(200)
  await m.screenshot({ path: path.join(SHOTS, 'legal-terms-mobile.png') })
  await m.click('[data-testid="legal-home-top"]')
  await m.waitForSelector('[data-testid="hero-slider"]')
  await m.waitForLoadState('networkidle').catch(() => {})
  await m.waitForTimeout(200)
  check('모바일 약관: 홈 이동 동선', m.url().endsWith('/#/'), m.url())
  await m.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
  await m.waitForTimeout(200)
  await m.screenshot({ path: path.join(SHOTS, 'legal-terms-mobile-top.png') })

  // ============================================== 스크린샷 (깨끗한 상태에서)
  // 데스크톱 메인
  await page.goto(`${BASE}/`, { waitUntil: 'networkidle' })
  await page.evaluate(() => localStorage.clear())
  await page.reload({ waitUntil: 'networkidle' })
  await page.waitForSelector('[data-testid="hero-slider"]')
  await page.mouse.move(640, 400) // 히어로 자동 넘김 일시정지
  await page.waitForTimeout(900)
  await page.screenshot({ path: path.join(DOWNLOADS, 'home-desktop.png') })
  check('스크린샷: 데스크톱 저장', existsSync(path.join(DOWNLOADS, 'home-desktop.png')))

  await page.evaluate(() => window.scrollTo({ top: document.getElementById('catalog').offsetTop - 70, behavior: 'instant' }))
  await page.waitForTimeout(500)
  await page.screenshot({ path: path.join(SHOTS, 'catalog-desktop.png') })

  // 모바일 메인
  await m.goto(`${BASE}/`, { waitUntil: 'networkidle' })
  await m.evaluate(() => localStorage.clear())
  await m.reload({ waitUntil: 'networkidle' })
  await m.waitForSelector('[data-testid="hero-slider"]')
  await m.waitForTimeout(900)
  await m.screenshot({ path: path.join(DOWNLOADS, 'home-mobile.png') })
  check('스크린샷: 모바일 저장', existsSync(path.join(DOWNLOADS, 'home-mobile.png')))

  await m.evaluate(() => window.scrollTo({ top: document.getElementById('catalog').offsetTop - 70, behavior: 'instant' }))
  await m.waitForTimeout(500)
  await m.screenshot({ path: path.join(SHOTS, 'catalog-mobile.png') })
} catch (err) {
  console.error('\nTEST RUN ERROR:', err)
  failed += 1
  results.push({ name: 'test runner exception', ok: false, detail: String(err) })
} finally {
  if (browser) await browser.close().catch(() => {})
  server.kill('SIGTERM')
  try {
    server.kill('SIGKILL')
  } catch {
    /* noop */
  }
}

/* ---------------------------------------------------------------- error audit */
check('콘솔 에러 0건', consoleErrors.length === 0, consoleErrors.slice(0, 5).join(' || '))
check('페이지 에러(uncaught) 0건', pageErrors.length === 0, pageErrors.slice(0, 5).join(' || '))
check('HTTP 4xx/5xx · 실패 요청 0건', badResponses.length === 0, badResponses.slice(0, 5).join(' || '))

console.log(`\n==== SUMMARY: ${results.filter((r) => r.ok).length} passed, ${failed} failed ====`)
if (consoleErrors.length) console.log('consoleErrors:', consoleErrors)
if (pageErrors.length) console.log('pageErrors:', pageErrors)
if (badResponses.length) console.log('badResponses:', badResponses)
process.exit(failed === 0 ? 0 : 1)
