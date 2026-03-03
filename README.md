# Gestão de Oficina Mecânica — v0.2

MVP frontend completo em React + Vite.

---

## Como rodar

```bash
npm install
npm run dev
# Abrir: http://localhost:5173
```

---

## Configurar dados da oficina (PDFs)

Edite o arquivo:
```
src/config/shop.js
```

Campos disponíveis:
- `name` — Nome da oficina (aparece no cabeçalho do PDF)
- `tagline` — Slogan
- `phone` / `address` / `cnpj` / `email`
- `quotationValidityDays` — Validade do orçamento em dias (padrão: 7)
- `lowStockThreshold` — Quantidade mínima para badge "Baixo Estoque" (padrão: 5)

---

## Árvore de arquivos

```
src/
├── App.jsx                         # Providers: Router + Store + Toast
├── main.jsx                        # Entry point
│
├── config/
│   └── shop.js                     # ← EDITAR: dados da oficina e configurações
│
├── lib/
│   └── pdf.js                      # Gerador de PDF (jsPDF + autoTable)
│
├── data/
│   └── mockData.js                 # Dados iniciais (carregados quando localStorage está vazio)
│
├── utils/
│   ├── formatters.js               # formatCurrency, formatDate
│   └── osHelpers.js                # calcTotal, genOsNum, genId, reconcileStock, helpers de pagamento
│
├── store/
│   ├── useStore.jsx                # Context + Reducer com persistência em localStorage (chave: gestao_state_v2)
│   └── useToast.jsx                # Notificações toast
│
├── router/
│   ├── useRouter.jsx               # Router por estado (troca fácil para React Router v6)
│   └── AppRouter.jsx               # Switch de rotas
│
├── components/
│   ├── layout/  (Layout, Sidebar, Topbar)
│   ├── ui/      (Badge + PaymentBadge, FormField, Icons, Modal, StatCard)
│   └── os/      (ItemRow — com seletor de peça do estoque)
│
├── pages/
│   ├── Dashboard.jsx               # Cards de OS + alerta de estoque baixo
│   ├── Clientes.jsx                # Lista + cadastro
│   ├── ClienteDetail.jsx           # Detalhe do cliente com veículos e OS
│   ├── Veiculos.jsx                # Lista de veículos com última OS e status ativo
│   ├── VeiculoDetail.jsx           # Detalhe com histórico de OS e totais
│   ├── OSList.jsx                  # Lista com filtros e busca
│   ├── NovaOS.jsx                  # Criação com seletor de peças do estoque
│   ├── OSDetail.jsx                # Detalhe: status, itens, pagamentos, PDF
│   ├── Financeiro.jsx              # Caixa diário com filtros por data e método
│   └── Estoque.jsx                 # Cadastro e gestão de peças
│
└── styles/
    ├── variables.css               # Design tokens
    ├── globals.css                 # Reset + todos os componentes CSS
    ├── sidebar.css
    └── topbar.css
```

---

## Funcionalidades v0.2

### Veículos
- Lista com placa, cliente, modelo, ano, km, última OS e status ativo
- Detalhe com histórico completo, total gasto e botão "Abrir OS"
- Validação de placa única ao cadastrar

### PDF
- Exportar OS ou Orçamento diretamente do detalhe da OS
- PDF branco profissional com header da oficina, tabelas separadas (Serviços / Peças), total, observações e espaço para assinatura
- Ao gerar orçamento: muda status da OS para "Ag. Aprovação" automaticamente
- Configurar dados via `src/config/shop.js`

### Financeiro
- Registrar pagamentos por OS (PIX / Cartão / Dinheiro)
- Badge de status: Pendente / Parcial / Pago na OS e no Dashboard
- Caixa diário: filtro por data e método, totais por forma de pagamento

### Estoque
- Cadastro de peças com nome, SKU, quantidade, custo e preço de venda
- Badge "Baixo" quando abaixo do threshold configurável
- Alerta no Dashboard quando há itens com estoque baixo
- Ao criar/editar OS: seletor de peça preenche descrição e preço automaticamente
- Baixa automática do estoque ao salvar OS; reconciliação ao editar (evita dupla baixa)

---

## Persistência

Todos os dados são salvos em `localStorage` com a chave `gestao_state_v2`.

Para limpar e voltar aos dados de demonstração:
```js
localStorage.removeItem('gestao_state_v2')
// e recarregar a página
```

---

## Migração de dados

O store detecta automaticamente se uma versão anterior está salva e adiciona as coleções novas (`parts`, `payments`) se estiverem ausentes.

---

## Próximos passos (backend)

1. Substituir `localStorage` por API REST (axios/fetch)
2. Migrar router para React Router v6
3. Adicionar autenticação JWT
4. Impressão direta via `window.print()` como alternativa ao PDF
5. Alertas/notificações push para OS pendentes
