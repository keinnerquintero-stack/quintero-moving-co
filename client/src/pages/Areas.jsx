import { useState } from 'react'
import { Link } from 'react-router'
import { useApi } from '../lib/useApi.js'
import StateMap from '../components/StateMap.jsx'

export default function Areas() {
  const { data, error, loading } = useApi('/api/service-areas')
  const [picked, setPicked] = useState(null)
  const areas = data?.areas ?? []
  const off = areas.filter((a) => !a.active)

  return (
    <div className="wrap page">
      <h1>Where we move</h1>
      <p className="lede">Select a state to check it. Filled-in states are the ones where you can book a pickup today.</p>
      {loading && <p className="loading" role="status">Loading map…</p>}
      {error && <div className="alert alert-error" role="alert">{error.message}</div>}
      <div className="split split-map">
        <StateMap areas={areas} onSelect={setPicked} selected={picked?.code} />
        <div aria-live="polite">
          {picked ? (
            <div className="panel">
              <h2>{picked.name}</h2>
              {picked.active
                ? <><p>We pick up and deliver here. Pick your date when you request a quote.</p>
                    <Link className="btn btn-primary" to={`/quote?from=${picked.code}`}>Get a quote from {picked.name}</Link></>
                : <p>{picked.note || 'We are not booking moves here right now. Check back soon.'}</p>}
            </div>
          ) : (
            <div className="panel">
              <h2>{areas.length - off.length} of {areas.length || 51} areas open</h2>
              {off.length > 0
                ? <p>Not booking right now: {off.map((a) => a.name).join(', ')}.</p>
                : <p>Every state and Washington, DC are open for booking.</p>}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
