/**
 * Formata um valor numérico como moeda BRL.
 * @param {number} value
 * @returns {string}
 */
export const formatCurrency = (value) =>
  new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value ?? 0)

/**
 * Formata uma string ISO de data para dd/mm/aaaa.
 * @param {string} dateStr
 * @returns {string}
 */
export const formatDate = (dateStr) =>
  new Date(dateStr).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  })
