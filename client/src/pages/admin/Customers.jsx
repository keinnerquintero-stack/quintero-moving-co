import { useState } from 'react'
import { useApi } from '../../lib/useApi.js'
import { api } from '../../lib/api.js'
import { displayPhone, formatPhoneInput } from '../../lib/phone.js'

export default function Customers() {
  const [q, setQ] = useState('')
  const [search, setSearch] = useState('')
  const { data, error, loading, reload } = useApi(`/api/customers${search ? `?q=${encodeURIComponent(search)}` : ''}`)
  const [editing, setEditing] = useState(null)
  const [msg, setMsg] = useState('')
  const [actionError, setActionError] = useState('')

  async function save(e) {
    e.preventDefault()
    setActionError('')
    try {
      await api.patch(`/api/customers/${editing._id}`, { name: editing.name, email: editing.email, ...(editing.phone && { phone: editing.phone }) })
      setMsg(`${editing.name} saved.`)
      setEditing(null)
      reload()
    } catch (err) {
      setActionError(err.details?.map((d) => d.message).join('. ') || err.message)
    }
  }

  return (
    <>
      <h1>Customers</h1>
      <p className="hint">Registered customers. Guest contact details live on each quote request.</p>
      <form className="inline-form toolbar" onSubmit={(e) => { e.preventDefault(); setSearch(q) }}>
        <label htmlFor="cust-search" className="sr-only">Search customers</label>
        <input id="cust-search" type="search" placeholder="Name, email or phone" value={q} onChange={(e) => setQ(e.target.value)} />
        <button className="btn btn-secondary">Search</button>
      </form>
      {msg && <div className="alert alert-ok" role="status">{msg}</div>}
      {(error || actionError) && <div className="alert alert-error" role="alert">{actionError || error.message}</div>}
      {loading && <p className="loading" role="status">Loading…</p>}
      {data?.customers.length === 0 && <p className="empty">No customers found.</p>}
      {data?.customers.length > 0 && (
        <table className="data">
          <thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Requests</th><th>Since</th><th><span className="sr-only">Edit</span></th></tr></thead>
          <tbody>
            {data.customers.map((c) => editing?._id === c._id ? (
              <tr key={c._id}>
                <td><input aria-label="Name" value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} /></td>
                <td><input aria-label="Email" type="email" value={editing.email} onChange={(e) => setEditing({ ...editing, email: e.target.value })} /></td>
                <td><input aria-label="Phone" type="tel" value={editing.phone ?? ''} placeholder="+1 (555) 555-5555" onChange={(e) => setEditing({ ...editing, phone: formatPhoneInput(e.target.value) })} /></td>
                <td>{c.inquiries}</td>
                <td />
                <td className="row-actions">
                  <button className="btn btn-small btn-primary" onClick={save}>Save</button>
                  <button className="btn btn-small btn-secondary" onClick={() => setEditing(null)}>Cancel</button>
                </td>
              </tr>
            ) : (
              <tr key={c._id}>
                <td>{c.name}</td><td>{c.email}</td><td>{c.phone ? displayPhone(c.phone) : '—'}</td><td>{c.inquiries}</td>
                <td>{new Date(c.createdAt).toLocaleDateString()}</td>
                <td><button className="link-button" onClick={() => { setEditing({ ...c, phone: displayPhone(c.phone) }); setMsg('') }}>Edit</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  )
}
