import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { useApi } from '../../lib/useApi.js'
import { api } from '../../lib/api.js'
import { displayPhone } from '../../lib/phone.js'
import StatusBadge from '../../components/StatusBadge.jsx'
import { formatDay, formatMoney } from '../../lib/format.js'

const FILTERS = [['', 'All'], ['requested', 'To confirm'], ['confirmed', 'Confirmed'], ['completed', 'Completed'], ['cancelled', 'Cancelled']]
const NEXT = { requested: ['confirmed', 'cancelled'], confirmed: ['completed', 'cancelled'] }
const ACTION_LABEL = { confirmed: 'Confirm', completed: 'Mark completed', cancelled: 'Cancel' }

export default function Bookings() {
  const [params, setParams] = useSearchParams()
  const status = params.get('status') ?? ''
  const { data, error, loading, reload } = useApi(`/api/bookings${status ? `?status=${status}` : ''}`)
  const [msg, setMsg] = useState('')
  const [actionError, setActionError] = useState('')

  async function setStatus(b, next) {
    if (next === 'cancelled' && !window.confirm(`Cancel the move on ${formatDay(b.moveDate)} for ${b.inquiry.contact.name}?`)) return
    setMsg(''); setActionError('')
    try {
      await api.patch(`/api/bookings/${b._id}`, { status: next })
      setMsg(`Booking ${b.referenceCode} ${next}.`)
      reload()
    } catch (err) {
      setActionError(err.message)
    }
  }

  return (
    <>
      <h1>Bookings</h1>
      <div className="segmented" role="group" aria-label="Filter by status">
        {FILTERS.map(([v, label]) => (
          <button key={v} aria-pressed={status === v} onClick={() => setParams(v ? { status: v } : {})}>{label}</button>
        ))}
      </div>
      {msg && <div className="alert alert-ok" role="status">{msg}</div>}
      {(error || actionError) && <div className="alert alert-error" role="alert">{actionError || error.message}</div>}
      {loading && <p className="loading" role="status">Loading…</p>}
      {data?.bookings.length === 0 && <p className="empty">No bookings in this view.</p>}
      {data?.bookings.length > 0 && (
        <table className="data">
          <thead><tr><th>Date</th><th>Reference</th><th>Customer</th><th>Route</th><th>Total</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            {data.bookings.map((b) => (
              <tr key={b._id}>
                <td>{formatDay(b.moveDate)}</td>
                <td>{b.referenceCode}</td>
                <td>{b.inquiry.contact.name}<br /><span className="hint">{displayPhone(b.inquiry.contact.phone)}</span></td>
                <td>{b.inquiry.pickup.city}, {b.inquiry.pickup.state} to {b.inquiry.destination.city}, {b.inquiry.destination.state}</td>
                <td>{formatMoney(b.total)}</td>
                <td><StatusBadge status={b.status} /></td>
                <td className="row-actions">
                  {(NEXT[b.status] ?? []).map((n) => (
                    <button key={n} className={n === 'cancelled' ? 'btn btn-small btn-danger' : 'btn btn-small btn-primary'} onClick={() => setStatus(b, n)}>{ACTION_LABEL[n]}</button>
                  ))}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  )
}
