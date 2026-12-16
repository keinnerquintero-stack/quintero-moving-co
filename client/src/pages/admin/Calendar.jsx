import { useState } from 'react'
import { useApi } from '../../lib/useApi.js'
import { api } from '../../lib/api.js'
import { addDays, formatDay, todayLocal } from '../../lib/format.js'

// Two-week window of moving days with capacity and blackout controls.
export default function Calendar() {
  const [start, setStart] = useState(addDays(todayLocal(), 1))
  const end = addDays(start, 27)
  const { data, error, reload } = useApi(`/api/moving-dates?from=${start}&to=${end}`)
  const [msg, setMsg] = useState('')
  const [actionError, setActionError] = useState('')

  async function save(day, changes) {
    setMsg(''); setActionError('')
    try {
      await api.patch(`/api/moving-dates/${day.date}`, changes)
      setMsg(`${formatDay(day.date)} updated.`)
      reload()
    } catch (err) {
      setActionError(err.message)
    }
  }

  return (
    <>
      <h1>Moving dates</h1>
      <p className="hint">Each day takes up to its capacity in moves. Block a day to stop new bookings on it.</p>
      <div className="toolbar">
        <button className="btn btn-secondary" onClick={() => setStart(addDays(start, -28))} disabled={start <= addDays(todayLocal(), 1)}>Previous 4 weeks</button>
        <strong>{formatDay(start, { month: 'short', day: 'numeric' })} to {formatDay(end, { month: 'short', day: 'numeric', year: 'numeric' })}</strong>
        <button className="btn btn-secondary" onClick={() => setStart(addDays(start, 28))}>Next 4 weeks</button>
      </div>
      {msg && <div className="alert alert-ok" role="status">{msg}</div>}
      {(error || actionError) && <div className="alert alert-error" role="alert">{actionError || error.message}</div>}
      <div className="calendar">
        {data?.days.map((d) => (
          <div key={d.date} className={`day ${d.blackout ? 'blocked' : ''} ${d.booked >= d.capacity ? 'full' : ''}`}>
            <p className="day-date">{formatDay(d.date, { weekday: 'short', month: 'short', day: 'numeric' })}</p>
            <p className="day-load">{d.blackout ? 'Blocked' : `${d.booked} of ${d.capacity} booked`}</p>
            <div className="day-controls">
              <label>
                <span className="sr-only">Capacity for {d.date}</span>
                <select value={d.capacity} onChange={(e) => save(d, { capacity: Number(e.target.value) })}>
                  {Array.from({ length: 11 }, (_, n) => <option key={n} value={n}>{n} crews</option>)}
                </select>
              </label>
              <button className="link-button" onClick={() => save(d, { blackout: !d.blackout })}>{d.blackout ? 'Unblock' : 'Block'}</button>
            </div>
          </div>
        ))}
      </div>
    </>
  )
}
