import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { useApi } from '../../lib/useApi.js'
import { api } from '../../lib/api.js'
import StatusBadge from '../../components/StatusBadge.jsx'
import Estimate from '../../components/Estimate.jsx'
import { Field, FormError, PhoneField } from '../../components/Field.jsx'
import { displayPhone } from '../../lib/phone.js'
import { addressLine, formatDay, formatMoney, SPECIAL_ITEMS } from '../../lib/format.js'

export default function RequestDetail() {
  const { id } = useParams()
  const { data, error, reload } = useApi(`/api/inquiries/${id}`)
  if (error) return <div className="alert alert-error" role="alert">{error.message}</div>
  if (!data) return <p className="loading" role="status">Loading…</p>
  const { inquiry, quote, booking } = data

  return (
    <>
      <p><Link to="/admin/requests">All requests</Link></p>
      <div className="request-head">
        <div>
          <h1>{inquiry.referenceCode}</h1>
          <p className="hint">Received {new Date(inquiry.createdAt).toLocaleString()} {inquiry.customer ? 'from a registered customer' : 'from a guest'}</p>
        </div>
        <StatusBadge status={inquiry.status} />
      </div>
      <div className="split admin-split">
        <div className="stack">
          <section className="panel">
            <h2>Move details</h2>
            <dl className="details">
              <dt>From</dt><dd>{addressLine(inquiry.pickup)}</dd>
              <dt>To</dt><dd>{addressLine(inquiry.destination)}</dd>
              <dt>Preferred date</dt><dd>{formatDay(inquiry.preferredDate)}</dd>
              <dt>Service</dt><dd>{inquiry.service?.name}</dd>
              <dt>Special items</dt><dd>{inquiry.specialItems.length ? inquiry.specialItems.map((i) => SPECIAL_ITEMS[i]).join(', ') : 'None'}</dd>
              {inquiry.notes && <><dt>Notes</dt><dd>{inquiry.notes}</dd></>}
              <dt>Instant estimate</dt><dd>{formatMoney(inquiry.estimate?.total)}</dd>
            </dl>
          </section>
          <ContactEditor inquiry={inquiry} onSaved={reload} />
        </div>
        <div className="stack">
          {inquiry.status === 'new' && <QuoteBuilder inquiry={inquiry} onSent={reload} />}
          {quote && (
            <section className="panel">
              <h2>Quote <StatusBadge status={quote.status} /></h2>
              <Estimate lineItems={quote.lineItems} total={quote.total} />
              <p>For {formatDay(quote.moveDate)}, valid until {formatDay(quote.validUntil)}.</p>
              {quote.message && <blockquote className="note">{quote.message}</blockquote>}
            </section>
          )}
          {booking && (
            <section className="panel">
              <h2>Booking <StatusBadge status={booking.status} /></h2>
              <p>Moving on {formatDay(booking.moveDate)}. <Link to="/admin/bookings">Manage in bookings</Link></p>
            </section>
          )}
        </div>
      </div>
    </>
  )
}

function ContactEditor({ inquiry, onSaved }) {
  const [form, setForm] = useState({ ...inquiry.contact, phone: displayPhone(inquiry.contact.phone), rooms: inquiry.rooms, boxes: inquiry.boxes })
  const [errors, setErrors] = useState({})
  const [error, setError] = useState('')
  const [msg, setMsg] = useState('')
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  async function save(e) {
    e.preventDefault()
    setErrors({}); setError(''); setMsg('')
    try {
      await api.patch(`/api/inquiries/${inquiry._id}`, {
        contact: { name: form.name, email: form.email, phone: form.phone }, rooms: form.rooms, boxes: form.boxes,
      })
      setMsg('Contact and size saved.')
      onSaved()
    } catch (err) {
      setErrors(err.fields ?? {}); setError(err.message)
    }
  }

  return (
    <form className="panel stack" onSubmit={save} noValidate>
      <h2>Contact and size</h2>
      <FormError error={error} />
      {msg && <div className="alert alert-ok" role="status">{msg}</div>}
      <Field label="Name" value={form.name} onChange={set('name')} error={errors['contact.name']} />
      <div className="row-2">
        <Field label="Email" type="email" value={form.email} onChange={set('email')} error={errors['contact.email']} />
        <PhoneField label="Phone" value={form.phone} onChange={(v) => setForm({ ...form, phone: v })} error={errors['contact.phone']} />
      </div>
      <div className="row-2">
        <Field label="Rooms" type="number" min={1} max={15} value={form.rooms} onChange={set('rooms')} error={errors.rooms} />
        <Field label="Boxes" type="number" min={0} max={1000} value={form.boxes} onChange={set('boxes')} error={errors.boxes} />
      </div>
      <button className="btn btn-secondary">Save changes</button>
    </form>
  )
}

function QuoteBuilder({ inquiry, onSent }) {
  const [items, setItems] = useState(() => inquiry.estimate.lineItems.map(({ label, amount }) => ({ label, amount })))
  const [moveDate, setMoveDate] = useState(inquiry.preferredDate)
  const [validDays, setValidDays] = useState(14)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const total = items.reduce((s, i) => s + (Number(i.amount) || 0), 0)
  const update = (idx, key, value) => setItems(items.map((it, i) => (i === idx ? { ...it, [key]: value } : it)))

  async function send(e) {
    e.preventDefault()
    setBusy(true); setError('')
    try {
      await api.post(`/api/inquiries/${inquiry._id}/quote`, {
        lineItems: items.map((i) => ({ label: i.label, amount: Number(i.amount) })), moveDate, validDays: Number(validDays), message: message || undefined,
      })
      onSent()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <form className="panel stack" onSubmit={send}>
      <h2>Send a quote</h2>
      <p className="hint">Prefilled from the instant estimate. Adjust any line before sending.</p>
      <FormError error={error} />
      <table className="data line-items">
        <thead><tr><th>Line</th><th>Amount ($)</th><th><span className="sr-only">Remove</span></th></tr></thead>
        <tbody>
          {items.map((it, i) => (
            <tr key={i}>
              <td><input aria-label={`Line ${i + 1} label`} value={it.label} onChange={(e) => update(i, 'label', e.target.value)} required /></td>
              <td><input aria-label={`Line ${i + 1} amount`} type="number" min={0} step="1" value={it.amount} onChange={(e) => update(i, 'amount', e.target.value)} required /></td>
              <td><button type="button" className="link-button" onClick={() => setItems(items.filter((_, j) => j !== i))}>Remove</button></td>
            </tr>
          ))}
        </tbody>
        <tfoot><tr><th>Total</th><td>{formatMoney(total)}</td><td /></tr></tfoot>
      </table>
      <button type="button" className="link-button" onClick={() => setItems([...items, { label: '', amount: 0 }])}>Add a line</button>
      <div className="row-2">
        <Field label="Move date" type="date" value={moveDate} onChange={(e) => setMoveDate(e.target.value)} required />
        <Field label="Valid for (days)" type="number" min={1} max={60} value={validDays} onChange={(e) => setValidDays(e.target.value)} />
      </div>
      <Field label="Note to the customer" as="textarea" rows={3} maxLength={1000} value={message} onChange={(e) => setMessage(e.target.value)} />
      <button className="btn btn-primary" disabled={busy || items.length === 0}>{busy ? 'Sending…' : `Send quote for ${formatMoney(total)}`}</button>
    </form>
  )
}
