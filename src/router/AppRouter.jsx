import { useRouter }     from './useRouter'
import Dashboard         from '../pages/Dashboard'
import Clientes          from '../pages/Clientes'
import ClienteDetail     from '../pages/ClienteDetail'
import OSList            from '../pages/OSList'
import NovaOS            from '../pages/NovaOS'
import OSDetail          from '../pages/OSDetail'
import Veiculos          from '../pages/Veiculos'
import VeiculoDetail     from '../pages/VeiculoDetail'
import Financeiro        from '../pages/Financeiro'
import Estoque           from '../pages/Estoque'

export function AppRouter() {
  const { route } = useRouter()
  const { page, params } = route

  switch (page) {
    case 'dashboard':        return <Dashboard />
    case 'clientes':         return <Clientes />
    case 'cliente-detail':   return <ClienteDetail id={params.id} />
    case 'os':               return <OSList />
    case 'nova-os':          return <NovaOS initClientId={params.clientId} initVehicleId={params.vehicleId} />
    case 'os-detail':        return <OSDetail id={params.id} />
    case 'veiculos':         return <Veiculos />
    case 'veiculo-detail':   return <VeiculoDetail id={params.id} />
    case 'financeiro':       return <Financeiro />
    case 'estoque':          return <Estoque />
    default:                 return <Dashboard />
  }
}
