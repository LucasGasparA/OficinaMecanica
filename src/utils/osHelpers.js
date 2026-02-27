/**
 * Gera um ID único simples.
 * @returns {string}
 */
export const genId = () =>
  Date.now().toString(36) + Math.random().toString(36).slice(2, 6)

/**
 * Formata o número da OS com prefixo e zeros à esquerda.
 * @param {number} num
 * @returns {string}
 */
export const genOsNum = (num) => `OS-${String(num).padStart(4, '0')}`

/**
 * Calcula o total de uma OS somando subtotais de todos os itens.
 * @param {Array} items
 * @returns {number}
 */
export const calcTotal = (items = []) =>
  items.reduce(
    (sum, item) => sum + (parseFloat(item.qty) || 0) * (parseFloat(item.unitPrice) || 0),
    0
  )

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
