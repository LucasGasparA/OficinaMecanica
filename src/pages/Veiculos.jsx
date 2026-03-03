import { useState }     from 'react'
import { useStore }     from '../store/useStore'
import { useRouter }    from '../router/useRouter'
import { useToast }     from '../store/useToast'
import { Layout }       from '../components/layout/Layout'
import { Modal }        from '../components/ui/Modal'
import { FormField }    from '../components/ui/FormField'
import { Badge }        from '../components/ui/Badge'
import { Icons }        from '../components/ui/Icons'
import { formatDate }   from '../utils/formatters'
import { genOsNum }     from '../utils/osHelpers'

export default function Veiculos() {
  const { vehicles, clients, orders, getClient, isPlateUnique, dispatch } = useStore()
  const { navigate } = useRouter()
  const toast = useToast()

  const [search, setSearch]  = useState('')
  const [modal, setModal]    = useState(false)
  const [form, setForm]      = useState({ clientId: '', plate: '', model: '', year: '', km: '' })
  const [errors, setErrors]  = useState({})

  const filtered = vehicles.filter((v) => {
    const client = getClient(v.clientId)
    const q = search.toLowerCase()
    return !q ||
      v.plate.toLowerCase().includes(q) ||
      v.model.toLowerCase().includes(q) ||
      (client?.name || '').toLowerCase().includes(q)
  })

  const getLastOs = (vehicleId) => {
    const vOrders = orders
      .filter((o) => o.vehicleId === vehicleId)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    return vOrders[0] ?? null
  }

  const getActiveOs = (vehicleId) =>
    orders.find((o) => o.vehicleId === vehicleId && o.status !== 'finalizada') ?? null

  const validate = () => {
    const e = {}
    if (!form.clientId)   e.clientId = 'Selecione um cliente'
    if (!form.plate.trim()) e.plate  = 'Placa obrigatória'
    else if (!isPlateUnique(form.plate)) e.plate = 'Placa já cadastrada'
    if (!form.model.trim()) e.model  = 'Modelo obrigatório'
    return e
  }

  const save = () => {
    const e = validate()
    if (Object.keys(e).length) { setErrors(e); return }
    dispatch({ type: 'ADD_VEHICLE', payload: { ...form, plate: form.plate.toUpperCase() } })
    toast('Veículo cadastrado!')
    setModal(false)
    setForm({ clientId: '', plate: '', model: '', year: '', km: '' })
    setErrors({})
  }

  return (
    <Layout title="Veículos" currentPage="veiculos">
      <div className="toolbar">
        <div className="toolbar-left">
          <div className="search-wrap" style={{ flex: 1, maxWidth: 320 }}>
            {Icons.search}
            <input
              className="form-input search-input"
              placeholder="Buscar por placa, modelo ou cliente..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
        <div className="toolbar-right">
          <button className="btn btn-primary" onClick={() => setModal(true)}>
            {Icons.plus} Novo Veículo
          </button>
        </div>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Placa</th>
              <th>Cliente</th>
              <th>Modelo</th>
              <th>Ano</th>
              <th>KM</th>
              <th>Última OS</th>
              <th>Status Atual</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((v) => {
              const client   = getClient(v.clientId)
              const lastOs   = getLastOs(v.id)
              const activeOs = getActiveOs(v.id)
              return (
                <tr key={v.id} onClick={() => navigate('veiculo-detail', { id: v.id })}>
                  <td><span className="td-plate">{v.plate}</span></td>
                  <td style={{ fontWeight: 500 }}>{client?.name ?? '—'}</td>
                  <td>{v.model}</td>
                  <td className="td-dim">{v.year}</td>
                  <td className="td-dim">{parseInt(v.km || 0).toLocaleString('pt-BR')} km</td>
                  <td>
                    {lastOs
                      ? <span className="td-dim">{genOsNum(lastOs.num)} · {formatDate(lastOs.createdAt)}</span>
                      : <span className="td-dim">—</span>}
                  </td>
                  <td>
                    {activeOs ? <Badge status={activeOs.status} /> : <span className="td-dim">—</span>}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <div className="empty-state">
            <div className="empty-state-icon">🚗</div>
            <div className="empty-state-text">Nenhum veículo encontrado</div>
          </div>
        )}
      </div>

      {modal && (
        <Modal
          title="Novo Veículo"
          onClose={() => { setModal(false); setErrors({}) }}
          footer={
            <>
              <button className="btn btn-ghost" onClick={() => setModal(false)}>Cancelar</button>
              <button className="btn btn-primary" onClick={save}>Cadastrar Veículo</button>
            </>
          }
        >
          <div className="form-grid" style={{ gap: 14 }}>
            <FormField label="Cliente*" error={errors.clientId}>
              <select className="form-select" value={form.clientId} onChange={(e) => setForm({ ...form, clientId: e.target.value })}>
                <option value="">Selecionar cliente...</option>
                {clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </FormField>
            <div className="form-grid form-grid-2">
              <FormField label="Placa*" error={errors.plate}>
                <input className="form-input" value={form.plate} onChange={(e) => setForm({ ...form, plate: e.target.value.toUpperCase() })} placeholder="ABC-1234" />
              </FormField>
              <FormField label="Modelo*" error={errors.model}>
                <input className="form-input" value={form.model} onChange={(e) => setForm({ ...form, model: e.target.value })} placeholder="Honda Civic" />
              </FormField>
            </div>
            <div className="form-grid form-grid-2">
              <FormField label="Ano">
                <input className="form-input" value={form.year} onChange={(e) => setForm({ ...form, year: e.target.value })} placeholder="2023" />
              </FormField>
              <FormField label="KM Atual">
                <input className="form-input" value={form.km} onChange={(e) => setForm({ ...form, km: e.target.value })} placeholder="50000" />
              </FormField>
            </div>
          </div>
        </Modal>
      )}
    </Layout>
  )
}
