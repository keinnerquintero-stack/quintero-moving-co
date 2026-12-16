import { useState } from 'react'

// Shows /photos/<slot>.jpg when it exists. Until the real photo is added,
// a placeholder states what picture belongs there and its size.
export default function Photo({ slot, alt, spec, className = '' }) {
  const [missing, setMissing] = useState(false)
  if (missing) {
    return (
      <div className={`photo photo-placeholder ${className}`} role="img" aria-label={alt}>
        <span>{spec}</span>
      </div>
    )
  }
  return <img className={`photo ${className}`} src={`/photos/${slot}.jpg`} alt={alt} onError={() => setMissing(true)} loading="lazy" />
}
