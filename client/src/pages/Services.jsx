import { useEffect } from 'react'
import { Link, useLocation } from 'react-router'
import { useApi } from '../lib/useApi.js'
import { formatMoney } from '../lib/format.js'
import { serviceIcon, slugify } from '../lib/services.js'
import Photo from '../components/Photo.jsx'

export default function Services() {
  const { data, error, loading } = useApi('/api/services')
  const { hash } = useLocation()
  const services = data?.services ?? []

  // Scroll to the service named in the link (for example /services#local-move).
  useEffect(() => {
    if (!hash || !services.length) return
    document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [hash, services.length])

  return (
    <div className="wrap page">
      <h1>Services and pricing</h1>
      <p className="lede">Pick the kind of help you need. Every price is built from a base fee, your home size and your box count, and a coordinator confirms the final price.</p>
      {loading && <p className="loading" role="status">Loading services…</p>}
      {error && <div className="alert alert-error" role="alert">{error.message}</div>}
      {services.length > 1 && (
        <nav className="service-jump" aria-label="Jump to a service">
          {services.map((s) => <a key={s._id} href={`#${slugify(s.name)}`}>{s.name}</a>)}
        </nav>
      )}
      <div className="service-list">
        {services.map((s) => {
          const id = slugify(s.name)
          return (
            <article key={s._id} id={id} className={`service${hash === `#${id}` ? ' highlighted' : ''}`}>
              <Photo
                slot={id === 'full-service-move' ? 'service' : `services/${id}`}
                className="service-photo"
                alt={id === 'full-service-move' ? 'Movers carrying a sofa into a home' : `${s.name} by Quintero Moving Co.`}
                fallback={
                  <div className="service-visual" aria-hidden="true">
                    <svg viewBox="0 0 24 24"><path d={serviceIcon(s.name)} /></svg>
                    <span>{s.name}</span>
                  </div>
                }
              />
              <div className="service-body">
                <h2>{s.name}</h2>
                <p>{s.description}</p>
                <table className="price-table">
                  <caption className="sr-only">{s.name} pricing</caption>
                  <tbody>
                    <tr><th scope="row">Base fee</th><td>{formatMoney(s.basePrice)}</td></tr>
                    <tr><th scope="row">Per room</th><td>{formatMoney(s.pricePerRoom)}</td></tr>
                    <tr><th scope="row">Per packed box</th><td>{formatMoney(s.pricePerBox)}</td></tr>
                    <tr><th scope="row">Moves between states</th><td>{s.interstateFee ? `+ ${formatMoney(s.interstateFee)}` : 'Included'}</td></tr>
                    <tr><th scope="row">Each special item</th><td>+ {formatMoney(150)}</td></tr>
                  </tbody>
                </table>
                <Link to={`/quote?service=${id}`} className="btn btn-primary">Get {/^[aeiou]/i.test(s.name) ? 'an' : 'a'} {s.name.toLowerCase()} quote</Link>
              </div>
            </article>
          )
        })}
      </div>
    </div>
  )
}
