import { useStore }        from '../store/useStore'
import { useRouter }       from '../router/useRouter'
import { Layout }          from '../components/layout/Layout'
import { Badge }           from '../components/ui/Badge'
import { StatCard }        from '../components/ui/StatCard'
import { Icons }           from '../components/ui/Icons'
import { formatDate, formatCurrency } from '../utils/formatters'
import { calcTotal, genOsNum }        from '../utils/osHelpers'

export default function VeiculoDetail({ id }) {
  const { getVehicle, getClient, vehicleOrders } = useStore()
  const { navigate } = useRouter()

  const vehicle = getVehicle(id)
  const client  = vehicle ? getClient(vehicle.clientId) : null
  const orders  = vehicle ? vehicleOrders(id) : []
  const sorted  = [...orders].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))

  const totalGasto = orders
    .filter((o) => o.status === 'finalizada')
    .reduce((s, o) => s + calcTotal(o.items), 0)

  if (!vehicle) return (
    <Layout title="Veículo" currentPage="veiculos">
      <div className="back-link" onClick={() => navigate('veiculos')}>{Icons.arrowLeft} Voltar</div>
      <div className="empty-state"><div className="empty-state-text">Veículo não encontrado.</div></div>
    </Layout>
  )

  return (
    <Layout title="Veículo" titleHighlight={vehicle.plate} currentPage="veiculos">
      <div className="back-link" onClick={() => navigate('veiculos')}>
        {Icons.arrowLeft} Voltar para Veículos
      </div>

      {/* VEHICLE HEADER */}
      <div className="detail-header spacer">
        <div className="detail-header-main">
          <div className="detail-os-number">{vehicle.plate}</div>
          <div className="detail-meta">
            <div className="detail-meta-row">
              <span className="detail-meta-label">Modelo</span>
              <span className="detail-meta-value">{vehicle.model}</span>
            </div>
            <div className="detail-meta-row">
              <span className="detail-meta-label">Ano</span>
              <span className="detail-meta-value">{vehicle.year || '—'}</span>
            </div>
            <div className="detail-meta-row">
              <span className="detail-meta-label">KM</span>
              <span className="detail-meta-value">{parseInt(vehicle.km || 0).toLocaleString('pt-BR')} km</span>
            </div>
            <div className="detail-meta-row">
              <span className="detail-meta-label">Cliente</span>
              <span
                className="detail-meta-value"
                style={{ color: 'var(--yellow)', cursor: 'pointer', textDecoration: 'underline' }}
                onClick={() => navigate('cliente-detail', { id: vehicle.clientId })}
              >
                {client?.name ?? '—'}
              </span>
            </div>
          </div>
        </div>
        <div>
          <button
            className="btn btn-primary"
            onClick={() => navigate('nova-os', { clientId: vehicle.clientId, vehicleId: vehicle.id })}
          >
            {Icons.plus} Abrir OS para este Veículo
          </button>
        </div>
      </div>

      {/* STATS */}
      <div className="grid-2 spacer" style={{ maxWidth: 480 }}>
        <StatCard label="Total em OS" value={formatCurrency(totalGasto)} color="yellow" icon="R$" sub="soma das OS finalizadas" />
        <StatCard label="Total de OS"  value={orders.length}             icon="OS"  sub="histório completo" />
      </div>

      {/* OS HISTORY */}
      <div className="section-label">Histórico de Ordens de Serviço</div>
      <div className="table-wrap">
        <table>
          <thead>
            <tr><th>Nº OS</th><th>Status</th><th>Data</th><th>Total</th></tr>
          </thead>
          <tbody>
            {sorted.map((os) => (
              <tr key={os.id} onClick={() => navigate('os-detail', { id: os.id })}>
                <td><span className="td-mono">{genOsNum(os.num)}</span></td>
                <td><Badge status={os.status} /></td>
                <td className="td-dim">{formatDate(os.createdAt)}</td>
                <td><span className="font-mono text-yellow">{formatCurrency(calcTotal(os.items))}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
        {sorted.length === 0 && (
          <div className="empty-state">
            <div className="empty-state-icon">📋</div>
            <div className="empty-state-text">Nenhuma OS para este veículo</div>
          </div>
        )}
      </div>
    </Layout>
  )
}
