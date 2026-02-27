import { useState }     from 'react'
import { useStore }     from '../store/useStore'
import { useRouter }    from '../router/useRouter'
import { Layout }       from '../components/layout/Layout'
import { Badge }        from '../components/ui/Badge'
import { Icons }        from '../components/ui/Icons'
import { formatDate, formatCurrency } from '../utils/formatters'
import { calcTotal, genOsNum, STATUS_LABELS } from '../utils/osHelpers'

const FILTERS = [
  ['all',        'Todas'],
  ['aberta',     'Abertas'],
  ['execucao',   'Em Execução'],
  ['aprovacao',  'Ag. Aprovação'],
  ['finalizada', 'Finalizadas'],
]

export default function OSList() {
  const { orders, getClient, getVehicle } = useStore()
  const { navigate } = useRouter()

  const [search,       setSearch]       = useState('')
  const [filterStatus, setFilterStatus] = useState('all')

  const filtered = orders.filter((os) => {
    const client  = getClient(os.clientId)
    const vehicle = getVehicle(os.vehicleId)
    const q = search.toLowerCase()
    const matchSearch =
      !q ||
      genOsNum(os.num).toLowerCase().includes(q) ||
      (client?.name ?? '').toLowerCase().includes(q) ||
      (vehicle?.plate ?? '').toLowerCase().includes(q)
    const matchStatus = filterStatus === 'all' || os.status === filterStatus
    return matchSearch && matchStatus
  })

  const sorted = [...filtered].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))

  return (
    <Layout title="Ordens de" titleHighlight="Serviço" currentPage="os">

      <div className="toolbar">
        <div className="toolbar-left">
          <div className="search-wrap" style={{ flex: 1, maxWidth: 300 }}>
            {Icons.search}
            <input
              className="form-input search-input"
              placeholder="Buscar por OS, cliente ou placa..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="filter-tabs">
            {FILTERS.map(([v, l]) => (
              <button
                key={v}
                className={`filter-tab ${filterStatus === v ? 'active' : ''}`}
                onClick={() => setFilterStatus(v)}
              >
                {l}
              </button>
            ))}
          </div>
        </div>
        <div className="toolbar-right">
          <button className="btn btn-primary" onClick={() => navigate('nova-os')}>
            {Icons.plus} Nova OS
          </button>
        </div>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Nº OS</th>
              <th>Cliente</th>
              <th>Placa</th>
              <th>Status</th>
              <th>Total</th>
              <th>Data</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((os) => {
              const client  = getClient(os.clientId)
              const vehicle = getVehicle(os.vehicleId)
              return (
                <tr key={os.id} onClick={() => navigate('os-detail', { id: os.id })}>
                  <td><span className="td-mono">{genOsNum(os.num)}</span></td>
                  <td style={{ fontWeight: 500 }}>{client?.name ?? '—'}</td>
                  <td><span className="td-plate">{vehicle?.plate ?? '—'}</span></td>
                  <td><Badge status={os.status} /></td>
                  <td><span className="font-mono text-yellow">{formatCurrency(calcTotal(os.items))}</span></td>
                  <td><span className="td-dim">{formatDate(os.createdAt)}</span></td>
                </tr>
              )
            })}
          </tbody>
        </table>
        {sorted.length === 0 && (
          <div className="empty-state">
            <div className="empty-state-icon">📋</div>
            <div className="empty-state-text">Nenhuma OS encontrada</div>
          </div>
        )}
      </div>

    </Layout>
  )
}
