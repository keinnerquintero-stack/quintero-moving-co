import { Link } from 'react-router'
import { useApi } from '../../lib/useApi.js'
import StatusBadge from '../../components/StatusBadge.jsx'
import { formatDay } from '../../lib/format.js'

export default function Overview() {
  const { data, error } = useApi('/api/admin/summary')
  if (error) return <div className="alert alert-error" role="alert">{error.message}</div>
  if (!data) return <p className="loading" role="status">Loading…</p>
  const tiles = [
    ['New requests to quote', data.newInquiries, '/admin/requests?status=new'],
    ['Quotes awaiting customers', data.pendingQuotes, '/admin/requests?status=quoted'],
    ['Bookings to confirm', data.requestedBookings, '/admin/bookings?status=requested'],
    ['Registered customers', data.customers, '/admin/customers'],
  ]
  return (
    <>
      <h1>Overview</h1>
      <div className="counts">
        {tiles.map(([label, n, to]) => (
          <Link key={label} to={to} className="count"><strong>{n}</strong><span>{label}</span></Link>
        ))}
      </div>
      <h2>Next 14 days</h2>
      {data.upcoming.length === 0 ? <p className="empty">No moves scheduled in the next two weeks.</p> : (
        <table className="data">
          <thead><tr><th>Date</th><th>Customer</th><th>Route</th><th>Status</th></tr></thead>
          <tbody>
            {data.upcoming.map((b) => (
              <tr key={b._id}>
                <td>{formatDay(b.moveDate)}</td>
                <td>{b.inquiry.contact.name}</td>
                <td>{b.inquiry.pickup.city}, {b.inquiry.pickup.state} to {b.inquiry.destination.city}, {b.inquiry.destination.state}</td>
                <td><StatusBadge status={b.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  )
}
