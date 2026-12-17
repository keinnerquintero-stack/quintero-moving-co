import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router'

// Shows once per browser session, 12 seconds into a visit to a public page,
// inviting the visitor to start a free quote. Closes with Esc or the close button.
const KEY = 'qmc-popup-seen'

export default function QuotePopup() {
  const ref = useRef(null)
  const { pathname } = useLocation()
  const [seen, setSeen] = useState(() => window.sessionStorage.getItem(KEY) === '1')
  const eligible = !seen && !/^\/(quote|admin|login|register|account)/.test(pathname)

  useEffect(() => {
    // Leaving for a page where the popup does not belong (like the quote form) closes it.
    if (!eligible) {
      if (ref.current?.open) ref.current.close()
      return undefined
    }
    const timer = window.setTimeout(() => ref.current?.showModal(), 12000)
    return () => window.clearTimeout(timer)
  }, [eligible])

  function close() {
    window.sessionStorage.setItem(KEY, '1')
    setSeen(true)
    ref.current?.close()
  }

  return (
    <dialog ref={ref} className="quote-popup" aria-labelledby="popup-title" onClose={close}>
      <button className="popup-close" onClick={close} aria-label="Close">×</button>
      <p className="eyebrow">Free estimate</p>
      <h2 id="popup-title">Planning a move?</h2>
      <p>See your price in about two minutes. Pick your states and date, and we will show an estimate on the spot.</p>
      <ul className="popup-points">
        <li>No account needed</li>
        <li>Firm quote within one business day</li>
        <li>Reschedule online for free</li>
      </ul>
      <Link to="/quote" className="btn btn-primary btn-block" onClick={close}>Start my free quote</Link>
      <button className="link-button popup-later" onClick={close}>Maybe later</button>
    </dialog>
  )
}
