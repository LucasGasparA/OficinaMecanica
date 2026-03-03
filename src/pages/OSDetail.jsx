import { useState, useEffect } from 'react'
import { useStore }            from '../store/useStore'
import { useRouter }           from '../router/useRouter'
import { useToast }            from '../store/useToast'
import { Layout }              from '../components/layout/Layout'
import { Badge, PaymentBadge } from '../components/ui/Badge'
import { FormField }           from '../components/ui/FormField'
import { Modal }               from '../components/ui/Modal'
import { ItemRow, ItemRowHeader } from '../components/os/ItemRow'
import { Icons }               from '../components/ui/Icons'
import { formatDate, formatCurrency } from '../utils/formatters'
import {
  calcTotal, genId, genOsNum,
  STATUS_LABELS, STATUS_BTN_CLASS,
  PAYMENT_METHOD_LABELS,
  calcTotalPaid, calcBalance, getPaymentStatus,
} from '../utils/osHelpers'
import { buildOsPdf } from '../lib/pdf'

export default function OSDetail({ id }) {
  const { getOS, getClient, getVehicle, osPayments, dispatch } = useStore()
  const { navigate } = useRouter()
  const toast = useToast()

  const os       = getOS(id)
  const payments = osPayments(id)

  const [items,   setItems]   = useState(os?.items ?? [])
  const [obs,     setObs]     = useState(os?.observations ?? '')
  const [editObs, setEditObs] = useState(false)

  // Payment modal
  const [payModal,  setPayModal]  = useState(false)
  const [payForm,   setPayForm]   = useState({ amount: '', method: 'pix', date: new Date().toISOString().slice(0,10), note: '' })
  const [payErrors, setPayErrors] = useState({})

  useEffect(() => {
    if (os) { setItems(os.items); setObs(os.observations) }
  }, [id])

  if (!os) return (
    <Layout title="OS" currentPage="os">
      <div className="back-link" onClick={() => navigate('os')}>{Icons.arrowLeft} Voltar</div>
      <div className="empty-state"><div className="empty-state-text">Ordem de Serviço não encontrada.</div></div>
    </Layout>
  )

  const client  = getClient(os.clientId)
  const vehicle = getVehicle(os.vehicleId)
  const total   = calcTotal(items)
  const totalPaid     = calcTotalPaid(payments)
  const balance       = calcBalance(total, payments)
  const paymentStatus = getPaymentStatus(total, payments)

  const setStatus = (status) => {
    dispatch({ type: 'UPDATE_OS_STATUS', id, status })
    toast(`Status atualizado para "${STATUS_LABELS[status]}"`)
  }

  const saveChanges = () => {
    dispatch({ type: 'UPDATE_OS', id, payload: { items, observations: obs } })
    toast('OS atualizada!')
    setEditObs(false)
  }

  const addItem    = () => setItems([...items, { id: genId(), type: 'servico', desc: '', qty: 1, unitPrice: '' }])
  const removeItem = (iid) => setItems(items.filter((i) => i.id !== iid))
  const updateItem = (iid, field, value) => setItems(items.map((i) => i.id === iid ? { ...i, [field]: value } : i))

  // Payment handlers
  const validatePay = () => {
    const e = {}
    if (!payForm.amount || parseFloat(payForm.amount) <= 0) e.amount = 'Valor obrigatório'
    return e
  }
  const addPayment = () => {
    const e = validatePay()
    if (Object.keys(e).length) { setPayErrors(e); return }
    dispatch({ type: 'ADD_PAYMENT', payload: { osId: id, ...payForm, amount: parseFloat(payForm.amount), date: new Date(payForm.date + 'T12:00:00').toISOString() } })
    toast('Pagamento registrado!')
    setPayModal(false)
    setPayForm({ amount: '', method: 'pix', date: new Date().toISOString().slice(0,10), note: '' })
    setPayErrors({})
  }
  const deletePayment = (pid) => {
    dispatch({ type: 'DELETE_PAYMENT', id: pid })
    toast('Pagamento removido!')
  }

  // PDF
  const exportPdf = (type) => {
    // If generating quotation and status is not yet aprovacao, set it
    if (type === 'orcamento' && os.status !== 'aprovacao' && os.status !== 'finalizada') {
      dispatch({ type: 'UPDATE_OS_STATUS', id, status: 'aprovacao' })
    }
    buildOsPdf(os, client, vehicle, type)
    toast(`PDF de ${type === 'orcamento' ? 'orçamento' : 'OS'} gerado!`)
  }

  return (
    <Layout title={genOsNum(os.num)} titleHighlight={`· ${client?.name ?? ''}`} currentPage="os">
      <div className="back-link" onClick={() => navigate('os')}>{Icons.arrowLeft} Voltar para OS</div>

      {/* DETAIL HEADER */}
      <div className="detail-header">
        <div className="detail-header-main">
          <div className="detail-os-number">{genOsNum(os.num)}</div>
          <div style={{ display: 'flex', gap: 8, marginBottom: 14, alignItems: 'center', flexWrap: 'wrap' }}>
            <Badge status={os.status} />
            <PaymentBadge status={paymentStatus} />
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
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 12 }}>
          <div className="detail-total-wrap">
            <div className="detail-total-label">Total da OS</div>
            <div className="detail-total-value">{formatCurrency(total)}</div>
          </div>
          {/* PDF BUTTONS */}
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
            <button className="btn btn-ghost btn-sm" onClick={() => exportPdf('os')}>
              {Icons.pdf} Exportar OS (PDF)
            </button>
            <button className="btn btn-ghost btn-sm" onClick={() => exportPdf('orcamento')}>
              {Icons.pdf} Gerar Orçamento (PDF)
            </button>
          </div>
        </div>
      </div>

      {/* STATUS */}
      <div className="card spacer">
        <div className="section-label">Alterar Status</div>
        <div className="status-btn-group mt8">
          {Object.entries(STATUS_LABELS).map(([k, v]) => (
            <button key={k} className={`status-btn ${os.status === k ? STATUS_BTN_CLASS[k] : ''}`} onClick={() => setStatus(k)}>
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
            <button className="btn btn-ghost btn-sm" onClick={addItem}>{Icons.plus} Adicionar</button>
            <button className="btn btn-primary btn-sm" onClick={saveChanges}>Salvar Alterações</button>
          </div>
        </div>
        <ItemRowHeader />
        {items.map((item) => (
          <ItemRow key={item.id} item={item} onChange={updateItem} onRemove={removeItem} disableRemove={items.length === 1} />
        ))}
        <div className="total-line">
          <span className="total-line-label">Total</span>
          <span className="total-line-value">{formatCurrency(total)}</span>
        </div>
      </div>

      {/* PAYMENTS */}
      <div className="card spacer">
        <div className="page-header" style={{ marginBottom: 12 }}>
          <div className="section-label" style={{ marginBottom: 0 }}>Pagamentos</div>
          <button className="btn btn-primary btn-sm" onClick={() => setPayModal(true)}>{Icons.money} Registrar Pagamento</button>
        </div>

        {/* Payment rows */}
        {payments.length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
            {payments.map((p) => (
              <div key={p.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                <span className="td-dim" style={{ width: 80, fontSize: 11 }}>{new Date(p.date).toLocaleDateString('pt-BR')}</span>
                <span className={`badge ${p.method === 'pix' ? 'badge-finalizada' : p.method === 'cartao' ? 'badge-execucao' : 'badge-aberta'}`}>
                  {PAYMENT_METHOD_LABELS[p.method] ?? p.method}
                </span>
                {p.note && <span className="td-dim" style={{ flex: 1, fontSize: 12 }}>{p.note}</span>}
                <span className="font-mono text-yellow" style={{ marginLeft: 'auto' }}>{formatCurrency(p.amount)}</span>
                <button className="btn btn-danger btn-icon btn-sm" onClick={() => deletePayment(p.id)}>{Icons.trash}</button>
              </div>
            ))}
          </div>
        ) : (
          <p style={{ color: 'var(--gray2)', fontSize: 13 }}>Nenhum pagamento registrado.</p>
        )}

        {/* Balance summary */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 24, paddingTop: 14, marginTop: 8, borderTop: '1px solid var(--border)' }}>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: 11, color: 'var(--gray)', textTransform: 'uppercase', letterSpacing: 1 }}>Pago</div>
            <div style={{ fontFamily: 'var(--font-mono)', color: 'var(--green)', fontSize: 16, fontWeight: 700 }}>{formatCurrency(totalPaid)}</div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: 11, color: 'var(--gray)', textTransform: 'uppercase', letterSpacing: 1 }}>Saldo</div>
            <div style={{ fontFamily: 'var(--font-mono)', color: balance > 0 ? 'var(--orange)' : 'var(--green)', fontSize: 16, fontWeight: 700 }}>{formatCurrency(balance)}</div>
          </div>
        </div>
      </div>

      {/* OBSERVATIONS */}
      <div className="card">
        <div className="page-header" style={{ marginBottom: 10 }}>
          <div className="section-label" style={{ marginBottom: 0 }}>Observações / Diagnóstico</div>
          {!editObs && <button className="btn btn-ghost btn-sm" onClick={() => setEditObs(true)}>Editar</button>}
        </div>
        {editObs ? (
          <>
            <textarea className="form-textarea" value={obs} onChange={(e) => setObs(e.target.value)} rows={4} />
            <div style={{ display: 'flex', gap: 8, marginTop: 10, justifyContent: 'flex-end' }}>
              <button className="btn btn-ghost btn-sm" onClick={() => { setObs(os.observations); setEditObs(false) }}>Cancelar</button>
              <button className="btn btn-primary btn-sm" onClick={saveChanges}>Salvar</button>
            </div>
          </>
        ) : (
          <p style={{ color: obs ? 'var(--white)' : 'var(--gray2)', fontSize: 13, lineHeight: 1.7 }}>
            {obs || 'Nenhuma observação registrada.'}
          </p>
        )}
      </div>

      {/* PAY MODAL */}
      {payModal && (
        <Modal
          title="Registrar Pagamento"
          onClose={() => setPayModal(false)}
          footer={
            <>
              <button className="btn btn-ghost" onClick={() => setPayModal(false)}>Cancelar</button>
              <button className="btn btn-primary" onClick={addPayment}>Registrar</button>
            </>
          }
        >
          <div className="form-grid" style={{ gap: 14 }}>
            <div className="form-grid form-grid-2">
              <FormField label="Valor (R$)*" error={payErrors.amount}>
                <input className="form-input" type="number" min="0" step="0.01"
                  value={payForm.amount}
                  onChange={(e) => setPayForm({ ...payForm, amount: e.target.value })}
                  placeholder={formatCurrency(Math.max(0, balance))}
                />
              </FormField>
              <FormField label="Data">
                <input type="date" className="form-input" value={payForm.date} onChange={(e) => setPayForm({ ...payForm, date: e.target.value })} />
              </FormField>
            </div>
            <FormField label="Método">
              <select className="form-select" value={payForm.method} onChange={(e) => setPayForm({ ...payForm, method: e.target.value })}>
                <option value="pix">PIX</option>
                <option value="cartao">Cartão</option>
                <option value="dinheiro">Dinheiro</option>
              </select>
            </FormField>
            <FormField label="Observação">
              <input className="form-input" value={payForm.note} onChange={(e) => setPayForm({ ...payForm, note: e.target.value })} placeholder="Opcional" />
            </FormField>
            <div style={{ background: 'var(--surface2)', borderRadius: 4, padding: '10px 14px', fontSize: 12, color: 'var(--gray)' }}>
              Saldo em aberto: <strong style={{ color: 'var(--yellow)' }}>{formatCurrency(Math.max(0, balance))}</strong>
            </div>
          </div>
        </Modal>
      )}
    </Layout>
  )
}
