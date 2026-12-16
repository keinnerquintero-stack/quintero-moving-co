import { useState } from 'react'
import { api } from '../lib/api.js'
import { addressLine, addDays, formatDay, formatMoney, todayLocal, SPECIAL_ITEMS } from '../lib/format.js'
import StatusBadge from './StatusBadge.jsx'
import Estimate from './Estimate.jsx'
import { FormError } from './Field.jsx'
import { displayPhone } from '../lib/phone.js'

// Customer-facing view of one request, used by guests (with proof) and
// signed-in customers. `onChange` reloads the data after an action.
export default function RequestView({ bundle, proof = {}, onChange }) {
  const { inquiry, quote, booking } = bundle
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)
  const [newDate, setNewDate] = useState('')

  async function act(fn, message) {
    setBusy(true); setError(''); setNotice('')
    try {
      await fn()
      setNotice(message)
      await onChange?.()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  const accept = () => act(() => api.post(`/api/quotes/${quote._id}/accept`, proof), 'Quote accepted. Your moving date is reserved.')
  const decline = () => {
    if (!window.confirm('Decline this quote? This closes your request.')) return
    act(() => api.post(`/api/quotes/${quote._id}/decline`, proof), 'Quote declined.')
  }
  const cancelRequest = () => {
    if (!window.confirm('Cancel this request?')) return
    act(() => api.post(`/api/inquiries/${inquiry._id}/cancel`, proof), 'Request cancelled.')
  }
  const reschedule = (e) => {
    e.preventDefault()
    act(() => api.post(`/api/bookings/${booking._id}/reschedule`, { ...proof, moveDate: newDate }), 'New date requested. We will confirm it shortly.')
  }
  const cancelBooking = () => {
    if (!window.confirm('Cancel this move? Your date will be released.')) return
    act(() => api.post(`/api/bookings/${booking._id}/cancel`, proof), 'Move cancelled.')
  }

  const changeable = booking && ['requested', 'confirmed'].includes(booking.status)

  return (
    <div className="stack">
      <div className="request-head">
        <div>
          <p className="hint">Reference {inquiry.referenceCode}</p>
          <h2>{inquiry.pickup.city}, {inquiry.pickup.state} to {inquiry.destination.city}, {inquiry.destination.state}</h2>
        </div>
        <StatusBadge status={booking?.status ?? inquiry.status} />
      </div>
      <FormError error={error} />
      {notice && <div className="alert alert-ok" role="status">{notice}</div>}

      {booking && (
        <section className="panel" aria-labelledby="booking-h">
          <h3 id="booking-h">Your move</h3>
          <p className="big-date">{formatDay(booking.moveDate, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}</p>
          <p>Total {formatMoney(booking.total)}. {booking.status === 'requested' ? 'Our team will confirm the crew for this day.' : ''}</p>
          {changeable && (
            <div className="actions-split">
              <form onSubmit={reschedule} className="inline-form">
                <label htmlFor="new-date">Pick a different day</label>
                <input id="new-date" type="date" min={addDays(todayLocal(), 2)} value={newDate} onChange={(e) => setNewDate(e.target.value)} required />
                <button className="btn btn-secondary" disabled={busy || !newDate}>Change date</button>
              </form>
              <button className="btn btn-danger" onClick={cancelBooking} disabled={busy}>Cancel move</button>
            </div>
          )}
          {booking.history?.length > 1 && (
            <details>
              <summary>Change history</summary>
              <ul className="history">
                {booking.history.map((h, i) => (
                  <li key={i}>{new Date(h.at).toLocaleString()}: {h.action}{h.action === 'rescheduled' ? ` from ${formatDay(h.from)} to ${formatDay(h.to)}` : ''} by {h.byRole}</li>
                ))}
              </ul>
            </details>
          )}
        </section>
      )}

      {quote && !booking && (
        <section className="panel" aria-labelledby="quote-h">
          <h3 id="quote-h">Your quote <StatusBadge status={quote.status} /></h3>
          {quote.message && <blockquote className="note">{quote.message}</blockquote>}
          <Estimate lineItems={quote.lineItems} total={quote.total} caption="Quote breakdown" />
          <p>For {formatDay(quote.moveDate)}. Valid until {formatDay(quote.validUntil)}.</p>
          {quote.status === 'pending' && (
            <div className="actions">
              <button className="btn btn-primary" onClick={accept} disabled={busy}>Accept and book {formatDay(quote.moveDate, { month: 'short', day: 'numeric' })}</button>
              <button className="btn btn-secondary" onClick={decline} disabled={busy}>Decline</button>
            </div>
          )}
        </section>
      )}

      {!quote && inquiry.status === 'new' && (
        <section className="panel">
          <h3>Waiting for your firm quote</h3>
          <p>Your instant estimate was {formatMoney(inquiry.estimate?.total)}. A coordinator usually replies within one business day.</p>
          <button className="btn btn-secondary" onClick={cancelRequest} disabled={busy}>Cancel request</button>
        </section>
      )}

      <section aria-labelledby="details-h">
        <h3 id="details-h">Request details</h3>
        <dl className="details">
          <dt>From</dt><dd>{addressLine(inquiry.pickup)}</dd>
          <dt>To</dt><dd>{addressLine(inquiry.destination)}</dd>
          <dt>Preferred date</dt><dd>{formatDay(inquiry.preferredDate)}</dd>
          <dt>Size</dt><dd>{inquiry.rooms} rooms, about {inquiry.boxes} boxes</dd>
          {inquiry.specialItems?.length > 0 && <><dt>Special items</dt><dd>{inquiry.specialItems.map((i) => SPECIAL_ITEMS[i]).join(', ')}</dd></>}
          {inquiry.notes && <><dt>Notes</dt><dd>{inquiry.notes}</dd></>}
          <dt>Contact</dt><dd>{inquiry.contact.name}, {inquiry.contact.email}, {displayPhone(inquiry.contact.phone)}</dd>
        </dl>
      </section>
    </div>
  )
}
