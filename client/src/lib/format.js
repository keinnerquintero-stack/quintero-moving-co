const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })
export const formatMoney = (n) => money.format(n ?? 0)

// Dates arrive as 'YYYY-MM-DD'; format them without time zone drift.
export function formatDay(day, opts = { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }) {
  if (!day) return ''
  const [y, m, d] = day.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString('en-US', { ...opts, timeZone: 'UTC' })
}

export function addDays(day, n) {
  const d = new Date(`${day}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + n)
  return d.toISOString().slice(0, 10)
}

export const todayLocal = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export const addressLine = (a) => (a ? `${a.street}, ${a.city}, ${a.state} ${a.zip}` : '')

export const SPECIAL_ITEMS = {
  piano: 'Piano',
  safe: 'Safe',
  artwork: 'Artwork or mirrors',
  pool_table: 'Pool table',
  hot_tub: 'Hot tub',
  gym_equipment: 'Gym equipment',
  appliances: 'Large appliances',
}
