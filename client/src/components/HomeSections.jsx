import { Link } from 'react-router'
import { serviceIcon } from '../lib/services.js'

// Marketing sections for the home page. Reviews are sample content for this
// course project and are labeled as such in the footer.

export function TrustBar() {
  const items = [
    ['4.9★', 'average customer rating'],
    ['98%', 'of moves claim-free'],
    ['All 50', 'states served'],
    ['1 day', 'to your firm quote'],
  ]
  return (
    <section className="trust-bar" aria-label="Quintero Moving Co. by the numbers">
      <ul className="wrap trust-list">
        {items.map(([big, sub]) => (
          <li key={sub}><strong>{big}</strong><span>{sub}</span></li>
        ))}
      </ul>
    </section>
  )
}

const SERVICES = [
  ['Local moves', 'Across town or across the county, billed from one simple quote.', 'local-move'],
  ['Long-distance moves', 'State-to-state moves with one crew and a dedicated coordinator.', 'long-distance-move'],
  ['Full-service moves', 'We pack, load, drive and unload, with padding and reassembly included.', 'full-service-move'],
  ['Packing and unpacking', 'Boxes, tape, wrap and a crew that packs and unpacks room by room.', 'packing-and-unpacking'],
  ['Specialty items', 'Pianos, safes, art and hot tubs with their own handling plan.', 'specialty-item-moving'],
  ['Labor-only help', 'You bring the truck, our movers load or unload it for you.', 'labor-only-moving-help'],
]

export function ServiceHighlights() {
  return (
    <section className="wrap section services-grid-section">
      <p className="eyebrow">What we do</p>
      <h2>Moving services for every kind of move</h2>
      <ul className="services-grid">
        {SERVICES.map(([title, text, slug]) => (
          <li key={title} className="service-card">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d={serviceIcon(slug)} /></svg>
            <h3>{title}</h3>
            <p>{text}</p>
            <Link to={`/services#${slug}`}>Learn more</Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

const REVIEWS = [
  ['Maria G.', 'Phoenix, AZ to Denver, CO', 'The quote was exactly what we paid. The crew wrapped every piece of furniture and had the beds set up before dinner.'],
  ['James T.', 'Austin, TX (local)', 'Booked online on Monday, moved on Saturday. Being able to reschedule from my account saved us when closing slipped a day.'],
  ['Priya R.', 'Seattle, WA to Portland, OR', 'They handled my piano like it was theirs. Clear updates the whole way and nothing scratched.'],
]

export function Reviews() {
  return (
    <section className="reviews-section">
      <div className="wrap section">
        <p className="eyebrow">Reviews</p>
        <h2>What families say after moving day</h2>
        <p className="sample-note">Sample reviews written for this course project.</p>
        <ul className="reviews">
          {REVIEWS.map(([name, route, text]) => (
            <li key={name} className="review">
              <p className="stars" aria-label="5 out of 5 stars">★★★★★</p>
              <blockquote>{text}</blockquote>
              <p className="reviewer"><strong>{name}</strong><span>{route}</span></p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

const FAQS = [
  ['How is my price calculated?', 'Every move starts from a base fee, then adds the number of rooms, your box count, a flat fee for moves between states and any specialty items. You see an estimate right away, and a coordinator confirms the firm price, usually within one business day.'],
  ['Do I need an account to get a quote?', 'No. You can request a quote as a guest and check it later with your reference code and email. An account just keeps all your moves in one place.'],
  ['Can I change my moving date?', 'Yes. Once your quote is accepted, you can reschedule to any open date from your account or the request page, as long as the move has not started.'],
  ['Are my belongings insured?', 'Every move includes basic released-value coverage. Full-value protection is available for higher-value items; ask your coordinator when you get your quote.'],
  ['How far ahead should I book?', 'Two to four weeks is ideal, and summer weekends fill up first. Each date has a limited number of crews, so the calendar shows only days that still have room.'],
]

export function Faq() {
  return (
    <section className="wrap section faq-section">
      <div>
        <p className="eyebrow">Questions</p>
        <h2>Frequently asked questions</h2>
        <p>Still not sure? Call us at <a href="tel:+18005550188">+1 (800) 555-0188</a>, Monday to Saturday, 7 AM to 7 PM.</p>
      </div>
      <div className="faq">
        {FAQS.map(([q, a]) => (
          <details key={q}>
            <summary>{q}</summary>
            <p>{a}</p>
          </details>
        ))}
      </div>
    </section>
  )
}

export function CtaBand() {
  return (
    <section className="cta-band">
      <div className="wrap cta-row">
        <div>
          <h2>Ready when you are</h2>
          <p>Get an instant estimate in about two minutes. No account and no obligation.</p>
        </div>
        <div className="cta-actions">
          <Link to="/quote" className="btn btn-primary btn-large">Get my free quote</Link>
          <a href="tel:+18005550188" className="btn btn-secondary btn-large">Call +1 (800) 555-0188</a>
        </div>
      </div>
    </section>
  )
}
