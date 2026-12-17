import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router'
import { useAuth } from '../lib/auth.jsx'
import Logo from './Logo.jsx'
import QuotePopup from './QuotePopup.jsx'
import BackToTop from './BackToTop.jsx'
import { useScrollReveal } from '../lib/useScrollReveal.js'

const YEAR = new Date().getFullYear()

export default function Layout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  const [lastPath, setLastPath] = useState(pathname)
  if (pathname !== lastPath) { setLastPath(pathname); setOpen(false) }
  const [scrolled, setScrolled] = useState(false)
  useScrollReveal(pathname)
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  async function signOut() {
    await logout()
    navigate('/')
  }

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <div className="top-bar">
        <div className="wrap top-bar-row">
          <span className="top-bar-rating"><span className="stars" aria-hidden="true">★★★★★</span> 4.9 from 1,200+ reviews · Free estimates · Licensed and insured</span>
          <span className="top-bar-contact">Mon to Sat, 7 AM to 7 PM · <a href="tel:+18005550188">+1 (800) 555-0188</a></span>
        </div>
      </div>
      <header className={scrolled ? 'site-header scrolled' : 'site-header'}>
        <div className="wrap header-row">
          <Link to="/" className="brand" aria-label="Quintero Moving Co. home"><Logo /></Link>
          <button className="menu-toggle" aria-expanded={open} aria-controls="site-nav" onClick={() => setOpen(!open)}>
            {open ? 'Close' : 'Menu'}
          </button>
          <nav id="site-nav" className={open ? 'site-nav open' : 'site-nav'} aria-label="Main">
            <NavLink to="/services">Services and pricing</NavLink>
            <NavLink to="/areas">Where we move</NavLink>
            <NavLink to="/status">Check a request</NavLink>
            {user?.role === 'admin' && <NavLink to="/admin">Dashboard</NavLink>}
            {user?.role === 'customer' && <NavLink to="/account">Dashboard</NavLink>}
            {user
              ? <button className="link-button" onClick={signOut}>Sign out</button>
              : <NavLink to="/login">Sign in</NavLink>}
            <Link to="/quote" className="btn btn-primary nav-cta">Get a quote</Link>
          </nav>
        </div>
      </header>
      <main id="main"><div key={pathname} className="page-enter"><Outlet /></div></main>
      <footer className="site-footer">
        <div className="wrap footer-row">
          <div>
            <Logo small onDark />
            <p>Licensed interstate mover serving all 50 states.</p>
          </div>
          <div>
            <p><strong>Call us</strong><br /><a href="tel:+18005550188">+1 (800) 555-0188</a></p>
            <p><strong>Office hours</strong><br />Mon to Sat, 7 AM to 7 PM</p>
          </div>
          <p className="fine">© {YEAR} Quintero Moving Co. A course portfolio project; reviews, ratings and license numbers are sample content.<br />U.S. DOT No. 0000000 · MC No. 000000</p>
        </div>
      </footer>
      <div className="mobile-cta" aria-label="Quick actions">
        <a href="tel:+18005550188" className="btn btn-secondary">Call</a>
        <Link to="/quote" className="btn btn-primary">Free quote</Link>
      </div>
      <QuotePopup />
      <BackToTop />
    </>
  )
}
