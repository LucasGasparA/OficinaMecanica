import { useStore }       from '../store/useStore'
import { useRouter }      from '../router/useRouter'
import { Layout }         from '../components/layout/Layout'
import { StatCard }       from '../components/ui/StatCard'
import { Badge }          from '../components/ui/Badge'
import { Icons }          from '../components/ui/Icons'
import { formatCurrency, formatDate } from '../utils/formatters'
import { calcTotal, genOsNum, calcTotalPaid, getPaymentStatus } from '../utils/osHelpers'
import { SHOP_CONFIG }    from '../config/shop'

export default function Dashboard() {
  const { orders, parts, payments, getClient, getVehicle } = useStore()
  const { navigate } = useRouter()

  const abertas   = orders.filter((o) => o.status === 'aberta').length
  const execucao  = orders.filter((o) => o.status === 'execucao').length
  const aprovacao = orders.filter((o) => o.status === 'aprovacao').length
  const today     = new Date().toDateString()
  const finalHoje = orders.filter((o) => o.status === 'finalizada' && new Date(o.createdAt).toDateString() === today).length

  const recent = [...orders].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 8)

  const lowStock = parts.filter((p) => (parseFloat(p.qty) || 0) < SHOP_CONFIG.lowStockThreshold)

  return (
    <Layout title="Dashboard" currentPage="dashboard">

      {/* OS STAT CARDS */}
      <div className="grid-4 spacer">
        <StatCard label="OS Abertas"       value={abertas}   icon="OPEN" sub="aguardando atendimento" />
        <StatCard label="Em Execução"      value={execucao}  icon="RUN"  sub="em andamento agora" color="yellow" />
        <StatCard label="Ag. Aprovação"    value={aprovacao} icon="WAIT" sub="aguardando cliente" />
        <StatCard label="Finalizadas Hoje" value={finalHoje} icon="DONE" sub="concluídas no dia" />
      </div>

      {/* LOW STOCK ALERT */}
      {lowStock.length > 0 && (
        <div
          style={{ background: 'rgba(247,201,72,0.07)', border: '1px solid rgba(247,201,72,0.25)', borderRadius: 8, padding: '14px 18px', marginBottom: 24, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 12 }}
          onClick={() => navigate('estoque')}
        >
          <span style={{ color: 'var(--yellow)' }}>{Icons.warn}</span>
          <div>
            <div style={{ fontWeight: 600, fontSize: 13, color: 'var(--yellow)' }}>Alerta de Estoque Baixo</div>
            <div style={{ fontSize: 12, color: 'var(--gray)' }}>
              {lowStock.map((p) => p.name).join(', ')} — clique para ver o estoque.
            </div>
          </div>
        </div>
      )}

      {/* RECENT OS */}
      <div className="page-header">
        <div className="section-label" style={{ marginBottom: 0 }}>Ordens de Serviço Recentes</div>
        <button className="btn btn-ghost btn-sm" onClick={() => navigate('os')}>Ver todas</button>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr><th>Nº OS</th><th>Cliente</th><th>Placa</th><th>Status</th><th>Pagamento</th><th>Total</th><th>Data</th></tr>
          </thead>
          <tbody>
            {recent.map((os) => {
              const client  = getClient(os.clientId)
              const vehicle = getVehicle(os.vehicleId)
              const total   = calcTotal(os.items)
              const osPayments = payments.filter((p) => p.osId === os.id)
              const paySt   = getPaymentStatus(total, osPayments)
              return (
                <tr key={os.id} onClick={() => navigate('os-detail', { id: os.id })}>
                  <td><span className="td-mono">{genOsNum(os.num)}</span></td>
                  <td>{client?.name ?? '—'}</td>
                  <td><span className="td-plate">{vehicle?.plate ?? '—'}</span></td>
                  <td><Badge status={os.status} /></td>
                  <td>
                    <span className={`badge ${paySt === 'pago' ? 'badge-finalizada' : paySt === 'parcial' ? 'badge-execucao' : 'badge-aprovacao'}`}>
                      {paySt === 'pago' ? 'Pago' : paySt === 'parcial' ? 'Parcial' : 'Pendente'}
                    </span>
                  </td>
                  <td><span className="font-mono text-yellow">{formatCurrency(total)}</span></td>
                  <td><span className="td-dim">{formatDate(os.createdAt)}</span></td>
                </tr>
              )
            })}
          </tbody>
        </table>
        {orders.length === 0 && (
          <div className="empty-state"><div className="empty-state-text">Nenhuma OS cadastrada</div></div>
        )}
      </div>

    </Layout>
  )
}
