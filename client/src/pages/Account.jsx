import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { useApi } from '../lib/useApi.js'
import { api } from '../lib/api.js'
import { useAuth } from '../lib/auth.jsx'
import StatusBadge from '../components/StatusBadge.jsx'
import RequestView from '../components/RequestView.jsx'
import { Field, FormError, PhoneField } from '../components/Field.jsx'
import { displayPhone } from '../lib/phone.js'
import { formatDay, formatMoney } from '../lib/format.js'
import DashboardLayout from '../components/DashboardLayout.jsx'

const LINKS = [
  ['/account', 'Overview', true],
  ['/account/requests', 'My quote requests'],
  ['/account/moves', 'My moves'],
  ['/account/profile', 'Profile'],
]

export function AccountLayout() {
  return (
    <DashboardLayout label="My dashboard" links={LINKS}
      footer={<Link className="btn btn-primary nav-quote" to="/quote">Request a quote</Link>} />
  )
}

const route = (i) => `${i.pickup.city}, ${i.pickup.state} to ${i.destination.city}, ${i.destination.state}`

export function Account() {
  const { user } = useAuth()
  const inquiries = useApi('/api/inquiries')
  const bookings = useApi('/api/bookings')
  const reqs = inquiries.data?.inquiries ?? []
  const moves = bookings.data?.bookings ?? []
  const upcoming = moves.filter((b) => ['requested', 'confirmed'].includes(b.status)).sort((a, b) => a.moveDate.localeCompare(b.moveDate))
  const tiles = [
    ['Open quote requests', reqs.filter((i) => ['new', 'quoted'].includes(i.status)).length, '/account/requests'],
    ['Quotes to review', reqs.filter((i) => i.status === 'quoted').length, '/account/requests'],
    ['Upcoming moves', upcoming.length, '/account/moves'],
    ['Completed moves', moves.filter((b) => b.status === 'completed').length, '/account/moves'],
  ]
  const next = upcoming[0]

  return (
    <>
      <h1>Overview</h1>
      <p className="dash-welcome">Hi {user.name.split(' ')[0]}, here is where every move stands.</p>
      <div className="counts">
        {tiles.map(([label, n, to]) => (
          <Link key={label} to={to} className="count"><strong>{n}</strong><span>{label}</span></Link>
        ))}
      </div>

      <h2>Your next move</h2>
      {next ? (
        <Link to={`/account/requests/${next.inquiry._id}`} className="next-move panel">
          <span className="next-date">{formatDay(next.moveDate)}</span>
          <span>{route(next.inquiry)}</span>
          <span className="next-meta">{formatMoney(next.total)} <StatusBadge status={next.status} /></span>
        </Link>
      ) : <p className="empty">No moves booked yet. Accept a quote to reserve your date.</p>}

      <h2 className="dash-h2">Recent quote requests</h2>
      <RequestTable rows={reqs.slice(0, 5)} loading={inquiries.loading} />
    </>
  )
}

function RequestTable({ rows, loading }) {
  if (loading) return <p className="loading" role="status">Loading…</p>
  if (!rows.length) return <p className="empty">You have not requested a quote yet. <Link to="/quote">Start one now</Link>.</p>
  return (
    <table className="data">
      <thead><tr><th>Reference</th><th>Route</th><th>Preferred date</th><th>Status</th></tr></thead>
      <tbody>
        {rows.map((i) => (
          <tr key={i._id}>
            <td><Link to={`/account/requests/${i._id}`}>{i.referenceCode}</Link></td>
            <td>{route(i)}</td>
            <td>{formatDay(i.preferredDate)}</td>
            <td><StatusBadge status={i.status} /></td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

export function AccountRequests() {
  const { data, loading, error } = useApi('/api/inquiries')
  return (
    <>
      <h1>My quote requests</h1>
      {error && <div className="alert alert-error" role="alert">{error.message}</div>}
      <RequestTable rows={data?.inquiries ?? []} loading={loading} />
    </>
  )
}

export function AccountMoves() {
  const { data, loading, error } = useApi('/api/bookings')
  const rows = (data?.bookings ?? []).slice().sort((a, b) => b.moveDate.localeCompare(a.moveDate))
  return (
    <>
      <h1>My moves</h1>
      {error && <div className="alert alert-error" role="alert">{error.message}</div>}
      {loading ? <p className="loading" role="status">Loading…</p> : !rows.length
        ? <p className="empty">No moves booked yet. Accept a quote to reserve your date.</p>
        : (
          <table className="data">
            <thead><tr><th>Move date</th><th>Reference</th><th>Route</th><th>Total</th><th>Status</th></tr></thead>
            <tbody>
              {rows.map((b) => (
                <tr key={b._id}>
                  <td>{formatDay(b.moveDate)}</td>
                  <td><Link to={`/account/requests/${b.inquiry._id}`}>{b.inquiry.referenceCode}</Link></td>
                  <td>{route(b.inquiry)}</td>
                  <td>{formatMoney(b.total)}</td>
                  <td><StatusBadge status={b.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
    </>
  )
}

export function AccountProfile() {
  return (<><h1>Profile</h1><Profile /></>)
}

function Profile() {
  const { user, setUser } = useAuth()
  const [form, setForm] = useState({ name: user.name, phone: displayPhone(user.phone) })
  const [errors, setErrors] = useState({})
  const [msg, setMsg] = useState('')
  const [error, setError] = useState('')

  async function save(e) {
    e.preventDefault()
    setMsg(''); setError(''); setErrors({})
    try {
      const d = await api.patch('/api/account', { name: form.name, ...(form.phone && { phone: form.phone }) })
      setUser(d.user)
      setMsg('Contact details saved.')
    } catch (err) {
      setErrors(err.fields ?? {}); setError(err.message)
    }
  }

  return (
    <section>
      <form className="stack panel narrow-form" onSubmit={save} noValidate>
        <FormError error={error} />
        {msg && <div className="alert alert-ok" role="status">{msg}</div>}
        <Field label="Full name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} error={errors.name} />
        <PhoneField label="Phone" value={form.phone} onChange={(v) => setForm({ ...form, phone: v })} error={errors.phone} />
        <p className="hint">Email: {user.email}</p>
        <button className="btn btn-secondary">Save details</button>
      </form>
    </section>
  )
}

export function AccountRequest() {
  const { id } = useParams()
  const { data, error, loading, reload } = useApi(`/api/inquiries/${id}`)
  return (
    <div className="narrow">
      <p><Link to="/account/requests">Back to my quote requests</Link></p>
      {loading && !data && <p className="loading" role="status">Loading…</p>}
      {error && <div className="alert alert-error" role="alert">{error.message}</div>}
      {data && <RequestView bundle={data} onChange={reload} />}
    </div>
  )
}
