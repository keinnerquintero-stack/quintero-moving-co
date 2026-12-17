import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import Photo from '../components/Photo.jsx'
import StateMap from '../components/StateMap.jsx'
import { CtaBand, Faq, Reviews, ServiceHighlights, TrustBar } from '../components/HomeSections.jsx'
import { useApi } from '../lib/useApi.js'
import { addDays, todayLocal } from '../lib/format.js'

export default function Home() {
  const navigate = useNavigate()
  const { data } = useApi('/api/service-areas')
  const areas = data?.areas ?? []
  const active = areas.filter((a) => a.active)
  const [form, setForm] = useState({ from: '', to: '', date: '' })
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  function start(e) {
    e.preventDefault()
    const params = new URLSearchParams(Object.entries(form).filter(([, v]) => v))
    navigate(`/quote?${params}`)
  }

  return (
    <>
      <section className="hero hero-photo-bg">
        <div className="wrap hero-grid">
          <div className="hero-copy">
            <h1 className="stencil">Every box.<br /><em>Every</em> state.</h1>
            <p className="lede">Tell us where you are going and how much you are bringing. You get an estimate right away, a firm quote from our team, and a moving date you pick yourself.</p>
            <ul className="hero-facts">
              <li><strong>{active.length === 51 || !active.length ? '50 + DC' : `${active.length} of 51`}</strong> {active.length === 51 || !active.length ? 'states served' : 'service areas open'}</li>
              <li><strong>2 min</strong> to request a quote</li>
              <li><strong>No account</strong> needed to start</li>
            </ul>
          </div>
          <form className="crate" onSubmit={start} aria-labelledby="quick-quote">
            <h2 id="quick-quote">Start your quote</h2>
            <div className="field">
              <label htmlFor="q-from">Moving from</label>
              <select id="q-from" value={form.from} onChange={set('from')}>
                <option value="">Choose a state</option>
                {active.map((a) => <option key={a.code} value={a.code}>{a.name}</option>)}
              </select>
            </div>
            <div className="field">
              <label htmlFor="q-to">Moving to</label>
              <select id="q-to" value={form.to} onChange={set('to')}>
                <option value="">Choose a state</option>
                {active.map((a) => <option key={a.code} value={a.code}>{a.name}</option>)}
              </select>
            </div>
            <div className="field">
              <label htmlFor="q-date">Preferred moving date</label>
              <input id="q-date" type="date" min={addDays(todayLocal(), 1)} value={form.date} onChange={set('date')} />
            </div>
            <button className="btn btn-primary btn-block" type="submit">Continue to your quote</button>
          </form>
        </div>
      </section>

      <TrustBar />
      <ServiceHighlights />

      <section className="wrap section">
        <h2>How booking works</h2>
        <ol className="steps">
          <li>
            <h3>Request a quote</h3>
            <p>Share your addresses, home size and a rough box count. We show an instant estimate on the spot.</p>
          </li>
          <li>
            <h3>Get your firm price</h3>
            <p>A coordinator reviews your details and sends a final quote, usually within one business day.</p>
          </li>
          <li>
            <h3>Accept and lock your date</h3>
            <p>Accept the quote to reserve your moving day. We confirm the crew and you can reschedule online.</p>
          </li>
        </ol>
      </section>

      <section className="band">
        <div className="wrap split">
          <div>
            <h2>Coast to coast, and the states in between</h2>
            <p>We pick up and deliver in all 50 states and Washington, DC. Local moves within one state and long-distance moves across the country use the same crews and the same care.</p>
            <Link to="/areas" className="btn btn-secondary">See where we move</Link>
          </div>
          <StateMap areas={areas} />
        </div>
      </section>

      <section className="wrap section split split-photo">
        <Photo slot="packing" className="side-photo" alt="Hands sealing a moving box with a tape gun"
          spec="Packing detail: hands wrapping or taping. Portrait, 1200 × 1500 px." />
        <div>
          <h2>Packed like it is ours</h2>
          <p>Every full-service move includes furniture padding, floor protection, and disassembly and reassembly of beds and tables. Pianos, safes and artwork get their own handling plan.</p>
          <ul className="checklist">
            <li>Background-checked, trained crews</li>
            <li>Furniture pads and floor protection included</li>
            <li>Beds and tables taken apart and put back together</li>
            <li>Transparent pricing with no surprise fees</li>
            <li>Licensed and insured for interstate moves</li>
            <li>Clean, fully equipped trucks</li>
          </ul>
          <Link to="/services" className="btn btn-secondary">View services and pricing</Link>
        </div>
      </section>

      <Reviews />
      <Faq />
      <CtaBand />
    </>
  )
}
