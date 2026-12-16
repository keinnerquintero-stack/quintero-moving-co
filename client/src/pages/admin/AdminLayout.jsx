import { NavLink, Outlet } from 'react-router'

export default function AdminLayout() {
  return (
    <div className="wrap admin">
      <nav className="admin-nav" aria-label="Admin">
        <NavLink end to="/admin">Overview</NavLink>
        <NavLink to="/admin/requests">Quote requests</NavLink>
        <NavLink to="/admin/bookings">Bookings</NavLink>
        <NavLink to="/admin/calendar">Moving dates</NavLink>
        <NavLink to="/admin/areas">Service areas</NavLink>
        <NavLink to="/admin/customers">Customers</NavLink>
        <NavLink to="/admin/services">Services</NavLink>
      </nav>
      <div className="admin-main"><Outlet /></div>
    </div>
  )
}
