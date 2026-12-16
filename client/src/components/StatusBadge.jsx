const LABELS = {
  new: 'Waiting for quote',
  quoted: 'Quote ready',
  booked: 'Booked',
  closed: 'Closed',
  cancelled: 'Cancelled',
  pending: 'Awaiting reply',
  accepted: 'Accepted',
  declined: 'Declined',
  withdrawn: 'Withdrawn',
  requested: 'Awaiting confirmation',
  confirmed: 'Confirmed',
  completed: 'Completed',
}

export default function StatusBadge({ status }) {
  return <span className={`badge badge-${status}`}>{LABELS[status] ?? status}</span>
}
