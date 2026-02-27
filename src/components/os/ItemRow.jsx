import { formatCurrency } from '../../utils/formatters'
import { Icons } from '../ui/Icons'

export function ItemRowHeader() {
  return (
    <div className="item-row-header">
      <span>Tipo</span>
      <span>Descrição</span>
      <span>Qtd</span>
      <span>Valor Unit.</span>
      <span>Subtotal</span>
      <span></span>
    </div>
  )
}

export function ItemRow({ item, onChange, onRemove, disableRemove }) {
  const sub =
    (parseFloat(item.qty) || 0) * (parseFloat(item.unitPrice) || 0)

  return (
    <div className="item-row">
      <select
        className="form-select"
        value={item.type}
        onChange={(e) => onChange(item.id, 'type', e.target.value)}
        style={{ fontSize: 12 }}
      >
        <option value="servico">Serviço</option>
        <option value="peca">Peça</option>
      </select>

      <input
        className="form-input"
        value={item.desc}
        onChange={(e) => onChange(item.id, 'desc', e.target.value)}
        placeholder="Descrição do item..."
      />

      <input
        className="form-input"
        type="number"
        min="1"
        value={item.qty}
        onChange={(e) => onChange(item.id, 'qty', e.target.value)}
      />

      <input
        className="form-input"
        type="number"
        min="0"
        step="0.01"
        value={item.unitPrice}
        onChange={(e) => onChange(item.id, 'unitPrice', e.target.value)}
        placeholder="0,00"
      />

      <div className="subtotal-val">{formatCurrency(sub)}</div>

      <button
        className="btn btn-danger btn-icon"
        onClick={() => onRemove(item.id)}
        disabled={disableRemove}
      >
        {Icons.trash}
      </button>
    </div>
  )
}
