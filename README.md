# EV:ON (이브이온) — 전기차 구독 사이트 1차 프로토타입(MVP)

개인·개인사업자·법인을 위한 **100% 전기차** 구독 서비스의 1단계 MVP입니다.
별도 외부 API 키 없이 `npm install` → `npm run build` → `npm run preview` 로 바로 실행됩니다.

> 브랜드명은 **EV:ON (이브이온)** 입니다(이전 이름: MY GARAGE). 차량 사진은 실차 사진, 주행 영상은 AI 제작 예시이며(`CREDITS.md`),
> 정식 오픈 전 시범 사이트라 실제 계약·결제·본인인증은 이뤄지지 않습니다. "예시 차량"으로 표시된 차는 화면 확인용이며 요금도 임시값입니다.

## 기술 스택

- Vite 7 + React 19 + React Router 7
- Tailwind CSS 4 (`@tailwindcss/vite`) — 디자인 토큰은 `src/index.css`의 `@theme`
  - 모빌리티 + 프로페셔널 팔레트: 딥 옵시디언/스페이스 네이비(`#0B0F17` · `#0F172A` · `#111827`) + 티타늄 슬레이트 보더(`#1F2937` · `#334155`) + 단일 코발트 액센트(`#1D4ED8` / 다크 배경 위 `#60A5FA`) · 라이트 영역은 `#FFFFFF` + 쿨 그레이(`#F8FAFC` · `#F1F5F9`) + 딥 차콜 텍스트(`#0F172A`)
  - 형광 민트 계열 색상은 토큰·클래스·SVG(로고 포함) 전부에서 제거
- 상태 저장: 브라우저 `localStorage` (찜·신청·문의) — `src/lib/store.js`
- 글꼴: Pretendard(OFL) — 패키지에 포함해 빌드하므로 외부 CDN 없음
- 아이콘: 인라인 SVG (`src/components/Icons.jsx`) — 외부 CDN 없음
- 이미지: `public/images/*.webp` (실차 사진 + `-thumb.webp` 작은 사진 + 영상 첫 장면, 출처는 `CREDITS.md` → 사이트의 `#/credits`)
- 영상: `public/videos/*.mp4` 3개 (AI 제작 예시. 주니퍼는 1080p·24fps, 나머지는 1080p·48fps) + 미니앱용 `*.gif` 3개 (600px·128색·10fps, 개당 5,120KB 이하)
  - 일반 웹(dist에 .mp4 서빙): `fetch(clip, { method: 'HEAD' })`가 200이면 `<video muted loop playsInline>`로 고화질 .mp4 재생
  - 미니앱(.mp4 업로드 불가): HEAD 실패 → 같은 경로의 `.gif`로 자동 대체 (미니앱 업로드 대상(mp4 제외) 합계 30,720KB 이하, 개당 5,120KB 이하)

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
| `/` | 메인 (프로모션·영상 슬라이드, 차량 찾기, 이용 방법, 구독 조건, FAQ) | `src/pages/HomePage.jsx` |
| `/cars/:id` | 차량 상세 (사진, 요금 칸, 차량 정보, 옵션표, 구독 조건, FAQ, 비슷한 차) | `src/pages/CarDetailPage.jsx` |
| `/wishlist` | 찜한 차량 | `src/pages/WishlistPage.jsx` |
| `/applications` | 내 신청 (확인 · 취소 · 삭제) + 문의 내역 | `src/pages/ApplicationsPage.jsx` |
| `/terms` | 이용약관 (목차 · 조항 스크롤 · 뒤로가기/홈 이동) | `src/pages/TermsPage.jsx` · `src/data/legal.js` |
| `/privacy` | 개인정보처리방침 | `src/pages/PrivacyPage.jsx` · `src/data/legal.js` |
| `/policy` | 구독 운영정책 (최소 3개월 · 보증금 1개월분 · 보험 직접 가입 · 약정 주행거리 · 정비/사고/과태료) | `src/pages/PolicyPage.jsx` · `src/data/legal.js` |
| `/credits` | 사진과 영상 출처 (`CREDITS.md`를 그대로 보여 줌) | `src/pages/CreditsPage.jsx` |
| 그 외 | 404 | `src/pages/NotFoundPage.jsx` |

## 주요 컴포넌트

- `HeroSlider` — 프로모션을 켠 차가 맨 앞, 그 뒤로 주행 영상이 있는 차. `prefers-reduced-motion`이면 사진으로 대체
- `Catalog` — 검색, 브랜드·차종·월 구독료 조건, 바로 출고만 보기, 정렬. 조건은 주소창에 남습니다(규칙은 `src/lib/cars.js`)
- `Quote` — 차와 연간 주행거리를 고르면 월 구독료 표시. 브랜드 로고는 `src/data/brand-logos.js`, 수입·국산 구분과 순서는 `src/lib/cars.js`
- `CarCard`, `CarMedia` — 영상이 있는 차는 영상(미니앱은 gif), 없는 차는 대표 사진
- `Options` — 차종 기본 옵션과 추가 옵션. 확인된 옵션만 보여 주고 없는 옵션은 적지 않습니다
- `Terms` — 구독 조건 표(메인·상세 공통)
- `Gallery` — 상세 이미지 슬라이더(화살표·썸네일·키보드 ←/→)
- `MileagePlans` — 연간 약정 주행거리(2만~4만km, 초과 1km당 250원) 선택. 고른 거리에 따라 상세·하단 바·신청서의 월 구독료와 보증금이 함께 바뀜. 요금표는 `src/data/mileage.js`
- `ProcessSteps` — 이용 방법 4단계
- `BottomBar` — 휴대폰 상세 화면의 하단 신청 줄(PC는 오른쪽 요금 칸)
- `ApplyModal` — 간편 구독 신청(이름 · 휴대폰 · 이용 기간 3/6/12/24/36개월 · 희망 배송일 · 배송 지역 · 메모 · 약관/개인정보 동의 체크) → 검증 → localStorage 저장 → 접수 완료 화면
- `ContactModal` — 문의 접수(간단 폼 + 개인정보 수집·이용 동의) → localStorage 저장 → 완료 화면
- `LegalLayout` — 약관·개인정보·운영정책 공통 레이아웃(데스크톱 고정 목차 + 모바일 접힘 목차, 스크롤 하이라이트, 조항 딥링크 `#/terms#<조항>`)
- `ContactInfo` — 대표번호·이메일 표시. `COMPANY.phone`/`email`이 `null`이면 "준비 중"으로 표시
- `Header`, `Footer`(약관·정책 링크 + 운영 주체 표기)

## 데이터 (`src/data/cars.json`, `src/data/cars.js`)

- 차량 목록은 `cars.json`에 있고 별도의 관리 프로그램이 저장합니다. 직접 고치지 마세요. 문구·FAQ·영상 연결은 `cars.js`에 있습니다
- `ready`(바로 출고), `sample`(예시), `promo`·`promoText`(맨 위 노출), `options`(기본·추가 옵션)도 관리 프로그램이 정합니다. 옵션 이름과 차종별 기본 옵션은 `options.json`에 있습니다
- 공통 조건: 연 2만km 기준(약정 거리별 요금) · 3개월 이후 자유 반납 · 보증금 1개월분 · 수도권 무료 배송 · 보험은 고객 직접 가입(별도)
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
