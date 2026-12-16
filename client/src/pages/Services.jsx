import { Link } from 'react-router'
import { useApi } from '../lib/useApi.js'
import { formatMoney } from '../lib/format.js'
import Photo from '../components/Photo.jsx'

export default function Services() {
  const { data, error, loading } = useApi('/api/services')
  return (
    <div className="wrap page">
      <h1>Services and pricing</h1>
      <p className="lede">Prices are built from a base fee, your home size and your box count. Your instant estimate uses these numbers, and a coordinator confirms the final price.</p>
      {loading && <p className="loading" role="status">Loading services…</p>}
      {error && <div className="alert alert-error" role="alert">{error.message}</div>}
      <div className="service-list">
        {data?.services.map((s) => (
          <article key={s._id} className="service">
            <Photo slot="service" className="service-photo" alt="Movers carrying a sofa into a home"
              spec="Service photo: crew carrying furniture. Landscape, 1600 × 1000 px." />
            <div className="service-body">
              <h2>{s.name}</h2>
              <p>{s.description}</p>
              <table className="price-table">
                <caption className="sr-only">{s.name} pricing</caption>
                <tbody>
                  <tr><th scope="row">Base fee</th><td>{formatMoney(s.basePrice)}</td></tr>
                  <tr><th scope="row">Per room</th><td>{formatMoney(s.pricePerRoom)}</td></tr>
                  <tr><th scope="row">Per packed box</th><td>{formatMoney(s.pricePerBox)}</td></tr>
                  <tr><th scope="row">Moves between states</th><td>+ {formatMoney(s.interstateFee)}</td></tr>
                  <tr><th scope="row">Each special item</th><td>+ {formatMoney(150)}</td></tr>
                </tbody>
              </table>
              <Link to="/quote" className="btn btn-primary">Get a quote</Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  )
}
