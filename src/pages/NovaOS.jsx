import { useState }     from 'react'
import { useStore }     from '../store/useStore'
import { useRouter }    from '../router/useRouter'
import { useToast }     from '../store/useToast'
import { Layout }       from '../components/layout/Layout'
import { FormField }    from '../components/ui/FormField'
import { ItemRow, ItemRowHeader } from '../components/os/ItemRow'
import { Icons }        from '../components/ui/Icons'
import { formatCurrency } from '../utils/formatters'
import { calcTotal, genId } from '../utils/osHelpers'

function newItem() {
  return { id: genId(), type: 'servico', desc: '', qty: 1, unitPrice: '' }
}

export default function NovaOS({ initClientId = '', initVehicleId = '' }) {
  const { clients, clientVehicles, dispatch } = useStore()
  const { navigate } = useRouter()
  const toast = useToast()

  const [clientId,  setClientId]  = useState(initClientId)
  const [vehicleId, setVehicleId] = useState(initVehicleId)
  const [obs,       setObs]       = useState('')
  const [items,     setItems]     = useState([newItem()])
  const [errors,    setErrors]    = useState({})

  const vehicles = clientVehicles(clientId)
  const total    = calcTotal(items)

  const handleClientChange = (id) => {
    setClientId(id)
    setVehicleId('')
  }

  const addItem    = () => setItems([...items, newItem()])
  const removeItem = (id) => setItems(items.filter((i) => i.id !== id))
  const updateItem = (id, field, value) =>
    setItems(items.map((i) => (i.id === id ? { ...i, [field]: value } : i)))

  const validate = () => {
    const e = {}
    if (!clientId)  e.clientId  = 'Selecione um cliente'
    if (!vehicleId) e.vehicleId = 'Selecione um veículo'
    if (items.some((i) => !i.desc.trim())) e.items = 'Preencha a descrição de todos os itens'
    return e
  }

  const save = () => {
    const e = validate()
    if (Object.keys(e).length) { setErrors(e); return }
    dispatch({
      type: 'ADD_OS',
      payload: { clientId, vehicleId, observations: obs, items, status: 'aberta' },
    })
    toast('OS criada com sucesso!')
    navigate('os')
  }

  return (
    <Layout title="Nova" titleHighlight="Ordem de Serviço" currentPage="os">
      <div className="back-link" onClick={() => navigate('os')}>
        {Icons.arrowLeft} Voltar para OS
      </div>

      {/* IDENTIFICATION */}
      <div className="card spacer">
        <div className="section-label">Identificação</div>
        <div className="form-grid form-grid-2 mt16">
          <FormField label="Cliente*" error={errors.clientId}>
            <select
              className="form-select"
              value={clientId}
              onChange={(e) => handleClientChange(e.target.value)}
            >
              <option value="">Selecionar cliente...</option>
              {clients.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </FormField>
          <FormField label="Veículo*" error={errors.vehicleId}>
            <select
              className="form-select"
              value={vehicleId}
              onChange={(e) => setVehicleId(e.target.value)}
              disabled={!clientId}
            >
              <option value="">Selecionar veículo...</option>
              {vehicles.map((v) => (
                <option key={v.id} value={v.id}>{v.plate} — {v.model}</option>
              ))}
            </select>
          </FormField>
        </div>
        <div className="mt16">
          <FormField label="Observações / Diagnóstico">
            <textarea
              className="form-textarea"
              value={obs}
              onChange={(e) => setObs(e.target.value)}
              placeholder="Descreva o problema relatado pelo cliente, diagnóstico inicial..."
            />
          </FormField>
        </div>
      </div>

      {/* ITEMS */}
      <div className="card spacer">
        <div className="section-label">Itens da OS</div>
        {errors.items && <div className="form-error mt8">{errors.items}</div>}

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

        <div className="mt16">
          <button className="btn btn-ghost btn-sm" onClick={addItem}>
            {Icons.plus} Adicionar Item
          </button>
        </div>

        <div className="total-line">
          <span className="total-line-label">Total Geral</span>
          <span className="total-line-value">{formatCurrency(total)}</span>
        </div>
      </div>

      {/* ACTIONS */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
        <button className="btn btn-ghost" onClick={() => navigate('os')}>Cancelar</button>
        <button className="btn btn-primary" onClick={save}>Criar Ordem de Serviço</button>
      </div>

    </Layout>
  )
}
