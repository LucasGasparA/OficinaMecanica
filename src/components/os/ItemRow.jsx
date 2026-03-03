import { useStore }       from '../../store/useStore'
import { formatCurrency } from '../../utils/formatters'
import { Icons }          from '../ui/Icons'

export function ItemRowHeader() {
  return (
    <div className="item-row-header">
      <span>Tipo</span>
      <span>Descrição / Peça</span>
      <span>Qtd</span>
      <span>Valor Unit.</span>
      <span>Subtotal</span>
      <span></span>
    </div>
  )
}

export function ItemRow({ item, onChange, onRemove, disableRemove }) {
  const { parts } = useStore()
  const sub = (parseFloat(item.qty) || 0) * (parseFloat(item.unitPrice) || 0)

  const handleTypeChange = (e) => {
    onChange(item.id, 'type', e.target.value)
    if (e.target.value === 'servico') onChange(item.id, 'partId', undefined)
  }

  const handlePartSelect = (e) => {
    const partId = e.target.value
    if (!partId) { onChange(item.id, 'partId', undefined); return }
    const part = parts.find((p) => p.id === partId)
    if (part) {
      onChange(item.id, 'partId',    part.id)
      onChange(item.id, 'desc',      part.name)
      onChange(item.id, 'unitPrice', part.price)
    }
  }

  return (
    <div className="item-row" style={{ gridTemplateColumns: '100px 1fr 70px 110px 110px 36px' }}>
      <select className="form-select" value={item.type} onChange={handleTypeChange} style={{ fontSize: 12 }}>
        <option value="servico">Serviço</option>
        <option value="peca">Peça</option>
      </select>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        {item.type === 'peca' && parts.length > 0 && (
          <select className="form-select" value={item.partId || ''} onChange={handlePartSelect} style={{ fontSize: 11 }}>
            <option value="">— Selecionar do estoque —</option>
            {parts.map((p) => (
              <option key={p.id} value={p.id}>{p.name}  (Estq: {p.qty})</option>
            ))}
          </select>
        )}
        <input className="form-input" value={item.desc} onChange={(e) => onChange(item.id, 'desc', e.target.value)} placeholder="Descrição..." />
      </div>

      <input className="form-input" type="number" min="1" value={item.qty} onChange={(e) => onChange(item.id, 'qty', e.target.value)} />
      <input className="form-input" type="number" min="0" step="0.01" value={item.unitPrice} onChange={(e) => onChange(item.id, 'unitPrice', e.target.value)} placeholder="0,00" />
      <div className="subtotal-val">{formatCurrency(sub)}</div>
      <button className="btn btn-danger btn-icon" onClick={() => onRemove(item.id)} disabled={disableRemove}>{Icons.trash}</button>
    </div>
  )
}
