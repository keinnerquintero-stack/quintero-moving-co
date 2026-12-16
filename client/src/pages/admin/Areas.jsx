import { useState } from 'react'
import { useApi } from '../../lib/useApi.js'
import { api } from '../../lib/api.js'
import StateMap from '../../components/StateMap.jsx'
import { Field, FormError } from '../../components/Field.jsx'

export default function AdminAreas() {
  const { data, error, reload } = useApi('/api/service-areas')
  const [picked, setPicked] = useState(null)
  const [note, setNote] = useState('')
  const [msg, setMsg] = useState('')
  const [actionError, setActionError] = useState('')
  const areas = data?.areas ?? []

  function select(area) {
    setPicked(area); setNote(area.note ?? ''); setMsg(''); setActionError('')
  }

  async function save(active) {
    try {
      const d = await api.patch(`/api/service-areas/${picked.code}`, { active, note })
      setPicked(d.area)
      setMsg(`${d.area.name} is now ${d.area.active ? 'open for booking' : 'closed for booking'}.`)
      reload()
    } catch (err) {
      setActionError(err.message)
    }
  }

  return (
    <>
      <h1>Service areas</h1>
      <p className="hint">Select a state to open or close it for pickups and deliveries.</p>
      {error && <div className="alert alert-error" role="alert">{error.message}</div>}
      <div className="split split-map">
        <StateMap areas={areas} onSelect={select} selected={picked?.code} />
        <div aria-live="polite">
          {picked ? (
            <div className="panel stack">
              <h2>{picked.name}</h2>
              <p>{picked.active ? 'Open for booking.' : 'Closed for booking.'}</p>
              <FormError error={actionError} />
              {msg && <div className="alert alert-ok" role="status">{msg}</div>}
              <Field label="Note shown to customers" hint="For example: Opening in March" value={note} maxLength={200} onChange={(e) => setNote(e.target.value)} />
              <div className="actions">
                {picked.active
                  ? <button className="btn btn-danger" onClick={() => save(false)}>Close {picked.name}</button>
                  : <button className="btn btn-primary" onClick={() => save(true)}>Open {picked.name}</button>}
                <button className="btn btn-secondary" onClick={() => save(picked.active)}>Save note</button>
              </div>
            </div>
          ) : <div className="panel"><p>{areas.filter((a) => a.active).length} of {areas.length} areas are open.</p></div>}
        </div>
      </div>
    </>
  )
}
