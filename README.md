# EV:ON (이브이온) — 전기차 구독 사이트 1차 프로토타입(MVP)

개인·개인사업자·법인을 위한 **100% 전기차** 구독 서비스의 1단계 MVP입니다.
별도 외부 API 키 없이 `npm install` → `npm run build` → `npm run preview` 로 바로 실행됩니다.

> 브랜드명은 **EV:ON (이브이온)** 입니다(이전 이름: MY GARAGE). 차량 사진은 실차 사진, 주행 영상은 AI 제작 예시이며(`CREDITS.md`),
> 요금·이용 예시·조건은 예시 데이터입니다. 실제 계약·결제·본인인증은 이뤄지지 않습니다.

## 기술 스택

- Vite 7 + React 19 + React Router 7
- Tailwind CSS 4 (`@tailwindcss/vite`) — 디자인 토큰은 `src/index.css`의 `@theme`
  - 모빌리티 + 프로페셔널 팔레트: 딥 옵시디언/스페이스 네이비(`#0B0F17` · `#0F172A` · `#111827`) + 티타늄 슬레이트 보더(`#1F2937` · `#334155`) + 단일 코발트 액센트(`#1D4ED8` / 다크 배경 위 `#60A5FA`) · 라이트 영역은 `#FFFFFF` + 쿨 그레이(`#F8FAFC` · `#F1F5F9`) + 딥 차콜 텍스트(`#0F172A`)
  - 형광 민트 계열 색상은 토큰·클래스·SVG(로고 포함) 전부에서 제거
- 상태 저장: 브라우저 `localStorage` (찜·신청·문의) — `src/lib/store.js`
- 아이콘: 인라인 SVG (`src/components/Icons.jsx`) — 외부 CDN 없음
- 이미지: `public/images/*.webp` (차량마다 실차 사진 10장 + `-thumb.webp` 목록용 사진 + 영상 첫 장면, 출처는 `CREDITS.md`)
- 영상: `public/videos/*.mp4` 3개 (AI 제작 예시. 주니퍼는 1080p·24fps, 나머지는 1080p·48fps) + 미니앱용 `*.gif` 3개 (600px·128색·10fps, 개당 5,120KB 이하)
  - 일반 웹(dist에 .mp4 서빙): `fetch(clip, { method: 'HEAD' })`가 200이면 `<video autoPlay muted loop playsInline>`로 고화질 .mp4 재생
  - 미니앱(.mp4 업로드 불가): HEAD 실패 → 같은 경로의 `.gif`로 자동 대체 (미니앱 업로드 대상(mp4 제외) 합계 12.79MiB ≤ 30,720KB, 개당 5,120KB 이하)

## 실행

```bash
npm install
npm run dev       # 개발 서버 (http://127.0.0.1:5173)
npm run build     # 정적 산출물 dist/
npm run preview   # 빌드 결과 로컬 서버 (http://127.0.0.1:4173)
npm run test:e2e  # Playwright(headless Chromium) E2E — vite preview 자동 기동/종료
```

E2E는 `CHROMIUM_PATH` → Playwright가 설치한 Chromium → PC에 설치된 Chrome 순서로 브라우저를 찾습니다. 먼저 `npm run build`를 실행하세요.

## 라우트

| 경로 | 화면 | 주요 파일 |
| --- | --- | --- |
| `/` | 메인 (히어로 슬라이더 · 혜택 · 카탈로그/필터 · 이용 예시 · 6단계 · FAQ · CTA) | `src/pages/HomePage.jsx` |
| `/cars/:id` | 차량 상세 (갤러리 · 핵심 조건표 · 주행거리별 요금 · 비용 비교 · 6단계 · FAQ · 이용 예시 3건 · 하단 고정 바) | `src/pages/CarDetailPage.jsx` |
| `/wishlist` | 찜한 차량 | `src/pages/WishlistPage.jsx` |
| `/applications` | 내 신청 (확인 · 취소 · 삭제) + 문의 내역 | `src/pages/ApplicationsPage.jsx` |
| `/terms` | 이용약관 (목차 · 조항 스크롤 · 뒤로가기/홈 이동) | `src/pages/TermsPage.jsx` · `src/data/legal.js` |
| `/privacy` | 개인정보처리방침 | `src/pages/PrivacyPage.jsx` · `src/data/legal.js` |
| `/policy` | 구독 운영정책 (최소 3개월 · 보증금 1개월분 · 보험 직접 가입 · 약정 주행거리 · 정비/사고/과태료) | `src/pages/PolicyPage.jsx` · `src/data/legal.js` |
| 그 외 | 404 | `src/pages/NotFoundPage.jsx` |

## 주요 컴포넌트

- `HeroSlider` — 대표 전기차 3종(Model Y 주니퍼 · Model Y RWD · Model Y 롱레인지) 자동/수동 슬라이드. 주행 영상 재생, `prefers-reduced-motion`이면 사진으로 대체
- `TrustStrip` — 기본 조건 4개(Model Y 3대 · 연 2만km 기준 · 보증금 1개월 · 3개월 이후 반납/교체)
- `Catalog` — 정렬(추천순/낮은 가격순/높은 가격순/짧은 주행거리순) · 칩(전체/새로 입고) · 월 구독료 범위(100만 미만/100~110만/110만 이상)
- `CarCard` — **전 3대 전기차 주행 영상 카드**(`CAR_VIDEOS`의 `.mp4` → HEAD 200이면 `<video autoPlay muted loop playsInline poster>`, 미니앱은 `.gif` 대체), 차량 기본 정보(연식·주행거리·승차 인원) + 세금계산서 발행 태그, 찜 하트 토글(localStorage), `새로 입고` 뱃지
- `Gallery` — 상세 이미지 슬라이더(화살표·썸네일·키보드 ←/→)
- `MileagePlans` — 연간 약정 주행거리(2만~4만km, 초과 1km당 250원) 선택. 고른 거리에 따라 상세·하단 바·신청서의 월 구독료와 보증금이 함께 바뀜. 요금표는 `src/data/mileage.js`
- `CostCompareTable` — 직접 보유 vs 구독 포함 비교(자동차세·정기점검·소모품·고장 수리·정비 공임·배송비는 포함, 보험료는 고객 직접 가입)
- `ProcessSteps` — 이용 절차 6단계
- `FaqAccordion` — 접근성 있는 아코디언(`aria-expanded`/`aria-controls`)
- `BottomBar` — 상세 하단 고정 바(월 구독료 · 배송 시작일 · `이 차로 신청하기`)
- `ApplyModal` — 간편 구독 신청(이름 · 휴대폰 · 이용 기간 3/6/12/24/36개월 · 희망 배송일 · 배송 지역 · 메모 · 약관/개인정보 동의 체크) → 검증 → localStorage 저장 → 접수 완료 화면
- `ContactModal` — 문의 접수(간단 폼 + 개인정보 수집·이용 동의) → localStorage 저장 → 완료 화면
- `LegalLayout` — 약관·개인정보·운영정책 공통 레이아웃(데스크톱 고정 목차 + 모바일 접힘 목차, 스크롤 하이라이트, 조항 딥링크 `#/terms#<조항>`)
- `Reviews` — 이용 예시 6건(상세는 `limit={3}`). **실제 후기가 아닌 가상의 예시**라고 화면에 밝히며, 별점·만족도·재계약률 같은 수치는 넣지 않습니다
- `ContactInfo` — 대표번호·이메일 표시. `COMPANY.phone`/`email`이 `null`이면 "준비 중"으로 표시
- `Header`, `Footer`(약관·정책 링크 + 운영 주체 표기)

## 데이터 (`src/data/cars.json`, `src/data/cars.js`)

- 차량 목록은 `cars.json`에 있고 별도의 관리 프로그램이 저장합니다. 직접 고치지 마세요. 문구·FAQ·영상 연결은 `cars.js`에 있습니다
- 차량 3대 — **테슬라 Model Y 전용 라인업**: Model Y 주니퍼 RWD 119만 · Model Y 롱레인지(2024) 109만 · Model Y RWD 99만 (월 99~119만 원 **부가세 포함**, 내연기관·하이브리드 없음)
- 공통 조건: 연 2만km 기준(약정 거리별 요금) · 3개월 이후 자유 반납 · 보증금 1개월분 · 수도권 무료 배송 · 보험은 고객 직접 가입(별도)
- 이용 예시(`USE_CASES`): 개인·가족·개인사업자·법인 상황별 가상 예시 6건
- 배송 시작일은 `오늘 + 차량별 리드타임(영업일)` 으로 계산 (`src/lib/format.js`의 `earliestDelivery`)
- localStorage 키: `evon.wishlist.v1`, `evon.applications.v1`, `evon.inquiries.v1` · 접수번호 형식 `EV-YYYYMMDD-XXXX`. 이전 `mygarage.*` 데이터는 첫 방문 때 자동으로 옮겨집니다

### 국내 인증 주행거리 (1회 충전, 상온)

| 차량 | 값 | 확인한 자료 |
| --- | --- | --- |
| Model Y 주니퍼 RWD 2025 | 400km | 상온 복합, 저온 302km — [위키트리(환경부 인증시스템 인용)](https://www.wikitree.co.kr/articles/1022742) |
| Model Y 롱레인지 2024 | 468km | 19인치 휠, 20인치는 432km — [오토트리뷴(KENCIS 인용)](https://www.autotribune.co.kr/news/articleView.html?idxno=16907) |
| Model Y RWD 2023 | 350km | [ZDNet Korea](https://zdnet.co.kr/view/?no=20230818143630) |

## 2단계 확장 시 붙일 포인트

| 영역 | 현재 (1단계 MVP) | 붙일 곳 |
| --- | --- | --- |
| 본인인증 | 이름·휴대폰 입력 + 정규식 검증 (`ApplyModal.validate`) | `ApplyModal.handleSubmit`에서 `addApplication` 전에 휴대폰 인증(PASS/간편인증) 세션 토큰 확인. `applications` 레코드에 `verifiedAt` 추가 |
| 신용조회 | 없음(상담 단계 안내 문구만) | 2단계 폼(또는 별도 페이지)에서 신용조회 동의 → 결과를 `applications.status`(`접수 완료` → `심사 중` → `승인/거절`)로 확장. `src/lib/store.js`의 `addApplication`/`cancelApplication` 이 저장 계층 |
| 전자계약 | 없음(3단계 안내 문구) | 상세 → 신청 완료 후 `status === '승인'`일 때 전자계약 페이지(`/applications/:id/contract`)로 이동. 서명 완료 콜백에서 `contractId`, `signedAt` 저장 |
| CMS(월 자동결제) | 없음(보증금·월 구독료 표시만) | 결제 빌링키 발급 → `applications`에 `billingKeyId`, `nextChargeAt` 저장. 월 구독료 × 기간 약정서 계산은 `car.monthly` 기준 |
| 백엔드 | localStorage 전용 | `src/lib/store.js`가 유일한 저장 접점이므로 이 파일의 함수들을 API 호출로 교체하면 UI 변경 없이 전환 가능 |
| 알림 | 화면 내 접수번호 안내 | `addApplication`/`addInquiry` 성공 시 알림톡/SMS 발송 훅 추가 |

## 정식 오픈 전 확정할 것

- 약관 수치(현재 기준값, 법률 검토 필요): 중도해지 위약금 = 남은 최소기간 구독료의 30%(일할), 금지행위 위약금 = 1개월분, 보증금 환급 = 5영업일, 연체 = 연 12%, 반납 지연 = 하루당 월 구독료 ÷ 30
- 수탁업체(탁송·정비·알림·결제), 대표번호·이메일, 법인·사업자 정보
- 실제 매입 차량의 연식·휠 크기에 맞춰 1회 충전 인증값 최종 대조

## 검증

- `npm run test:e2e` — 메인·상세·신청·찜·문의·약관·모바일·미니앱(GIF 대체)·데이터 이전 점검
- 스크린샷은 `screenshots/`에 저장됩니다(`SHOT_DIR`로 홈 화면 저장 위치 변경 가능)
