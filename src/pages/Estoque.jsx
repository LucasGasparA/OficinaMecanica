import { useState }      from 'react'
import { useStore }      from '../store/useStore'
import { useToast }      from '../store/useToast'
import { Layout }        from '../components/layout/Layout'
import { Modal }         from '../components/ui/Modal'
import { FormField }     from '../components/ui/FormField'
import { Icons }         from '../components/ui/Icons'
import { formatCurrency} from '../utils/formatters'
import { SHOP_CONFIG }   from '../config/shop'

const EMPTY_FORM = { name: '', sku: '', qty: '', cost: '', price: '' }

export default function Estoque() {
  const { parts, dispatch } = useStore()
  const toast = useToast()

  const [search,   setSearch]   = useState('')
  const [modal,    setModal]    = useState(false)  // 'add' | 'edit' | false
  const [editPart, setEditPart] = useState(null)
  const [form,     setForm]     = useState(EMPTY_FORM)
  const [errors,   setErrors]   = useState({})
  const [confirmDel, setConfirmDel] = useState(null)

  const filtered = parts.filter((p) =>
    !search || p.name.toLowerCase().includes(search.toLowerCase()) || (p.sku || '').toLowerCase().includes(search.toLowerCase())
  )

  const validate = () => {
    const e = {}
    if (!form.name.trim()) e.name = 'Nome obrigatório'
    if (!form.qty && form.qty !== 0)  e.qty  = 'Quantidade obrigatória'
    if (parseFloat(form.qty) < 0)     e.qty  = 'Quantidade não pode ser negativa'
    if (!form.price && form.price !== 0) e.price = 'Preço de venda obrigatório'
    return e
  }

  const openAdd = () => {
    setEditPart(null); setForm(EMPTY_FORM); setErrors({})
    setModal('add')
  }
  const openEdit = (part, e) => {
    e.stopPropagation()
    setEditPart(part)
    setForm({ name: part.name, sku: part.sku || '', qty: String(part.qty), cost: String(part.cost || ''), price: String(part.price || '') })
    setErrors({})
    setModal('edit')
  }

  const save = () => {
    const e = validate()
    if (Object.keys(e).length) { setErrors(e); return }
    const payload = {
      name:  form.name.trim(),
      sku:   form.sku.trim(),
      qty:   parseFloat(form.qty) || 0,
      cost:  parseFloat(form.cost) || 0,
      price: parseFloat(form.price) || 0,
    }
    if (modal === 'add') {
      dispatch({ type: 'ADD_PART', payload })
      toast('Peça cadastrada!')
    } else {
      dispatch({ type: 'UPDATE_PART', id: editPart.id, payload })
      toast('Peça atualizada!')
    }
    setModal(false)
  }

  const doDelete = (id) => {
    dispatch({ type: 'DELETE_PART', id })
    toast('Peça removida!')
    setConfirmDel(null)
  }

  const LOW = SHOP_CONFIG.lowStockThreshold

  return (
    <Layout title="Estoque" currentPage="estoque">
      <div className="toolbar">
        <div className="toolbar-left">
          <div className="search-wrap" style={{ flex: 1, maxWidth: 320 }}>
            {Icons.search}
            <input
              className="form-input search-input"
              placeholder="Buscar por nome ou SKU..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
        <div className="toolbar-right">
          <button className="btn btn-primary" onClick={openAdd}>{Icons.plus} Nova Peça</button>
        </div>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Nome</th>
              <th>SKU</th>
              <th>Quantidade</th>
              <th>Custo</th>
              <th>Preço Venda</th>
              <th>Margem</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((p) => {
              const isLow    = (parseFloat(p.qty) || 0) < LOW
              const margin   = p.cost > 0 ? (((p.price - p.cost) / p.cost) * 100).toFixed(0) : '—'
              return (
                <tr key={p.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      {Icons.pkg}
                      <span style={{ fontWeight: 500 }}>{p.name}</span>
                    </div>
                  </td>
                  <td className="td-dim font-mono">{p.sku || '—'}</td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span className={isLow ? 'text-yellow' : ''}>{p.qty}</span>
                      {isLow && (
                        <span className="badge badge-aprovacao" style={{ gap: 4 }}>
                          {Icons.warn} Baixo
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="td-dim">{p.cost ? formatCurrency(p.cost) : '—'}</td>
                  <td><span className="font-mono text-yellow">{formatCurrency(p.price)}</span></td>
                  <td className="td-dim">{margin !== '—' ? `${margin}%` : '—'}</td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button className="btn btn-ghost btn-icon btn-sm" onClick={(e) => openEdit(p, e)}>{Icons.edit}</button>
                      <button className="btn btn-danger btn-icon btn-sm" onClick={(e) => { e.stopPropagation(); setConfirmDel(p) }}>{Icons.trash}</button>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <div className="empty-state">
            <div className="empty-state-icon">📦</div>
            <div className="empty-state-text">Nenhuma peça encontrada</div>
          </div>
        )}
      </div>

      {/* ADD / EDIT MODAL */}
      {modal && (
        <Modal
          title={modal === 'add' ? 'Nova Peça' : 'Editar Peça'}
          onClose={() => setModal(false)}
          footer={
            <>
              <button className="btn btn-ghost" onClick={() => setModal(false)}>Cancelar</button>
              <button className="btn btn-primary" onClick={save}>{modal === 'add' ? 'Cadastrar' : 'Salvar'}</button>
            </>
          }
        >
          <div className="form-grid" style={{ gap: 14 }}>
            <FormField label="Nome*" error={errors.name}>
              <input className="form-input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Nome da peça" />
            </FormField>
            <div className="form-grid form-grid-2">
              <FormField label="SKU / Referência">
                <input className="form-input" value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} placeholder="REF-001" />
              </FormField>
              <FormField label="Quantidade*" error={errors.qty}>
                <input className="form-input" type="number" min="0" value={form.qty} onChange={(e) => setForm({ ...form, qty: e.target.value })} placeholder="0" />
              </FormField>
            </div>
            <div className="form-grid form-grid-2">
              <FormField label="Custo (R$)">
                <input className="form-input" type="number" min="0" step="0.01" value={form.cost} onChange={(e) => setForm({ ...form, cost: e.target.value })} placeholder="0,00" />
              </FormField>
              <FormField label="Preço de Venda (R$)*" error={errors.price}>
                <input className="form-input" type="number" min="0" step="0.01" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} placeholder="0,00" />
              </FormField>
            </div>
          </div>
        </Modal>
      )}

      {/* CONFIRM DELETE */}
      {confirmDel && (
        <Modal
          title="Remover Peça"
          onClose={() => setConfirmDel(null)}
          footer={
            <>
              <button className="btn btn-ghost" onClick={() => setConfirmDel(null)}>Cancelar</button>
              <button className="btn btn-danger" onClick={() => doDelete(confirmDel.id)}>Confirmar Exclusão</button>
            </>
          }
        >
          <p style={{ color: 'var(--white)', lineHeight: 1.7 }}>
            Deseja remover <strong>{confirmDel.name}</strong>?<br />
            <span style={{ color: 'var(--gray)', fontSize: 12 }}>Esta ação não pode ser desfeita. O histórico de OS não será afetado.</span>
          </p>
        </Modal>
      )}
    </Layout>
  )
}
