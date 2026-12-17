import { NavLink, Outlet } from 'react-router'

// Shared dashboard shell for customers and admins: a sidebar of sections
// and the current section beside it.
export default function DashboardLayout({ label, links, footer }) {
  return (
    <div className="wrap admin dashboard">
      <nav className="admin-nav" aria-label={label}>
        {links.map(([to, text, end]) => <NavLink key={to} end={end} to={to}>{text}</NavLink>)}
        {footer}
      </nav>
      <div className="admin-main"><Outlet /></div>
    </div>
  )
}
