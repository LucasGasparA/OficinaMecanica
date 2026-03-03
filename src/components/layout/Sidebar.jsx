import { useRouter } from '../../router/useRouter'
import { Icons }     from '../ui/Icons'

const NAV_ITEMS = [
  { page: 'dashboard', icon: Icons.dashboard, label: 'Dashboard'         },
  { page: 'os',        icon: Icons.os,        label: 'Ordens de Serviço' },
  { page: 'clientes',  icon: Icons.clients,   label: 'Clientes'          },
  { page: 'veiculos',  icon: Icons.vehicles,  label: 'Veículos'          },
  { page: 'financeiro',icon: Icons.finance,   label: 'Financeiro'        },
  { page: 'estoque',   icon: Icons.stock,     label: 'Estoque'           },
]

export function Sidebar({ currentPage }) {
  const { navigate } = useRouter()
  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="logo-icon">G</div>
        <div className="logo-text">Gestão</div>
      </div>
      <nav className="sidebar-nav">
        <div className="nav-section-label">Principal</div>
        {NAV_ITEMS.map(({ page, icon, label }) => (
          <div
            key={page}
            className={`nav-item ${currentPage === page ? 'active' : ''}`}
            onClick={() => navigate(page)}
          >
            {icon}{label}
          </div>
        ))}
      </nav>
      <div className="sidebar-footer">MVP v0.2 · Gestão de Oficina</div>
    </aside>
  )
}
