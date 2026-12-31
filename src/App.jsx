import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Route, Routes, useLocation, useNavigationType } from 'react-router-dom'
import Header from './components/Header.jsx'
import Footer from './components/Footer.jsx'
import ContactModal from './components/ContactModal.jsx'
import HomePage from './pages/HomePage.jsx'
import CarDetailPage from './pages/CarDetailPage.jsx'
import WishlistPage from './pages/WishlistPage.jsx'
import ApplicationsPage from './pages/ApplicationsPage.jsx'
import TermsPage from './pages/TermsPage.jsx'
import PrivacyPage from './pages/PrivacyPage.jsx'
import PolicyPage from './pages/PolicyPage.jsx'
import CreditsPage from './pages/CreditsPage.jsx'
import NotFoundPage from './pages/NotFoundPage.jsx'

const positions = new Map()

/** 새 화면은 맨 위에서, 뒤로 가기는 보던 자리에서 시작합니다. 검색 조건만 바뀌면 움직이지 않습니다. */
function ScrollManager() {
  const location = useLocation()
  const type = useNavigationType()
  const last = useRef({})

  useEffect(() => {
    window.history.scrollRestoration = 'manual'
    const save = () => positions.set(last.current.key, window.scrollY)
    window.addEventListener('scroll', save, { passive: true })
    return () => window.removeEventListener('scroll', save)
  }, [])

  useLayoutEffect(() => {
    const before = last.current
    last.current = location
    if (type === 'REPLACE' && before.pathname === location.pathname && before.hash === location.hash) {
      positions.set(location.key, window.scrollY)
      return
    }
    if (type === 'POP' && positions.has(location.key)) {
      window.scrollTo({ top: positions.get(location.key), behavior: 'instant' })
      return
    }
    const el = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)))
    if (el) el.scrollIntoView({ behavior: 'instant', block: 'start' })
    else window.scrollTo({ top: 0, behavior: 'instant' })
  }, [location, type])

  return null
}

export default function App() {
  const [contact, setContact] = useState(null)
  const openContact = useCallback((message = '') => setContact({ message }), [])
  const closeContact = useCallback(() => setContact(null), [])

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Header onContact={openContact} />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage onContact={openContact} />} />
          <Route path="/cars/:id" element={<CarDetailPage onContact={openContact} />} />
          <Route path="/wishlist" element={<WishlistPage />} />
          <Route path="/applications" element={<ApplicationsPage />} />
          <Route path="/terms" element={<TermsPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="/policy" element={<PolicyPage />} />
          <Route path="/credits" element={<CreditsPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
      <Footer />
      <ScrollManager />
      <ContactModal open={!!contact} message={contact?.message} onClose={closeContact} />
    </div>
  )
}
