# Gestão de Oficina Mecânica

MVP frontend em React com visual industrial preto/amarelo.

---

## Como rodar

```bash
# 1. Instalar dependências
npm install

# 2. Iniciar servidor de desenvolvimento
npm run dev

# 3. Abrir no navegador
# http://localhost:5173
```

---

## Árvore de arquivos

```
gestao-oficina/
├── index.html
├── vite.config.js
├── package.json
│
└── src/
    ├── main.jsx                        # Entry point — monta o React
    ├── App.jsx                         # Providers (Router, Store, Toast)
    │
    ├── styles/
    │   ├── variables.css               # Tokens de design (cores, fontes, espaçamentos)
    │   ├── globals.css                 # Reset, utilitários, componentes CSS globais
    │   ├── sidebar.css                 # Estilos da sidebar
    │   └── topbar.css                  # Estilos da topbar
    │
    ├── data/
    │   └── mockData.js                 # Dados iniciais mockados (2 clientes, 3 veículos, 3 OS)
    │
    ├── utils/
    │   ├── formatters.js               # formatCurrency, formatDate
    │   └── osHelpers.js                # calcTotal, genOsNum, genId, STATUS_*
    │
    ├── store/
    │   ├── useStore.jsx                # Context + Reducer — estado global da aplicação
    │   └── useToast.jsx                # Context — sistema de notificações toast
    │
    ├── router/
    │   ├── useRouter.jsx               # Context — router simples baseado em estado
    │   └── AppRouter.jsx               # Switch de páginas
    │
    ├── components/
    │   ├── layout/
    │   │   ├── Layout.jsx              # Wrapper geral (sidebar + topbar + main)
    │   │   ├── Sidebar.jsx             # Navegação lateral fixa
    │   │   └── Topbar.jsx              # Barra superior com título e botão "Nova OS"
    │   │
    │   ├── ui/
    │   │   ├── Badge.jsx               # Badge de status colorido
    │   │   ├── FormField.jsx           # Wrapper label + input + erro
    │   │   ├── Icons.jsx               # SVG icons centralizados
    │   │   ├── Modal.jsx               # Overlay + modal reutilizável
    │   │   └── StatCard.jsx            # Card de métrica do dashboard
    │   │
    │   └── os/
    │       └── ItemRow.jsx             # Linha de item da OS (tipo, desc, qty, preço, subtotal)
    │
    └── pages/
        ├── Dashboard.jsx               # /  — Cards + tabela de OS recentes
        ├── Clientes.jsx                # /clientes — Lista com busca + modal de cadastro
        ├── ClienteDetail.jsx           # /clientes/:id — Dados, veículos, OS do cliente
        ├── OSList.jsx                  # /os — Lista com filtros e busca
        ├── NovaOS.jsx                  # /os/nova — Formulário de criação de OS
        └── OSDetail.jsx                # /os/:id — Detalhe com status, itens, observações
```

---

## Arquitetura de estado

O estado vive em `src/store/useStore.jsx` via `useReducer`:

| Action             | Descrição                                |
|--------------------|------------------------------------------|
| `ADD_CLIENT`       | Adiciona cliente à lista                 |
| `ADD_VEHICLE`      | Adiciona veículo vinculado a cliente     |
| `ADD_OS`           | Cria nova OS com número sequencial       |
| `UPDATE_OS_STATUS` | Atualiza apenas o status de uma OS       |
| `UPDATE_OS`        | Atualiza itens e observações de uma OS   |

---

## Rotas (router simulado)

| page            | params            | Página             |
|-----------------|-------------------|--------------------|
| `dashboard`     | —                 | Dashboard          |
| `clientes`      | —                 | Lista de Clientes  |
| `cliente-detail`| `{ id }`          | Detalhe do Cliente |
| `os`            | —                 | Lista de OS        |
| `nova-os`       | `{ clientId?, vehicleId? }` | Nova OS  |
| `os-detail`     | `{ id }`          | Detalhe da OS      |

---

## Migração para backend

1. **Store** → substituir `dispatch` por `fetch`/Axios para uma API REST
2. **Router** → trocar por React Router v6 (`createBrowserRouter`)
3. **Estado** → migrar para Zustand com persistência via `localStorage` ou backend
4. **Auth** → adicionar contexto de autenticação com JWT
5. **Extras** → impressão PDF da OS, histórico de mudanças de status

---

## Paleta

| Token              | Hex        | Uso                            |
|--------------------|------------|--------------------------------|
| `--black`          | `#080808`  | Fundo principal                |
| `--surface`        | `#101010`  | Cards, sidebar, topbar         |
| `--yellow`         | `#F7C948`  | Botões, destaques, badges      |
| `--white`          | `#F0F0F0`  | Texto principal                |
| `--gray`           | `#888`     | Texto secundário               |
| `--blue`           | `#5296E0`  | Badge "Aberta"                 |
| `--orange`         | `#E0A052`  | Badge "Ag. Aprovação"          |
| `--green`          | `#52C07A`  | Badge "Finalizada"             |
| `--red`            | `#E05252`  | Ações destrutivas              |

## Tipografia

- **Barlow Condensed** — títulos, display
- **Barlow** — corpo, formulários, tabelas
- **Share Tech Mono** — números de OS, placas, valores
