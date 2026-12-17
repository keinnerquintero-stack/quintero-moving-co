import { US_STATES } from '../lib/us-map.js'

// Map of the US drawn from Census state boundaries. Active states are
// filled; with onSelect, every state is a keyboard-focusable button.
export default function StateMap({ areas, onSelect, selected }) {
  const byCode = new Map(areas.map((a) => [a.code, a]))
  return (
    <svg className="us-map" viewBox="0 0 1010 610" role="group" aria-label="States we serve">
      {US_STATES.map(({ code, d, x, y, callout }) => {
        const area = byCode.get(code)
        const active = area?.active
        const label = `${area?.name ?? code}: ${active ? 'booking now' : 'not available yet'}`
        const cls = `state ${active ? 'on' : 'off'}${selected === code ? ' selected' : ''}`
        const interactive = onSelect && area
        const pick = () => onSelect(area)
        const [lx, ly] = callout ?? [x, y]
        return (
          <g key={code} className={cls}
            {...(interactive ? {
              role: 'button', tabIndex: 0, 'aria-label': label, 'aria-pressed': selected === code,
              onClick: pick,
              onKeyDown: (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick() } },
            } : { role: 'img', 'aria-label': label })}>
            <title>{label}</title>
            <path d={d} />
            {callout && <line x1={x} y1={y} x2={lx - 14} y2={ly - 4} />}
            <text x={lx} y={ly} className={callout ? 'callout' : undefined}>{code}</text>
          </g>
        )
      })}
    </svg>
  )
}
