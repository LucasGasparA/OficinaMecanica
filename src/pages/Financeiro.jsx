import { useState }     from 'react'
import { useStore }     from '../store/useStore'
import { useRouter }    from '../router/useRouter'
import { Layout }       from '../components/layout/Layout'
import { Icons }        from '../components/ui/Icons'
import { formatCurrency } from '../utils/formatters'
import { genOsNum, PAYMENT_METHOD_LABELS } from '../utils/osHelpers'

const toDateStr = (d) => new Date(d).toLocaleDateString('pt-BR')
const toTimeStr = (d) => new Date(d).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
const todayIso  = () => new Date().toISOString().slice(0, 10)

export default function Financeiro() {
  const { payments, orders, getClient } = useStore()
  const { navigate } = useRouter()

  const [dateFilter,   setDateFilter]   = useState(todayIso())
  const [methodFilter, setMethodFilter] = useState('all')

  const filtered = payments.filter((p) => {
    const pDate = new Date(p.date).toISOString().slice(0, 10)
    return pDate === dateFilter && (methodFilter === 'all' || p.method === methodFilter)
  })

  const sorted = [...filtered].sort((a, b) => new Date(b.date) - new Date(a.date))

  const totalDay = filtered.reduce((s, p) => s + (parseFloat(p.amount) || 0), 0)
  const byMethod = ['pix', 'cartao', 'dinheiro'].map((m) => ({
    method: m,
    total:  filtered.filter((p) => p.method === m).reduce((s, p) => s + parseFloat(p.amount || 0), 0),
  }))

  const getOsInfo = (osId) => {
    const os = orders.find((o) => o.id === osId)
    const client = os ? getClient(os.clientId) : null
    return { os, client }
  }

  const isToday = dateFilter === todayIso()

  return (
    <Layout title="Financeiro" titleHighlight="· Caixa" currentPage="financeiro">

      {/* FILTERS */}
      <div className="toolbar">
        <div className="toolbar-left">
          <div className="form-group" style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            {Icons.calendar}
            <input
              type="date"
              className="form-input"
              style={{ width: 160 }}
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
            />
            {!isToday && (
              <button className="btn btn-ghost btn-sm" onClick={() => setDateFilter(todayIso())}>
                Hoje
              </button>
            )}
          </div>
          <div className="filter-tabs">
            {[['all', 'Todos'], ['pix', 'PIX'], ['cartao', 'Cartão'], ['dinheiro', 'Dinheiro']].map(([v, l]) => (
              <button key={v} className={`filter-tab ${methodFilter === v ? 'active' : ''}`} onClick={() => setMethodFilter(v)}>{l}</button>
            ))}
          </div>
        </div>
      </div>

      {/* SUMMARY CARDS */}
      <div className="grid-4 spacer">
        <div className="stat-card" style={{ borderColor: 'rgba(247,201,72,0.4)' }}>
          <div className="stat-label">Total do Dia</div>
          <div className="stat-value yellow" style={{ fontSize: 26 }}>{formatCurrency(totalDay)}</div>
          <div className="stat-sub">{filtered.length} pagamentos</div>
          <div className="stat-icon">R$</div>
        </div>
        {byMethod.map(({ method, total }) => (
          <div key={method} className="stat-card">
            <div className="stat-label">{PAYMENT_METHOD_LABELS[method]}</div>
            <div className="stat-value" style={{ fontSize: 22 }}>{formatCurrency(total)}</div>
            <div className="stat-sub">{filtered.filter((p) => p.method === method).length} entradas</div>
          </div>
        ))}
      </div>

      {/* PAYMENTS TABLE */}
      <div className="section-label">
        Entradas — {new Date(dateFilter + 'T12:00:00').toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' })}
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Hora</th>
              <th>OS</th>
              <th>Cliente</th>
              <th>Método</th>
              <th>Obs.</th>
              <th>Valor</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((p) => {
              const { os, client } = getOsInfo(p.osId)
              return (
                <tr key={p.id} onClick={() => os && navigate('os-detail', { id: p.osId })}>
                  <td className="td-dim">{toTimeStr(p.date)}</td>
                  <td>{os ? <span className="td-mono">{genOsNum(os.num)}</span> : '—'}</td>
                  <td style={{ fontWeight: 500 }}>{client?.name ?? '—'}</td>
                  <td>
                    <span className={`badge ${p.method === 'pix' ? 'badge-finalizada' : p.method === 'cartao' ? 'badge-execucao' : 'badge-aberta'}`}>
                      {PAYMENT_METHOD_LABELS[p.method] ?? p.method}
                    </span>
                  </td>
                  <td className="td-dim">{p.note || '—'}</td>
                  <td><span className="font-mono text-yellow">{formatCurrency(p.amount)}</span></td>
                </tr>
              )
            })}
          </tbody>
        </table>
        {sorted.length === 0 && (
          <div className="empty-state">
            <div className="empty-state-icon">💰</div>
            <div className="empty-state-text">Nenhum pagamento registrado neste período</div>
          </div>
        )}
      </div>
    </Layout>
  )
}
