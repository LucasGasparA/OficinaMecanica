import { useState }       from 'react'
import { useStore }       from '../store/useStore'
import { useRouter }      from '../router/useRouter'
import { useToast }       from '../store/useToast'
import { Layout }         from '../components/layout/Layout'
import { Modal }          from '../components/ui/Modal'
import { FormField }      from '../components/ui/FormField'
import { Icons }          from '../components/ui/Icons'
import { formatDate }     from '../utils/formatters'

export default function Clientes() {
  const { clients, vehicles, dispatch } = useStore()
  const { navigate } = useRouter()
  const toast = useToast()

  const [search, setSearch]  = useState('')
  const [modal, setModal]    = useState(false)
  const [form, setForm]      = useState({ name: '', phone: '', email: '', cpf: '' })
  const [errors, setErrors]  = useState({})

  const filtered = clients.filter((c) => {
    const q = search.toLowerCase()
    return c.name.toLowerCase().includes(q) || c.phone.includes(q)
  })

  const validate = () => {
    const e = {}
    if (!form.name.trim())  e.name  = 'Nome obrigatório'
    if (!form.phone.trim()) e.phone = 'Telefone obrigatório'
    return e
  }

  const save = () => {
    const e = validate()
    if (Object.keys(e).length) { setErrors(e); return }
    dispatch({ type: 'ADD_CLIENT', payload: form })
    toast('Cliente cadastrado com sucesso!')
    setModal(false)
    setForm({ name: '', phone: '', email: '', cpf: '' })
    setErrors({})
  }

  const closeModal = () => {
    setModal(false)
    setErrors({})
  }

  return (
    <Layout title="Clientes" currentPage="clientes">

      <div className="toolbar">
        <div className="toolbar-left">
          <div className="search-wrap" style={{ flex: 1, maxWidth: 320 }}>
            {Icons.search}
            <input
              className="form-input search-input"
              placeholder="Buscar por nome ou telefone..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
        <div className="toolbar-right">
          <button className="btn btn-primary" onClick={() => setModal(true)}>
            {Icons.plus} Novo Cliente
          </button>
        </div>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Nome</th>
              <th>Telefone</th>
              <th>E-mail</th>
              <th>Veículos</th>
              <th>Cadastro</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((c) => {
              const vQty = vehicles.filter((v) => v.clientId === c.id).length
              return (
                <tr key={c.id} onClick={() => navigate('cliente-detail', { id: c.id })}>
                  <td style={{ fontWeight: 600 }}>{c.name}</td>
                  <td className="td-dim">{c.phone}</td>
                  <td className="td-dim">{c.email || '—'}</td>
                  <td>
                    <span className="chip">{Icons.car} {vQty}</span>
                  </td>
                  <td className="td-dim">{formatDate(c.createdAt)}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <div className="empty-state">
            <div className="empty-state-icon">👤</div>
            <div className="empty-state-text">Nenhum cliente encontrado</div>
          </div>
        )}
      </div>

      {modal && (
        <Modal
          title="Novo Cliente"
          onClose={closeModal}
          footer={
            <>
              <button className="btn btn-ghost" onClick={closeModal}>Cancelar</button>
              <button className="btn btn-primary" onClick={save}>Salvar Cliente</button>
            </>
          }
        >
          <div className="form-grid" style={{ gap: 16 }}>
            <div className="form-grid form-grid-2">
              <FormField label="Nome*" error={errors.name}>
                <input
                  className="form-input"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Nome completo"
                />
              </FormField>
              <FormField label="Telefone*" error={errors.phone}>
                <input
                  className="form-input"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="(11) 99999-9999"
                />
              </FormField>
            </div>
            <div className="form-grid form-grid-2">
              <FormField label="E-mail">
                <input
                  className="form-input"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="email@exemplo.com"
                />
              </FormField>
              <FormField label="CPF">
                <input
                  className="form-input"
                  value={form.cpf}
                  onChange={(e) => setForm({ ...form, cpf: e.target.value })}
                  placeholder="000.000.000-00"
                />
              </FormField>
            </div>
          </div>
        </Modal>
      )}

    </Layout>
  )
}
