import { useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { useApi } from '../../lib/useApi.js'
import StatusBadge from '../../components/StatusBadge.jsx'
import { formatDay, formatMoney } from '../../lib/format.js'

const FILTERS = [['', 'All'], ['new', 'Waiting for quote'], ['quoted', 'Quoted'], ['booked', 'Booked'], ['closed', 'Closed'], ['cancelled', 'Cancelled']]

export default function Requests() {
  const [params, setParams] = useSearchParams()
  const status = params.get('status') ?? ''
  const [q, setQ] = useState(params.get('q') ?? '')
  const qs = new URLSearchParams(Object.entries({ status, q: params.get('q') ?? '' }).filter(([, v]) => v))
  const { data, error, loading } = useApi(`/api/inquiries?${qs}`)

  return (
    <>
      <h1>Quote requests</h1>
      <div className="toolbar">
        <div className="segmented" role="group" aria-label="Filter by status">
          {FILTERS.map(([v, label]) => (
            <button key={v} aria-pressed={status === v} onClick={() => setParams(v ? { status: v } : {})}>{label}</button>
          ))}
        </div>
        <form onSubmit={(e) => { e.preventDefault(); setParams({ ...(status && { status }), ...(q && { q }) }) }} className="inline-form">
          <label htmlFor="req-search" className="sr-only">Search requests</label>
          <input id="req-search" type="search" placeholder="Name, email or reference" value={q} onChange={(e) => setQ(e.target.value)} />
          <button className="btn btn-secondary">Search</button>
        </form>
      </div>
      {error && <div className="alert alert-error" role="alert">{error.message}</div>}
      {loading && <p className="loading" role="status">Loading…</p>}
      {data?.inquiries.length === 0 && <p className="empty">No requests match this view.</p>}
      {data?.inquiries.length > 0 && (
        <table className="data">
          <thead><tr><th>Reference</th><th>Customer</th><th>Route</th><th>Date</th><th>Estimate</th><th>Status</th></tr></thead>
          <tbody>
            {data.inquiries.map((i) => (
              <tr key={i._id}>
                <td><Link to={`/admin/requests/${i._id}`}>{i.referenceCode}</Link></td>
                <td>{i.contact.name}{!i.customer && <span className="hint"> (guest)</span>}</td>
                <td>{i.pickup.state} to {i.destination.state}</td>
                <td>{formatDay(i.preferredDate)}</td>
                <td>{formatMoney(i.estimate?.total)}</td>
                <td><StatusBadge status={i.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  )
}
