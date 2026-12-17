import { useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { api } from '../lib/api.js'
import { useApi } from '../lib/useApi.js'
import { useAuth } from '../lib/auth.jsx'
import { Field, FormError, PhoneField } from '../components/Field.jsx'
import { displayPhone } from '../lib/phone.js'
import Estimate from '../components/Estimate.jsx'
import { SPECIAL_ITEMS, addDays, formatDay, formatMoney, todayLocal } from '../lib/format.js'
import { slugify } from '../lib/services.js'

const emptyAddress = (state = '') => ({ street: '', city: '', state, zip: '' })

export default function Quote() {
  const [params] = useSearchParams()
  const { user } = useAuth()
  const { data } = useApi('/api/service-areas?active=true')
  const states = data?.areas ?? []
  const services = useApi('/api/services').data?.services ?? []
  const wanted = params.get('service')
  const [serviceId, setServiceId] = useState('')
  const pickedService = serviceId || services.find((s) => slugify(s.name) === wanted)?._id || services[0]?._id || ''
  const [form, setForm] = useState({
    contact: { name: user?.name ?? '', email: user?.email ?? '', phone: displayPhone(user?.phone) },
    pickup: emptyAddress(params.get('from') ?? ''),
    destination: emptyAddress(params.get('to') ?? ''),
    preferredDate: params.get('date') ?? '',
    rooms: 2,
    boxes: 20,
    specialItems: [],
    notes: '',
  })
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [busy, setBusy] = useState(false)
  const [result, setResult] = useState(null)

  const setPath = (path) => (e) => {
    const value = e.target.value
    setForm((f) => {
      const next = structuredClone(f)
      const keys = path.split('.')
      keys.slice(0, -1).reduce((o, k) => o[k], next)[keys.at(-1)] = value
      return next
    })
  }
  const toggleItem = (item) => setForm((f) => ({
    ...f,
    specialItems: f.specialItems.includes(item) ? f.specialItems.filter((i) => i !== item) : [...f.specialItems, item],
  }))

  async function submit(e) {
    e.preventDefault()
    setBusy(true); setErrors({}); setFormError('')
    try {
      const { inquiry } = await api.post('/api/inquiries', { ...form, ...(pickedService && { service: pickedService }) })
      setResult(inquiry)
      window.scrollTo({ top: 0 })
    } catch (err) {
      setErrors(err.fields ?? {})
      setFormError(err.message)
    } finally {
      setBusy(false)
    }
  }

  if (result) return <QuoteSubmitted inquiry={result} signedIn={!!user} />

  const addressFields = (key, title) => (
    <fieldset>
      <legend>{title}</legend>
      <Field label="Street address" autoComplete={key === 'pickup' ? 'street-address' : 'off'} required
        value={form[key].street} onChange={setPath(`${key}.street`)} error={errors[`${key}.street`]} />
      <div className="row-3">
        <Field label="City" required value={form[key].city} onChange={setPath(`${key}.city`)} error={errors[`${key}.city`]} />
        <Field label="State" as="select" required value={form[key].state} onChange={setPath(`${key}.state`)} error={errors[`${key}.state`]}>
          <option value="">Choose</option>
          {states.map((s) => <option key={s.code} value={s.code}>{s.name}</option>)}
        </Field>
        <Field label="ZIP code" inputMode="numeric" maxLength={5} required value={form[key].zip}
          onChange={setPath(`${key}.zip`)} error={errors[`${key}.zip`]} />
      </div>
    </fieldset>
  )

  return (
    <div className="wrap page narrow">
      <h1>Request a moving quote</h1>
      <p className="lede">You will see an estimate as soon as you send this. A coordinator then reviews it and sends your firm price.</p>
      <form onSubmit={submit} noValidate className="stack">
        <FormError error={formError} />
        <fieldset>
          <legend>Service</legend>
          <div className="service-picker" role="radiogroup" aria-label="Service">
            {services.map((s) => (
              <label key={s._id} className={`service-option${pickedService === s._id ? ' picked' : ''}`}>
                <input type="radio" name="service" value={s._id} checked={pickedService === s._id} onChange={() => setServiceId(s._id)} />
                <strong>{s.name}</strong>
                <span>From {formatMoney(s.basePrice)}</span>
              </label>
            ))}
          </div>
          {errors.service && <p className="error">{errors.service}</p>}
        </fieldset>
        {addressFields('pickup', 'Moving from')}
        {addressFields('destination', 'Moving to')}
        <fieldset>
          <legend>Date and size</legend>
          <div className="row-3">
            <Field label="Preferred moving date" type="date" required min={addDays(todayLocal(), 1)}
              value={form.preferredDate} onChange={setPath('preferredDate')} error={errors.preferredDate} />
            <Field label="Rooms to move" type="number" min={1} max={15} required hint="Bedrooms, living and dining rooms"
              value={form.rooms} onChange={setPath('rooms')} error={errors.rooms} />
            <Field label="Boxes, roughly" type="number" min={0} max={1000} required hint="A one-bedroom is about 25"
              value={form.boxes} onChange={setPath('boxes')} error={errors.boxes} />
          </div>
          <div className="field">
            <span className="label">Items that need special handling</span>
            <div className="checks">
              {Object.entries(SPECIAL_ITEMS).map(([key, label]) => (
                <label key={key} className="check">
                  <input type="checkbox" checked={form.specialItems.includes(key)} onChange={() => toggleItem(key)} /> {label}
                </label>
              ))}
            </div>
          </div>
          <Field label="Anything else we should know?" as="textarea" rows={3} maxLength={1000}
            hint="Stairs, elevators, long walks to the truck, storage needs"
            value={form.notes} onChange={setPath('notes')} error={errors.notes} />
        </fieldset>
        <fieldset>
          <legend>How we reach you</legend>
          <Field label="Full name" autoComplete="name" required value={form.contact.name} onChange={setPath('contact.name')} error={errors['contact.name']} />
          <div className="row-2">
            <Field label="Email" type="email" autoComplete="email" required value={form.contact.email} onChange={setPath('contact.email')} error={errors['contact.email']} />
            <PhoneField label="Phone" required value={form.contact.phone} onChange={(v) => setPath('contact.phone')({ target: { value: v } })} error={errors['contact.phone']} />
          </div>
        </fieldset>
        <button className="btn btn-primary btn-large" type="submit" disabled={busy}>{busy ? 'Sending…' : 'Send my quote request'}</button>
        {!user && <p className="hint">Have an account? <Link to="/login" state={{ from: '/quote' }}>Sign in</Link> to keep all your moves in one place.</p>}
      </form>
    </div>
  )
}

function QuoteSubmitted({ inquiry, signedIn }) {
  return (
    <div className="wrap page narrow">
      <div className="crate crate-wide">
        <h1>Your request is in</h1>
        <p>Your reference code is</p>
        <p className="ref-code">{inquiry.referenceCode}</p>
        <p>Keep it handy. {signedIn ? 'You can also find this request under My moves.' : 'You need it, with your email, to check your request and accept your quote.'}</p>
      </div>
      <h2>Your instant estimate</h2>
      <Estimate lineItems={inquiry.estimate.lineItems} total={inquiry.estimate.total} />
      <p className="hint">For a move on {formatDay(inquiry.preferredDate)}. Your final quote may change after a coordinator reviews the details.</p>
      <div className="actions">
        {signedIn
          ? <Link className="btn btn-primary" to={`/account/requests/${inquiry._id}`}>View this request</Link>
          : <Link className="btn btn-primary" to={`/status?ref=${inquiry.referenceCode}`}>Check request status</Link>}
        <Link className="btn btn-secondary" to="/">Back to home</Link>
      </div>
    </div>
  )
}
