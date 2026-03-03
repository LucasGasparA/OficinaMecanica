import { STATUS_LABELS, STATUS_BADGE_CLASS, PAYMENT_STATUS_LABELS, PAYMENT_STATUS_BADGE } from '../../utils/osHelpers'

export function Badge({ status }) {
  return (
    <span className={`badge ${STATUS_BADGE_CLASS[status] ?? ''}`}>
      {STATUS_LABELS[status] ?? status}
    </span>
  )
}

export function PaymentBadge({ status }) {
  return (
    <span className={`badge ${PAYMENT_STATUS_BADGE[status] ?? 'badge-aberta'}`}>
      {PAYMENT_STATUS_LABELS[status] ?? status}
    </span>
  )
}
