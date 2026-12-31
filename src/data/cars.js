// EV:ON 1차 프로토타입 — 차량 카탈로그 데이터
// 차량 사진은 모두 실차 사진(Wikimedia Commons, CC BY-SA 4.0 / CC BY 4.0)이며 출처는 각 차량의 imageCredit과 CREDITS.md에 적습니다.
// 주행 영상(public/videos)은 AI로 제작한 예시입니다. 실제 촬영 영상이 생기면 같은 파일명으로 교체합니다.
//
// 화면에 표시되는 월 구독료(monthly, 만원)는 모두 부가세 포함 금액이며, 보험료는 고객 직접 가입(별도)입니다.
// 이 저장소는 공개되어 있습니다. 원가·마진 등 내부 산정 자료는 여기에 적지 않습니다.
//
// range: 국내 인증 1회 충전 주행거리(km, 상온). 출처와 기준은 README의 "국내 인증 주행거리" 참고.

import { BASE_LABEL, EXCESS_PER_KM, PLAN_RANGE_LABEL } from './mileage.js'

export const COMPANY = {
  brand: 'EV:ON',
  brandKo: '이브이온',
  tagline: '개인·개인사업자·법인을 위한 100% 전기차 구독',
  brandNote: 'EV:ON — 개인·개인사업자·법인 100% 전기차 구독',
  // 실제 번호·메일이 개통되면 문자열로 채웁니다. null이면 화면에 '준비 중'으로 표시됩니다.
  phone: null,
  email: null,
  hours: '평일 09:00 ~ 18:00 (점심 12:00 ~ 13:00)',
}

export const IMG = (name) => `./images/${name}.webp`
export const thumbOf = (src) => src.replace(/\.webp$/, '-thumb.webp')

// 상세 페이지 사진 묶음: [사진, 설명] 목록 → images / captions
const photos = (...list) => ({ images: list.map(([src]) => src), captions: list.map(([, caption]) => caption) })

export const CARS = [
  {
    id: 'tesla-model-y-juniper',
    brand: 'Tesla',
    brandKo: '테슬라',
    model: 'Model Y 주니퍼 RWD',
    shortName: 'Model Y 주니퍼',
    category: 'SUV',
    fuel: 'EV',
    year: 2025,
    km: 6200,
    monthly: 119,
    isNew: true,
    recommended: 1,
    seats: 5,
    color: '펄 화이트',
    engine: '후륜구동 싱글모터',
    range: 400,
    tagline: '새로운 디자인으로 돌아온 전기 SUV.',
    deliveryLeadDays: 3,
    minDriverAge: 26,
    ...photos(
      [IMG('tesla-model-y-juniper-rwd-1'), '펄 화이트 RWD · 앞'],
      [IMG('tesla-model-y-juniper-rwd-2'), '펄 화이트 RWD · 뒤'],
      [IMG('tesla-model-y-juniper-rwd-3'), '펄 화이트 RWD · 헤드램프'],
      [IMG('tesla-model-y-juniper-rwd-4'), '2025년형 실내 · 운전석'],
      [IMG('tesla-model-y-juniper-rwd-5'), '2025년형 실내 · 앞좌석 전체'],
      [IMG('tesla-model-y-juniper-rwd-6'), '퀵실버 RWD · 앞'],
      [IMG('tesla-model-y-juniper-rwd-7'), '퀵실버 RWD · 뒤'],
      [IMG('tesla-model-y-juniper-rwd-8'), '울트라 레드 RWD · 앞'],
      [IMG('tesla-model-y-juniper-rwd-9'), '울트라 레드 RWD · 뒤'],
      [IMG('tesla-model-y-juniper-rwd-10'), '울트라 레드 RWD · 옆'],
    ),
    imageCredit: '실차 사진: LuvsMG481 · Ethan Llamas · Chanokchon · Alexander Migl, CC BY-SA 4.0, Wikimedia Commons',
    imageNote: '외관은 모두 RWD 차량이며, 실내는 같은 2025년형입니다. 사진마다 색상이 다르며 구독 차량은 펄 화이트입니다.',
  },
  {
    id: 'tesla-model-y-lr',
    brand: 'Tesla',
    brandKo: '테슬라',
    model: 'Model Y 롱레인지',
    shortName: 'Model Y 롱레인지',
    category: 'SUV',
    fuel: 'EV',
    year: 2024,
    km: 21300,
    monthly: 109,
    isNew: false,
    recommended: 2,
    seats: 5,
    color: '솔리드 블랙',
    engine: '롱레인지 듀얼모터 AWD',
    range: 468,
    rangeNote: '19인치 휠 기준',
    tagline: '검증된 전기 SUV의 정석. 합리적인 월 구독료.',
    deliveryLeadDays: 5,
    minDriverAge: 26,
    ...photos(
      [IMG('tesla-model-y-lr-2023-1'), '블랙 · 앞 (20인치 휠)'],
      [IMG('tesla-model-y-lr-2023-2'), '블랙 듀얼모터 · 뒤 (20인치 휠)'],
      [IMG('tesla-model-y-lr-2023-3'), '블랙 듀얼모터 · 앞 (19인치 휠)'],
      [IMG('tesla-model-y-lr-2023-4'), '블랙 듀얼모터 · 뒤 (19인치 휠)'],
      [IMG('tesla-model-y-lr-2023-5'), '블랙 듀얼모터 · 옆 (19인치 휠)'],
      [IMG('tesla-model-y-lr-2023-6'), '블랙 듀얼모터 · 주행 (19인치 휠)'],
      [IMG('tesla-model-y-lr-2023-7'), '블루 랩핑 롱레인지 · 앞'],
      [IMG('tesla-model-y-lr-2023-8'), '블루 랩핑 롱레인지 · 뒤'],
      [IMG('tesla-model-y-lr-2023-9'), '딥 블루 롱레인지 · 앞'],
      [IMG('tesla-model-y-lr-2023-10'), 'Model Y 트렁크 (화이트 시트 차량)'],
    ),
    imageCredit: '실차 사진: Benespit · Damian B Oh · Vauxford · Jan Ainali · Alexander Migl, CC BY-SA 4.0, Wikimedia Commons',
    imageNote: '사진마다 색상·휠이 다르며 구독 차량은 솔리드 블랙입니다.',
  },
  {
    id: 'tesla-model-y-rwd',
    brand: 'Tesla',
    brandKo: '테슬라',
    model: 'Model Y RWD',
    shortName: 'Model Y RWD',
    category: 'SUV',
    fuel: 'EV',
    year: 2023,
    km: 32400,
    monthly: 99,
    isNew: false,
    recommended: 3,
    seats: 5,
    color: '미드나이트 실버',
    engine: '후륜구동 싱글모터',
    range: 350,
    tagline: '월 99만 원부터 시작하는 전기 SUV. 부담 없이 전동화 첫걸음.',
    deliveryLeadDays: 5,
    minDriverAge: 26,
    ...photos(
      [IMG('tesla-model-y-rwd-1'), '미드나이트 실버 RWD · 앞'],
      [IMG('tesla-model-y-rwd-2'), '그레이 · 앞 (20인치 휠)'],
      [IMG('tesla-model-y-rwd-3'), '그레이 · 뒤 (20인치 휠)'],
      [IMG('tesla-model-y-rwd-4'), '스텔스 그레이 RWD · 앞'],
      [IMG('tesla-model-y-rwd-5'), '그레이 · 20인치 휠'],
      [IMG('tesla-model-y-rwd-6'), '그레이 · 리어램프'],
      [IMG('tesla-model-y-rwd-7'), '화이트 RWD · 앞'],
      [IMG('tesla-model-y-rwd-8'), '화이트 RWD · 뒤'],
      [IMG('tesla-model-y-rwd-9'), '화이트 RWD · 정면'],
      [IMG('tesla-model-y-rwd-10'), '화이트 RWD · 헤드램프'],
    ),
    imageCredit: '실차 사진: Ethan Llamas · Damian B Oh · LuvsMG481(CC BY-SA 4.0) · Calreyn88(CC BY 4.0), Wikimedia Commons',
    imageNote: '사진마다 색상·휠이 다르며 구독 차량은 미드나이트 실버입니다.',
  },
]

export const HERO_IDS = ['tesla-model-y-juniper', 'tesla-model-y-rwd', 'tesla-model-y-lr']

// 전 차종 주행 영상 (4~5초 · 16:9 · H.264 — 주니퍼는 720p 원본, 나머지는 1080p 48fps)
// - AI로 제작한 예시. 주니퍼는 실차 사진(Dllu)을 바탕으로 만들고 도로 주행 장면만 사용
// - 일반 웹(dist에 .mp4 존재): HEAD 요청이 200이면 <video>로 .mp4 고화질 재생
// - 미니앱(.mp4 업로드 불가): 같은 경로의 .gif(600px · 128색 · 10fps)로 자동 대체
export const CAR_VIDEOS = {
  'tesla-model-y-juniper': './videos/hero-model-y.mp4',
  'tesla-model-y-lr': './videos/tesla-model-y-lr-2023.mp4',
  'tesla-model-y-rwd': './videos/tesla-model-y-rwd.mp4',
}

// 영상이 준비되기 전에 보이는 화면 — 각 영상의 첫 장면이라 재생이 시작돼도 화면이 튀지 않습니다.
export const videoPoster = (src) => src.replace('./videos/', './images/').replace(/\.mp4$/, '-poster.webp')

// 히어로 슬라이드 배경 주행 영상 (대표 전기차 3종 — CAR_VIDEOS에서 참조)
export const HERO_VIDEOS = {
  'tesla-model-y-juniper': CAR_VIDEOS['tesla-model-y-juniper'],
  'tesla-model-y-rwd': CAR_VIDEOS['tesla-model-y-rwd'],
  'tesla-model-y-lr': CAR_VIDEOS['tesla-model-y-lr'],
}

export const HERO_COPY = {
  'tesla-model-y-juniper': {
    kicker: '2025년형 · 새로 입고',
    headline: ['지금 바로 출고되는', 'Model Y 주니퍼'],
    sub: '100% 전기차 구독. 연간 주행거리에 맞춘 요금·전용 매니저 탁송·보증금 1개월. 개인·개인사업자·법인 모두 같은 조건으로 이용할 수 있습니다.',
  },
  'tesla-model-y-rwd': {
    kicker: '2023년형 · 가장 낮은 월 구독료',
    headline: ['월 99만 원으로 시작하는', 'Model Y RWD'],
    sub: '자동차세·정비·소모품까지 한 계약으로. 3개월 이후에는 위약금 없이 반납하거나 다른 Model Y로 바꿀 수 있어 첫 전기차로 부담이 적습니다.',
  },
  'tesla-model-y-lr': {
    kicker: '2024년형 · 월 109만 원',
    headline: ['온 가족이 편하게 타는', 'Model Y 롱레인지'],
    sub: '보증금 1개월·수도권 무료 탁송. 국내 인증 기준 1회 충전 468km(19인치 휠) 전기 SUV로, 가족 나들이부터 사업자·법인 세금계산서 발행까지 함께 안내합니다.',
  },
}

export const BRAND_KO = {
  Tesla: '테슬라',
}

export const PRICE_RANGES = [
  { key: 'all', label: '전체', min: 0, max: Infinity },
  { key: 'under100', label: '100만 원 미만', min: 0, max: 100 },
  { key: '100to110', label: '100~110만 원', min: 100, max: 110 },
  { key: 'over110', label: '110만 원 이상', min: 110, max: Infinity },
]

export const CATEGORY_CHIPS = [
  { key: 'all', label: '전체' },
  { key: 'new', label: '새로 입고' },
]

export const SORT_OPTIONS = [
  { key: 'recommend', label: '추천순' },
  { key: 'price-asc', label: '낮은 가격순' },
  { key: 'price-desc', label: '높은 가격순' },
  { key: 'km-asc', label: '짧은 주행거리순' },
]

// 이용 예시 — 실제 고객 후기가 아니라 상황별 이용 방법을 보여주는 가상의 예시입니다.
// 정식 오픈 후 동의를 받은 실제 후기가 쌓이면 교체합니다. (별점·만족도·재계약률 같은 수치는 넣지 않습니다)
export const USE_CASES = [
  {
    id: 'r1',
    badge: '법인',
    who: '지방 출장이 잦은 건축설계 회사',
    car: 'Tesla Model Y 주니퍼',
    term: '12개월',
    mileage: '연 3만km',
    headline: '많이 타는 만큼 미리 맞춰 계약합니다',
    need: '전국 현장을 다녀 주행거리가 깁니다. 매달 나가는 차량 비용을 미리 알고 싶습니다.',
    fit: '연 3만km로 약정하면 그 거리 안에서는 월 구독료가 일정합니다. 세금계산서도 매월 발행됩니다.',
    tags: ['연 3만km 약정', '세금계산서'],
  },
  {
    id: 'r2',
    badge: '개인',
    who: '첫 전기차를 고민하는 직장인',
    car: 'Tesla Model Y RWD',
    term: '3개월',
    mileage: '연 2만km',
    headline: '사기 전에 3개월 먼저 타볼 수 있습니다',
    need: '전기차가 생활에 맞을지, 충전이 불편하지 않을지 직접 겪어보고 결정하고 싶습니다.',
    fit: '3개월을 채우면 위약금 없이 반납하거나 다른 차로 바꿀 수 있습니다.',
    tags: ['3개월부터', '위약금 없는 반납'],
  },
  {
    id: 'r3',
    badge: '개인사업자',
    who: '일감 변동이 큰 디자인 스튜디오',
    car: 'Tesla Model Y RWD',
    term: '6개월',
    mileage: '연 2만km',
    headline: '긴 약정 없이 필요한 만큼만 씁니다',
    need: '3~4년짜리 장기렌트 약정과 큰 초기 비용이 부담스럽습니다.',
    fit: '보증금은 1개월분입니다. 6개월을 골라도 3개월이 지나면 언제든 반납할 수 있습니다.',
    tags: ['보증금 1개월분', '짧은 약정'],
  },
  {
    id: 'r4',
    badge: '개인',
    who: '왕복 140km를 출퇴근하는 직장인',
    car: 'Tesla Model Y 롱레인지',
    term: '12개월',
    mileage: '연 4만km',
    headline: '장거리 출퇴근에 맞춰 약정 거리를 늘립니다',
    need: '출퇴근만으로 월 3,000km에 가깝습니다. 유류비와 소모품 비용이 계속 늘어납니다.',
    fit: '연 4만km로 약정하면 출퇴근 거리를 담을 수 있습니다. 자동차세·정기점검·소모품은 구독료에 들어 있고, 충전비와 보험료는 따로 냅니다.',
    tags: ['장거리 출퇴근', '정비 포함'],
  },
  {
    id: 'r5',
    badge: '개인사업자',
    who: '바쁜 시기에만 차가 필요한 전문직',
    car: 'Tesla Model Y 롱레인지',
    term: '3개월',
    mileage: '연 2만km',
    headline: '필요한 시기에 맞춰 차를 바꿉니다',
    need: '외부 미팅이 몰리는 시기에만 차가 필요하고, 한 차를 오래 유지할 이유가 없습니다.',
    fit: '3개월 이후에는 다른 전기차로 바꾸거나 반납할 수 있어 일정에 맞춰 쓸 수 있습니다.',
    tags: ['3개월 후 교체', '비즈니스 미팅'],
  },
  {
    id: 'r6',
    badge: '가족',
    who: '아이 둘을 키우는 4인 가족',
    car: 'Tesla Model Y 주니퍼',
    term: '6개월',
    mileage: '연 2.5만km',
    headline: '가족 차가 필요한 기간만 이용합니다',
    need: '넉넉한 SUV가 필요하지만 바로 구매하기는 부담스럽습니다.',
    fit: '5인승 전기 SUV를 6개월만 이용하고, 끝나는 달에 맞춰 반납을 예약하면 됩니다.',
    tags: ['가족용 SUV', '기간 선택'],
  },
]

export const PROCESS_STEPS = [
  {
    step: '01',
    title: '차량 · 기간 선택',
    desc: '원하는 차량과 이용 기간(3~36개월)을 고르고 온라인 신청서를 남깁니다.',
  },
  {
    step: '02',
    title: '전용 매니저 배정',
    desc: '영업일 1일 내 전용 매니저가 배정되어 요금·결제 방법·제출 서류를 한 번에 안내합니다.',
  },
  {
    step: '03',
    title: '계약 · 결제',
    desc: '전자계약 서명 후 보증금(1개월분)과 첫 달 구독료를 결제합니다. 사업자·법인은 세금계산서를 발행해 드립니다.',
  },
  {
    step: '04',
    title: '차량 준비 · 점검표',
    desc: '세차·점검을 마친 차량의 실차 상태 점검표를 공유하고 보험 가입을 안내합니다.',
  },
  {
    step: '05',
    title: '전용 매니저 탁송',
    desc: '수도권은 원하는 날짜에 무료 탁송. 인수 시 차량 상태를 함께 확인합니다.',
  },
  {
    step: '06',
    title: '반납 · 교체',
    desc: '3개월 이후에는 위약금 없이 언제든 반납하거나 다른 차량으로 교체할 수 있습니다.',
  },
]

export const FAQS = [
  {
    q: '개인도 구독할 수 있나요?',
    a: '네. 개인, 개인사업자, 법인 모두 같은 조건으로 이용할 수 있습니다. 사업자·법인은 세금계산서 발행과 비용처리 안내를 함께 받으실 수 있고, 개인은 별도 서류 없이 간편하게 신청하시면 됩니다.',
  },
  {
    q: 'EV:ON 차량은 모두 전기차인가요?',
    a: '네. EV:ON은 100% 전기차 구독 서비스입니다. 테슬라 Model Y 3대만 운영하며, 내연기관·하이브리드 차량은 취급하지 않습니다.',
  },
  {
    q: '사업자·법인 세금계산서 발행과 비용처리가 되나요?',
    a: '네. 개인사업자와 법인 고객은 매월 구독료에 대한 세금계산서를 발행해 드립니다. 차량 성격과 업종에 따른 비용처리 기준은 전용 매니저가 상담 과정에서 안내해 드립니다. 개인 고객은 별도 세금계산서 없이 이용하실 수 있습니다.',
  },
  {
    q: '표시된 요금에 부가세가 포함되어 있나요?',
    a: '네. 사이트에 표시된 월 구독료는 모두 부가세 포함 금액입니다. 사업자·법인은 매월 발행되는 세금계산서로 공급가액과 부가세를 확인하실 수 있습니다.',
  },
  {
    q: '1년에 얼마나 탈 수 있나요?',
    a: `기본은 ${BASE_LABEL}입니다. ${PLAN_RANGE_LABEL} 중에서 고를 수 있고, 고른 거리에 따라 월 구독료가 달라집니다. 차량 상세 페이지에서 거리별 요금을 바로 확인하세요.`,
  },
  {
    q: '전기차 충전은 어떻게 하나요?',
    a: '충전은 고객님이 직접 하시며, 충전 요금은 월 구독료에 포함되지 않습니다. 완속·급속 충전 방법과 충전 카드 안내는 전용 매니저가 상담 단계에서 도와드립니다.',
  },
  {
    q: '3개월 이후 자유 반납은 어떻게 되나요?',
    a: '최소 이용 기간은 3개월이며, 3개월이 지나면 위약금 없이 언제든 반납을 신청할 수 있습니다. 반납일 기준으로 한 달 전에 예약하면 원하는 날짜에 수거해 드립니다.',
  },
  {
    q: '보증금은 얼마인가요?',
    a: '보증금은 월 구독료 1개월분입니다. 차량 인수 전에 납부하고, 반납 후 차량 상태 확인을 거쳐 정산 · 환급해 드립니다.',
  },
  {
    q: '배송비는 얼마인가요?',
    a: '수도권(서울 · 경기 · 인천)은 무료 배송입니다. 그 외 지방은 배송 지역에 따라 상담 후 협의합니다.',
  },
  {
    q: '보험과 사고 처리는 어떻게 되나요?',
    a: '종합보험(자차 · 대인 · 대물 · 자손)은 고객님이 직접 가입하시며, 월 구독료에 보험료는 포함되지 않습니다. 운전자는 만 26세 이상이어야 하고 자기부담금은 30만 원이 기준이며, 사고 시 매니저가 수리와 대차를 안내해 드립니다.',
  },
  {
    q: '자동차세 · 정기점검 · 소모품은 누가 부담하나요?',
    a: '자동차세, 정기점검, 소모품 교체, 고장 수리, 정비 공임이 모두 구독료에 포함됩니다. 전기차라 엔진오일 교체도 없어, 이용자가 따로 챙길 유지비는 충전 비용뿐입니다.',
  },
  {
    q: '이용 중에 다른 차로 바꿀 수 있나요?',
    a: '3개월 이후에는 언제든 다른 차량으로 교체할 수 있습니다. 남은 기간과 요금 차이는 상담을 통해 정산해 드립니다.',
  },
  {
    q: '신청하면 언제 연락이 오나요?',
    a: '영업일 기준 1일 이내에 담당 매니저가 등록하신 휴대폰 번호로 연락드립니다.',
  },
]

export const DETAIL_FAQS = [
  {
    q: '1회 충전 주행거리는 어떤 기준인가요?',
    a: '국내 인증을 받은 상온 기준 주행거리입니다. 같은 모델도 연식과 휠 크기에 따라 인증값이 다르며, 실제 주행거리는 기온 · 속도 · 냉난방 · 배터리 상태에 따라 달라집니다. 특히 겨울에는 줄어듭니다.',
  },
  {
    q: '이 차량은 언제 받을 수 있나요?',
    a: '결제 완료 후 영업일 기준 3~7일 내에 원하는 날짜로 배송됩니다. 상세 페이지 하단에 표시된 배송 시작일부터 지정할 수 있으며, 배송 날짜는 신청서에서 변경할 수 있습니다.',
  },
  {
    q: '표시된 사진과 실제 차량이 같나요?',
    a: '차량 사진은 모두 같은 모델의 실차 사진이지만, 구독하실 바로 그 차량의 사진은 아닙니다. 첫 화면과 차량 카드의 주행 영상은 AI로 제작한 예시이며 색상 등이 다를 수 있습니다. 실제 차량의 연식 · 주행거리 · 색상 · 옵션은 상담 시 확정되며, 계약 전 해당 차량의 사진과 상태 점검표를 제공합니다.',
  },
  {
    q: '약정한 거리보다 많이 타면 어떻게 되나요?',
    a: `넘긴 거리에 1km당 ${EXCESS_PER_KM}원(부가세 포함)이 추가되며 반납할 때 정산합니다. 1년보다 짧게 이용하면 약정 거리도 이용 기간에 맞춰 계산합니다. 많이 탈 예정이라면 처음부터 약정 거리를 늘려 두는 편이 유리합니다.`,
  },
  {
    q: '3개월 이후 반납하면 위약금이 있나요?',
    a: '없습니다. 최소 이용 기간 3개월을 채우면 이후 반납 시점과 관계없이 위약금 없이 반납할 수 있고, 보증금은 차량 상태 확인 후 정산됩니다.',
  },
  {
    q: '운전자 연령 조건이나 보험 조건이 있나요?',
    a: '종합보험(자차 · 대인 · 대물 · 자손)은 고객님이 직접 가입하시며, 월 구독료에 보험료는 포함되지 않습니다. 운전자는 만 26세 이상이어야 하며, 자기부담금은 30만 원 기준입니다(보험사에 따라 다를 수 있습니다).',
  },
]

export const COST_ROWS = [
  { item: '자동차세', direct: '연 40만 원대', note: '차량별 상이', included: true },
  { item: '정기점검', direct: '연 20~30만 원', note: '주행거리별 1~2회', included: true },
  { item: '소모품 교체', direct: '연 40~60만 원', note: '타이어 · 브레이크 · 와이퍼', included: true },
  { item: '고장 수리', direct: '건당 30만 원~', note: '보증 기간 이후', included: true },
  { item: '정비 공임', direct: '별도 부담', note: '정비소 공임표 기준', included: true },
  { item: '보험료', direct: '연 120~200만 원', note: '고객 직접 가입(별도) · 운전자 이력에 따라 상이', included: false },
  { item: '배송비', direct: '별도 부담', note: '지역별 상이', included: true },
]
