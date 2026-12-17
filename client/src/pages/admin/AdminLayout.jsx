import DashboardLayout from '../../components/DashboardLayout.jsx'

const LINKS = [
  ['/admin', 'Overview', true],
  ['/admin/requests', 'Quote requests'],
  ['/admin/bookings', 'Bookings'],
  ['/admin/calendar', 'Moving dates'],
  ['/admin/areas', 'Service areas'],
  ['/admin/customers', 'Customers'],
  ['/admin/services', 'Services'],
]

export default function AdminLayout() {
  return <DashboardLayout label="Admin dashboard" links={LINKS} />
}
