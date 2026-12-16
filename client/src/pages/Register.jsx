import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { useAuth } from '../lib/auth.jsx'
import { Field, FormError, PhoneField } from '../components/Field.jsx'

export default function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' })
  const [errors, setErrors] = useState({})
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  async function submit(e) {
    e.preventDefault()
    setBusy(true); setError(''); setErrors({})
    try {
      const body = { ...form, phone: form.phone || undefined }
      await register(body)
      navigate('/account', { replace: true })
    } catch (err) {
      setErrors(err.fields ?? {})
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="wrap page auth">
      <h1>Create your account</h1>
      <form className="stack panel" onSubmit={submit} noValidate>
        <FormError error={error} />
        <Field label="Full name" autoComplete="name" required value={form.name} onChange={set('name')} error={errors.name} />
        <Field label="Email" type="email" autoComplete="email" required value={form.email} onChange={set('email')} error={errors.email} />
        <PhoneField label="Phone (optional)" value={form.phone} onChange={(v) => setForm({ ...form, phone: v })} error={errors.phone} />
        <Field label="Password" type="password" autoComplete="new-password" required hint="At least 10 characters" value={form.password} onChange={set('password')} error={errors.password} />
        <button className="btn btn-primary" disabled={busy}>{busy ? 'Creating…' : 'Create account'}</button>
        <p className="hint">Already have one? <Link to="/login">Sign in</Link></p>
      </form>
    </div>
  )
}
