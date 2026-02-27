import { useRouter } from '../../router/useRouter'
import { Icons } from '../ui/Icons'

export function Topbar({ title, titleHighlight }) {
  const { navigate } = useRouter()

  return (
    <header className="topbar">
      <div className="topbar-title">
        {title}
        {titleHighlight && <span> {titleHighlight}</span>}
      </div>
      <button className="btn btn-primary" onClick={() => navigate('nova-os')}>
        {Icons.plus} Nova OS
      </button>
    </header>
  )
}
