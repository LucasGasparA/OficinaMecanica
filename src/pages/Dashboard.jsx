import { useStore }        from '../store/useStore'
import { useRouter }       from '../router/useRouter'
import { Layout }          from '../components/layout/Layout'
import { StatCard }        from '../components/ui/StatCard'
import { Badge }           from '../components/ui/Badge'
import { formatCurrency }  from '../utils/formatters'
import { formatDate }      from '../utils/formatters'
import { calcTotal, genOsNum } from '../utils/osHelpers'

export default function Dashboard() {
  const { orders, getClient, getVehicle } = useStore()
  const { navigate } = useRouter()

  const abertas    = orders.filter((o) => o.status === 'aberta').length
  const execucao   = orders.filter((o) => o.status === 'execucao').length
  const aprovacao  = orders.filter((o) => o.status === 'aprovacao').length
  const todayStr   = new Date().toDateString()
  const finalHoje  = orders.filter(
    (o) => o.status === 'finalizada' && new Date(o.createdAt).toDateString() === todayStr
  ).length

  const recent = [...orders]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 8)

  return (
    <Layout title="Dashboard" currentPage="dashboard">

      {/* STAT CARDS */}
      <div className="grid-4 spacer">
        <StatCard label="OS Abertas"       value={abertas}   icon="OPEN" sub="aguardando atendimento" />
        <StatCard label="Em Execução"      value={execucao}  icon="RUN"  sub="em andamento agora" color="yellow" />
        <StatCard label="Ag. Aprovação"    value={aprovacao} icon="WAIT" sub="aguardando cliente" />
        <StatCard label="Finalizadas Hoje" value={finalHoje} icon="DONE" sub="concluídas no dia" />
      </div>

      {/* RECENT OS */}
      <div className="page-header">
        <div className="section-label" style={{ marginBottom: 0 }}>
          Ordens de Serviço Recentes
        </div>
        <button className="btn btn-ghost btn-sm" onClick={() => navigate('os')}>
          Ver todas
        </button>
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
            {recent.map((os) => {
              const client  = getClient(os.clientId)
              const vehicle = getVehicle(os.vehicleId)
              return (
                <tr key={os.id} onClick={() => navigate('os-detail', { id: os.id })}>
                  <td><span className="td-mono">{genOsNum(os.num)}</span></td>
                  <td>{client?.name ?? '—'}</td>
                  <td><span className="td-plate">{vehicle?.plate ?? '—'}</span></td>
                  <td><Badge status={os.status} /></td>
                  <td><span className="font-mono text-yellow">{formatCurrency(calcTotal(os.items))}</span></td>
                  <td><span className="td-dim">{formatDate(os.createdAt)}</span></td>
                </tr>
              )
            })}
          </tbody>
        </table>
        {orders.length === 0 && (
          <div className="empty-state">
            <div className="empty-state-icon">📋</div>
            <div className="empty-state-text">Nenhuma OS cadastrada</div>
          </div>
        )}
      </div>

    </Layout>
  )
}
