import { STATE_TILES } from '../lib/states.js'

// Tile-grid map of the US. Each state is one square; active states are filled.
export default function StateMap({ areas, onSelect, selected }) {
  const byCode = new Map(areas.map((a) => [a.code, a]))
  return (
    <div className="state-map" role="list" aria-label="States we serve">
      {Object.entries(STATE_TILES).map(([code, [row, col]]) => {
        const area = byCode.get(code)
        const active = area?.active
        const label = `${area?.name ?? code}: ${active ? 'booking now' : 'not available yet'}`
        const style = { gridRow: row + 1, gridColumn: col + 1 }
        return onSelect ? (
          <button key={code} role="listitem" style={style} title={label} aria-label={label}
            className={`tile ${active ? 'on' : 'off'} ${selected === code ? 'selected' : ''}`}
            onClick={() => onSelect(area)}>{code}</button>
        ) : (
          <span key={code} role="listitem" style={style} title={label} aria-label={label}
            className={`tile ${active ? 'on' : 'off'}`}>{code}</span>
        )
      })}
    </div>
  )
}
