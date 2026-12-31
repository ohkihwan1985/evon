import { Link, NavLink } from 'react-router-dom'
import { IconDoc, IconHeart, LogoMark, Wordmark } from './Icons.jsx'
import { useApplications, useWishlist } from '../lib/store.js'
import { cn } from '../lib/format.js'

function Count({ n, testId }) {
  return n ? <span data-testid={testId} className="font-semibold text-brand tabular">{n > 99 ? '99+' : n}</span> : null
}

const MENU = [['/#catalog', '차량'], ['/#process', '이용 방법'], ['/#terms', '구독 조건'], ['/#faq', '자주 묻는 질문']]

export default function Header({ onContact }) {
  const wishes = useWishlist().length
  const active = useApplications().filter((a) => a.status === '접수 완료').length
  const item = ({ isActive }) => cn('inline-flex h-11 items-center gap-1.5 whitespace-nowrap px-2 text-[15px] font-medium hover:text-brand', isActive && 'text-brand')
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white">
      <div className="mx-auto flex h-14 max-w-[1240px] items-center gap-6 px-4 sm:px-6">
        <Link to="/" className="flex h-11 shrink-0 items-center gap-2" aria-label="EV:ON 홈"><LogoMark className="size-7" /><Wordmark className="text-xl font-bold" /></Link>
        <nav aria-label="주요 메뉴" className="hidden items-center gap-5 md:flex">{MENU.map(([to, l]) => <Link key={to} to={to} className="text-[15px] text-ink-soft hover:text-ink">{l}</Link>)}</nav>
        <div className="ml-auto flex items-center sm:gap-2">
          <NavLink to="/wishlist" className={item} data-testid="nav-wishlist"><IconHeart className="hidden size-[18px] sm:block" />찜<Count n={wishes} testId="wishlist-count" /></NavLink>
          <NavLink to="/applications" className={item} data-testid="nav-applications"><IconDoc className="hidden size-[18px] sm:block" />내 신청<Count n={active} testId="applications-count" /></NavLink>
          <button type="button" onClick={() => onContact()} data-testid="nav-contact" className="ml-1 h-9 rounded-lg bg-ink px-3.5 text-[15px] font-semibold text-white hover:bg-ink-2">문의</button>
        </div>
      </div>
    </header>
  )
}
