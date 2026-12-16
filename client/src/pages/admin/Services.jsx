import { useState } from 'react'
import { useApi } from '../../lib/useApi.js'
import { api } from '../../lib/api.js'
import { Field, FormError } from '../../components/Field.jsx'
import { formatMoney } from '../../lib/format.js'

const blank = { name: '', description: '', basePrice: 0, pricePerRoom: 0, pricePerBox: 0, interstateFee: 0 }

export default function AdminServices() {
  const { data, error, reload } = useApi('/api/services?all=true')
  const [form, setForm] = useState(null)
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  async function save(e) {
    e.preventDefault()
    setErrors({}); setFormError('')
    const { _id, name, description, basePrice, pricePerRoom, pricePerBox, interstateFee } = form
    const body = { name, description, basePrice, pricePerRoom, pricePerBox, interstateFee }
    try {
      if (_id) await api.patch(`/api/services/${_id}`, body)
      else await api.post('/api/services', body)
      setForm(null)
      reload()
    } catch (err) {
      setErrors(err.fields ?? {}); setFormError(err.message)
    }
  }

  async function toggle(s) {
    await api.patch(`/api/services/${s._id}`, { active: !s.active })
    reload()
  }

  return (
    <>
      <div className="request-head">
        <h1>Services</h1>
        {!form && <button className="btn btn-primary" onClick={() => setForm(blank)}>Add a service</button>}
      </div>
      {error && <div className="alert alert-error" role="alert">{error.message}</div>}
      {form && (
        <form className="panel stack" onSubmit={save} noValidate>
          <h2>{form._id ? `Edit ${form.name}` : 'New service'}</h2>
          <FormError error={formError} />
          <Field label="Name" value={form.name} onChange={set('name')} error={errors.name} />
          <Field label="Description" as="textarea" rows={3} value={form.description} onChange={set('description')} error={errors.description} />
          <div className="row-4">
            <Field label="Base fee ($)" type="number" min={0} value={form.basePrice} onChange={set('basePrice')} error={errors.basePrice} />
            <Field label="Per room ($)" type="number" min={0} value={form.pricePerRoom} onChange={set('pricePerRoom')} error={errors.pricePerRoom} />
            <Field label="Per box ($)" type="number" min={0} value={form.pricePerBox} onChange={set('pricePerBox')} error={errors.pricePerBox} />
            <Field label="Interstate fee ($)" type="number" min={0} value={form.interstateFee} onChange={set('interstateFee')} error={errors.interstateFee} />
          </div>
          <div className="actions">
            <button className="btn btn-primary">Save service</button>
            <button type="button" className="btn btn-secondary" onClick={() => setForm(null)}>Cancel</button>
          </div>
        </form>
      )}
      <table className="data">
        <thead><tr><th>Service</th><th>Base</th><th>Per room</th><th>Per box</th><th>Interstate</th><th>Status</th><th><span className="sr-only">Actions</span></th></tr></thead>
        <tbody>
          {data?.services.map((s) => (
            <tr key={s._id}>
              <td>{s.name}</td><td>{formatMoney(s.basePrice)}</td><td>{formatMoney(s.pricePerRoom)}</td>
              <td>{formatMoney(s.pricePerBox)}</td><td>{formatMoney(s.interstateFee)}</td>
              <td>{s.active ? 'Offered' : 'Hidden'}</td>
              <td className="row-actions">
                <button className="link-button" onClick={() => setForm(s)}>Edit</button>
                <button className="link-button" onClick={() => toggle(s)}>{s.active ? 'Hide' : 'Offer'}</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  )
}
