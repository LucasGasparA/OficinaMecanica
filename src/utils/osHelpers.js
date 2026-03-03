export const genId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6)
export const genOsNum = (num) => `OS-${String(num).padStart(4, '0')}`
export const calcTotal = (items = []) =>
  items.reduce((s, i) => s + (parseFloat(i.qty) || 0) * (parseFloat(i.unitPrice) || 0), 0)

export const STATUS_LABELS = {
  aberta:     'Aberta',
  execucao:   'Em Execução',
  aprovacao:  'Ag. Aprovação',
  finalizada: 'Finalizada',
}
export const STATUS_BADGE_CLASS = {
  aberta:     'badge-aberta',
  execucao:   'badge-execucao',
  aprovacao:  'badge-aprovacao',
  finalizada: 'badge-finalizada',
}
export const STATUS_BTN_CLASS = {
  aberta:     'active-aberta',
  execucao:   'active-execucao',
  aprovacao:  'active-aprovacao',
  finalizada: 'active-finalizada',
}

// ── Payment helpers ─────────────────────────────────────────
export const PAYMENT_METHOD_LABELS = { pix: 'PIX', cartao: 'Cartão', dinheiro: 'Dinheiro' }

export const calcTotalPaid = (payments = []) =>
  payments.reduce((s, p) => s + (parseFloat(p.amount) || 0), 0)

export const calcBalance = (osTotal, payments) => osTotal - calcTotalPaid(payments)

export const getPaymentStatus = (osTotal, payments) => {
  const paid = calcTotalPaid(payments)
  if (paid <= 0)        return 'pendente'
  if (paid >= osTotal)  return 'pago'
  return 'parcial'
}

export const PAYMENT_STATUS_LABELS = { pendente: 'Pendente', parcial: 'Parcial', pago: 'Pago' }
export const PAYMENT_STATUS_BADGE  = { pendente: 'badge-aprovacao', parcial: 'badge-execucao', pago: 'badge-finalizada' }

// ── Stock reconciliation ────────────────────────────────────
/**
 * Returns a map of { partId -> netQtyChange } (positive = restore, negative = deduct).
 */
export function reconcileStock(oldItems = [], newItems = []) {
  const delta = {}
  const add = (partId, qty) => { delta[partId] = (delta[partId] || 0) + qty }

  oldItems.forEach((i) => { if (i.partId && i.type === 'peca') add(i.partId, +(parseFloat(i.qty) || 0)) })
  newItems.forEach((i) => { if (i.partId && i.type === 'peca') add(i.partId, -(parseFloat(i.qty) || 0)) })

  return delta // positive = add back, negative = remove
}
