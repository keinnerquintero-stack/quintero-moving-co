import { formatMoney } from '../lib/format.js'

export default function Estimate({ lineItems = [], total, caption = 'Price breakdown' }) {
  return (
    <table className="estimate">
      <caption className="sr-only">{caption}</caption>
      <tbody>
        {lineItems.map((l, i) => (
          <tr key={i}><th scope="row">{l.label}</th><td>{formatMoney(l.amount)}</td></tr>
        ))}
      </tbody>
      <tfoot>
        <tr><th scope="row">Total</th><td>{formatMoney(total)}</td></tr>
      </tfoot>
    </table>
  )
}
