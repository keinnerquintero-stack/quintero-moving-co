import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { api } from '../lib/api.js'
import { Field, FormError } from '../components/Field.jsx'
import RequestView from '../components/RequestView.jsx'

export default function Status() {
  const [params] = useSearchParams()
  const [proof, setProof] = useState({ ref: params.get('ref') ?? '', email: '' })
  const [bundle, setBundle] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function lookup(e) {
    e?.preventDefault()
    setBusy(true); setError('')
    try {
      setBundle(await api.post('/api/inquiries/lookup', proof))
    } catch (err) {
      setBundle(null)
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="wrap page narrow">
      <h1>Check a request</h1>
      {!bundle && (
        <form className="stack panel" onSubmit={lookup}>
          <p>Enter the reference code from your confirmation and the email you used.</p>
          <FormError error={error} />
          <div className="row-2">
            <Field label="Reference code" placeholder="QMC-XXXXXXXX" required value={proof.ref}
              onChange={(e) => setProof({ ...proof, ref: e.target.value.toUpperCase() })} />
            <Field label="Email" type="email" required autoComplete="email" value={proof.email}
              onChange={(e) => setProof({ ...proof, email: e.target.value })} />
          </div>
          <button className="btn btn-primary" disabled={busy}>{busy ? 'Looking…' : 'Find my request'}</button>
        </form>
      )}
      {bundle && <RequestView bundle={bundle} proof={proof} onChange={lookup} />}
    </div>
  )
}
