import { useState }      from 'react'
import { useStore }      from '../store/useStore'
import { useRouter }     from '../router/useRouter'
import { useToast }      from '../store/useToast'
import { Layout }        from '../components/layout/Layout'
import { Modal }         from '../components/ui/Modal'
import { FormField }     from '../components/ui/FormField'
import { Badge }         from '../components/ui/Badge'
import { Icons }         from '../components/ui/Icons'
import { formatDate, formatCurrency } from '../utils/formatters'
import { calcTotal, genOsNum }        from '../utils/osHelpers'

export default function ClienteDetail({ id }) {
  const { getClient, clientVehicles, orders, dispatch } = useStore()
  const { navigate } = useRouter()
  const toast = useToast()

  const client   = getClient(id)
  const vehicles = clientVehicles(id)

  const [modal, setModal] = useState(false)
  const [vForm, setVForm] = useState({ plate: '', model: '', year: '', km: '' })
  const [vErr,  setVErr]  = useState({})

  if (!client) return (
    <Layout title="Cliente" currentPage="clientes">
      <div className="back-link" onClick={() => navigate('clientes')}>
        {Icons.arrowLeft} Voltar para Clientes
      </div>
      <div className="empty-state">
        <div className="empty-state-text">Cliente não encontrado.</div>
      </div>
    </Layout>
  )

  const clientOrders = orders.filter((o) => o.clientId === id)

  const saveVehicle = () => {
    const e = {}
    if (!vForm.plate.trim()) e.plate = 'Placa obrigatória'
    if (!vForm.model.trim()) e.model = 'Modelo obrigatório'
    if (Object.keys(e).length) { setVErr(e); return }
    dispatch({ type: 'ADD_VEHICLE', payload: { ...vForm, clientId: id } })
    toast('Veículo adicionado!')
    setModal(false)
    setVForm({ plate: '', model: '', year: '', km: '' })
    setVErr({})
  }

  return (
    <Layout title="Cliente" titleHighlight={client.name} currentPage="clientes">
      <div className="back-link" onClick={() => navigate('clientes')}>
        {Icons.arrowLeft} Voltar para Clientes
      </div>

      {/* CLIENT INFO */}
      <div className="card spacer">
        <div className="section-label">Dados do Cliente</div>
        <div className="form-grid form-grid-4" style={{ marginTop: 12 }}>
          <InfoBlock label="Nome"      value={client.name} />
          <InfoBlock label="Telefone"  value={client.phone} />
          <InfoBlock label="E-mail"    value={client.email || '—'} />
          <InfoBlock label="CPF"       value={client.cpf   || '—'} />
        </div>
      </div>

      {/* VEHICLES */}
      <div className="page-header">
        <div className="section-label" style={{ marginBottom: 0 }}>
          Veículos ({vehicles.length})
        </div>
        <button className="btn btn-ghost btn-sm" onClick={() => setModal(true)}>
          {Icons.plus} Adicionar Veículo
        </button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 24 }}>
        {vehicles.map((v) => (
          <div key={v.id} className="vehicle-card">
            <div className="vehicle-info">
              <div className="vehicle-model">{v.model}</div>
              <div className="vehicle-details">
                Ano {v.year} · {parseInt(v.km).toLocaleString('pt-BR')} km
              </div>
            </div>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
              <span className="td-plate">{v.plate}</span>
              <button
                className="btn btn-ghost btn-sm"
                onClick={() => navigate('nova-os', { clientId: id, vehicleId: v.id })}
              >
                Abrir OS
              </button>
            </div>
          </div>
        ))}
        {vehicles.length === 0 && (
          <div className="card" style={{ textAlign: 'center', padding: '32px', color: 'var(--gray2)' }}>
            Nenhum veículo cadastrado para este cliente.
          </div>
        )}
      </div>

      {/* CLIENT OS */}
      {clientOrders.length > 0 && (
        <>
          <div className="section-label">
            Ordens de Serviço ({clientOrders.length})
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Nº OS</th><th>Placa</th><th>Status</th><th>Total</th><th>Data</th>
                </tr>
              </thead>
              <tbody>
                {clientOrders.map((os) => {
                  const veh = vehicles.find((v) => v.id === os.vehicleId)
                  return (
                    <tr key={os.id} onClick={() => navigate('os-detail', { id: os.id })}>
                      <td><span className="td-mono">{genOsNum(os.num)}</span></td>
                      <td><span className="td-plate">{veh?.plate ?? '—'}</span></td>
                      <td><Badge status={os.status} /></td>
                      <td><span className="font-mono text-yellow">{formatCurrency(calcTotal(os.items))}</span></td>
                      <td className="td-dim">{formatDate(os.createdAt)}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* MODAL VEHICLE */}
      {modal && (
        <Modal
          title="Adicionar Veículo"
          onClose={() => setModal(false)}
          footer={
            <>
              <button className="btn btn-ghost" onClick={() => setModal(false)}>Cancelar</button>
              <button className="btn btn-primary" onClick={saveVehicle}>Salvar Veículo</button>
            </>
          }
        >
          <div className="form-grid" style={{ gap: 14 }}>
            <div className="form-grid form-grid-2">
              <FormField label="Placa*" error={vErr.plate}>
                <input
                  className="form-input"
                  value={vForm.plate}
                  onChange={(e) => setVForm({ ...vForm, plate: e.target.value.toUpperCase() })}
                  placeholder="ABC-1234"
                />
              </FormField>
              <FormField label="Modelo*" error={vErr.model}>
                <input
                  className="form-input"
                  value={vForm.model}
                  onChange={(e) => setVForm({ ...vForm, model: e.target.value })}
                  placeholder="Ex: Honda Civic"
                />
              </FormField>
            </div>
            <div className="form-grid form-grid-2">
              <FormField label="Ano">
                <input
                  className="form-input"
                  value={vForm.year}
                  onChange={(e) => setVForm({ ...vForm, year: e.target.value })}
                  placeholder="2023"
                />
              </FormField>
              <FormField label="KM Atual">
                <input
                  className="form-input"
                  value={vForm.km}
                  onChange={(e) => setVForm({ ...vForm, km: e.target.value })}
                  placeholder="50000"
                />
              </FormField>
            </div>
          </div>
        </Modal>
      )}
    </Layout>
  )
}

function InfoBlock({ label, value }) {
  return (
    <div>
      <div className="form-label" style={{ marginBottom: 4 }}>{label}</div>
      <div style={{ fontSize: 14, fontWeight: 500 }}>{value}</div>
    </div>
  )
}
