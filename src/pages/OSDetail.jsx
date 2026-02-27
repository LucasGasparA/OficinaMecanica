import { useState, useEffect } from 'react'
import { useStore }            from '../store/useStore'
import { useRouter }           from '../router/useRouter'
import { useToast }            from '../store/useToast'
import { Layout }              from '../components/layout/Layout'
import { Badge }               from '../components/ui/Badge'
import { ItemRow, ItemRowHeader } from '../components/os/ItemRow'
import { Icons }               from '../components/ui/Icons'
import { formatDate, formatCurrency } from '../utils/formatters'
import { calcTotal, genId, genOsNum, STATUS_LABELS, STATUS_BTN_CLASS } from '../utils/osHelpers'

export default function OSDetail({ id }) {
  const { getOS, getClient, getVehicle, dispatch } = useStore()
  const { navigate } = useRouter()
  const toast = useToast()

  const os = getOS(id)

  const [items,   setItems]   = useState(os?.items ?? [])
  const [obs,     setObs]     = useState(os?.observations ?? '')
  const [editObs, setEditObs] = useState(false)

  // Sync when OS changes externally (e.g. status update)
  useEffect(() => {
    if (os) {
      setItems(os.items)
      setObs(os.observations)
    }
  }, [id]) // eslint-disable-line

  if (!os) return (
    <Layout title="OS" currentPage="os">
      <div className="back-link" onClick={() => navigate('os')}>
        {Icons.arrowLeft} Voltar
      </div>
      <div className="empty-state">
        <div className="empty-state-text">Ordem de Serviço não encontrada.</div>
      </div>
    </Layout>
  )

  const client  = getClient(os.clientId)
  const vehicle = getVehicle(os.vehicleId)
  const total   = calcTotal(items)

  const setStatus = (status) => {
    dispatch({ type: 'UPDATE_OS_STATUS', id, status })
    toast(`Status atualizado para "${STATUS_LABELS[status]}"`)
  }

  const saveChanges = () => {
    dispatch({ type: 'UPDATE_OS', id, payload: { items, observations: obs } })
    toast('OS atualizada com sucesso!')
    setEditObs(false)
  }

  const addItem    = () => setItems([...items, { id: genId(), type: 'servico', desc: '', qty: 1, unitPrice: '' }])
  const removeItem = (iid) => setItems(items.filter((i) => i.id !== iid))
  const updateItem = (iid, field, value) =>
    setItems(items.map((i) => (i.id === iid ? { ...i, [field]: value } : i)))

  return (
    <Layout title={genOsNum(os.num)} titleHighlight={`· ${client?.name ?? ''}`} currentPage="os">
      <div className="back-link" onClick={() => navigate('os')}>
        {Icons.arrowLeft} Voltar para OS
      </div>

      {/* DETAIL HEADER */}
      <div className="detail-header">
        <div className="detail-header-main">
          <div className="detail-os-number">{genOsNum(os.num)}</div>
          <div style={{ marginBottom: 16 }}>
            <Badge status={os.status} />
          </div>
          <div className="detail-meta">
            <div className="detail-meta-row">
              <span className="detail-meta-label">Cliente</span>
              <span className="detail-meta-value">{client?.name ?? '—'}</span>
            </div>
            <div className="detail-meta-row">
              <span className="detail-meta-label">Veículo</span>
              <span className="detail-meta-value">{vehicle?.model ?? '—'}</span>
            </div>
            <div className="detail-meta-row">
              <span className="detail-meta-label">Placa</span>
              <span className="td-plate">{vehicle?.plate ?? '—'}</span>
            </div>
            <div className="detail-meta-row">
              <span className="detail-meta-label">Criada</span>
              <span className="td-dim">{formatDate(os.createdAt)}</span>
            </div>
          </div>
        </div>
        <div className="detail-total-wrap">
          <div className="detail-total-label">Total da OS</div>
          <div className="detail-total-value">{formatCurrency(total)}</div>
        </div>
      </div>

      {/* STATUS */}
      <div className="card spacer">
        <div className="section-label">Alterar Status</div>
        <div className="status-btn-group mt8">
          {Object.entries(STATUS_LABELS).map(([k, v]) => (
            <button
              key={k}
              className={`status-btn ${os.status === k ? STATUS_BTN_CLASS[k] : ''}`}
              onClick={() => setStatus(k)}
            >
              {os.status === k && Icons.check} {v}
            </button>
          ))}
        </div>
      </div>

      {/* ITEMS */}
      <div className="card spacer">
        <div className="page-header" style={{ marginBottom: 8 }}>
          <div className="section-label" style={{ marginBottom: 0 }}>Itens da OS</div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn btn-ghost btn-sm" onClick={addItem}>
              {Icons.plus} Adicionar
            </button>
            <button className="btn btn-primary btn-sm" onClick={saveChanges}>
              Salvar Alterações
            </button>
          </div>
        </div>

        <ItemRowHeader />

        {items.map((item) => (
          <ItemRow
            key={item.id}
            item={item}
            onChange={updateItem}
            onRemove={removeItem}
            disableRemove={items.length === 1}
          />
        ))}

        <div className="total-line">
          <span className="total-line-label">Total</span>
          <span className="total-line-value">{formatCurrency(total)}</span>
        </div>
      </div>

      {/* OBSERVATIONS */}
      <div className="card">
        <div className="page-header" style={{ marginBottom: 10 }}>
          <div className="section-label" style={{ marginBottom: 0 }}>
            Observações / Diagnóstico
          </div>
          {!editObs && (
            <button className="btn btn-ghost btn-sm" onClick={() => setEditObs(true)}>
              Editar
            </button>
          )}
        </div>

        {editObs ? (
          <>
            <textarea
              className="form-textarea"
              value={obs}
              onChange={(e) => setObs(e.target.value)}
              rows={4}
            />
            <div style={{ display: 'flex', gap: 8, marginTop: 10, justifyContent: 'flex-end' }}>
              <button className="btn btn-ghost btn-sm" onClick={() => { setObs(os.observations); setEditObs(false) }}>
                Cancelar
              </button>
              <button className="btn btn-primary btn-sm" onClick={saveChanges}>
                Salvar
              </button>
            </div>
          </>
        ) : (
          <p style={{ color: obs ? 'var(--white)' : 'var(--gray2)', fontSize: 13, lineHeight: 1.7 }}>
            {obs || 'Nenhuma observação registrada.'}
          </p>
        )}
      </div>

    </Layout>
  )
}
