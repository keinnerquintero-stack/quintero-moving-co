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

export function Account() {
  const { user } = useAuth()
  const inquiries = useApi('/api/inquiries')
  const bookings = useApi('/api/bookings')
  const upcoming = (bookings.data?.bookings ?? []).filter((b) => ['requested', 'confirmed'].includes(b.status))

  return (
    <div className="wrap page">
      <div className="request-head">
        <h1>My moves</h1>
        <Link className="btn btn-primary" to="/quote">Request a new quote</Link>
      </div>
      <p className="lede">Hi {user.name.split(' ')[0]}. Here is everything you have requested and booked.</p>

      <section className="section-tight">
        <h2>Upcoming moves</h2>
        {upcoming.length === 0
          ? <p className="empty">No moves booked yet. Accept a quote to reserve your date.</p>
          : <ul className="card-list">{upcoming.map((b) => (
              <li key={b._id}>
                <Link to={`/account/requests/${b.inquiry._id}`} className="row-link">
                  <span><strong>{formatDay(b.moveDate)}</strong><br />{b.inquiry.pickup.city}, {b.inquiry.pickup.state} to {b.inquiry.destination.city}, {b.inquiry.destination.state}</span>
                  <span>{formatMoney(b.total)} <StatusBadge status={b.status} /></span>
                </Link>
              </li>))}
            </ul>}
      </section>

      <section className="section-tight">
        <h2>Quote requests</h2>
        {inquiries.loading && <p className="loading" role="status">Loading…</p>}
        {inquiries.data?.inquiries.length === 0 && <p className="empty">You have not requested a quote yet. <Link to="/quote">Start one now</Link>.</p>}
        <ul className="card-list">
          {inquiries.data?.inquiries.map((i) => (
            <li key={i._id}>
              <Link to={`/account/requests/${i._id}`} className="row-link">
                <span><strong>{i.referenceCode}</strong><br />{i.pickup.city}, {i.pickup.state} to {i.destination.city}, {i.destination.state} on {formatDay(i.preferredDate)}</span>
                <StatusBadge status={i.status} />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <Profile />
    </div>
  )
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
    <section className="section-tight">
      <h2>Contact details</h2>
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
    <div className="wrap page narrow">
      <p><Link to="/account">Back to my moves</Link></p>
      {loading && !data && <p className="loading" role="status">Loading…</p>}
      {error && <div className="alert alert-error" role="alert">{error.message}</div>}
      {data && <RequestView bundle={data} onChange={reload} />}
    </div>
  )
}
