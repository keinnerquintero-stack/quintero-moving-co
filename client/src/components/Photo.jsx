import { useState } from 'react'

// Shows /photos/<slot>.jpg when it exists. Until the real photo is added,
// a placeholder states what picture belongs there and its size, or the
// `fallback` element is shown instead when one is given.
export default function Photo({ slot, alt, spec, className = '', fallback = null }) {
  const [missing, setMissing] = useState(false)
  if (missing && fallback) return fallback
  if (missing) {
    return (
      <div className={`photo photo-placeholder ${className}`} role="img" aria-label={alt}>
        <span>{spec}</span>
      </div>
    )
  }
  return <img className={`photo ${className}`} src={`/photos/${slot}.jpg`} alt={alt} onError={() => setMissing(true)} loading="lazy" />
}
