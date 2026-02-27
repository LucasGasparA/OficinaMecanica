export const MOCK_CLIENTS = [
  {
    id: 'cli1',
    name: 'Roberto Almeida',
    phone: '(11) 98765-4321',
    email: 'roberto.almeida@email.com',
    cpf: '123.456.789-00',
    createdAt: '2024-01-15T10:00:00.000Z',
  },
  {
    id: 'cli2',
    name: 'Marina Costa',
    phone: '(11) 91234-5678',
    email: 'marina.costa@email.com',
    cpf: '987.654.321-00',
    createdAt: '2024-02-20T14:30:00.000Z',
  },
]

export const MOCK_VEHICLES = [
  { id: 'veh1', clientId: 'cli1', plate: 'ABC-1234', model: 'Honda Civic',      year: '2019', km: '62000' },
  { id: 'veh2', clientId: 'cli1', plate: 'DEF-5678', model: 'Toyota Corolla',   year: '2021', km: '35000' },
  { id: 'veh3', clientId: 'cli2', plate: 'GHI-9012', model: 'Volkswagen Gol',   year: '2017', km: '98000' },
]

export const MOCK_ORDERS = [
  {
    id: 'os1',
    num: 1,
    clientId: 'cli1',
    vehicleId: 'veh1',
    status: 'execucao',
    observations:
      'Cliente relata barulho ao frear. Diagnóstico: pastilhas desgastadas e disco amassado.',
    items: [
      { id: 'it1', type: 'peca',    desc: 'Kit Pastilha de Freio Dianteiro',      qty: 1, unitPrice: 180 },
      { id: 'it2', type: 'peca',    desc: 'Disco de Freio Dianteiro (par)',        qty: 1, unitPrice: 320 },
      { id: 'it3', type: 'servico', desc: 'Mão de obra – Troca freios dianteiros', qty: 1, unitPrice: 200 },
    ],
    createdAt: new Date().toISOString(),
  },
  {
    id: 'os2',
    num: 2,
    clientId: 'cli2',
    vehicleId: 'veh3',
    status: 'aprovacao',
    observations: 'Revisão de 90.000 km. Troca de óleo, filtros e verificação geral.',
    items: [
      { id: 'it4', type: 'peca',    desc: 'Óleo Motor 5W30 (5L)', qty: 1, unitPrice: 140 },
      { id: 'it5', type: 'peca',    desc: 'Filtro de Óleo',        qty: 1, unitPrice: 35  },
      { id: 'it6', type: 'peca',    desc: 'Filtro de Ar',          qty: 1, unitPrice: 45  },
      { id: 'it7', type: 'servico', desc: 'Mão de obra – Revisão 90k', qty: 1, unitPrice: 250 },
    ],
    createdAt: new Date(Date.now() - 86_400_000).toISOString(),
  },
  {
    id: 'os3',
    num: 3,
    clientId: 'cli1',
    vehicleId: 'veh2',
    status: 'finalizada',
    observations: 'Alinhamento e balanceamento 4 rodas.',
    items: [
      { id: 'it8', type: 'servico', desc: 'Alinhamento e Balanceamento', qty: 4, unitPrice: 40 },
    ],
    createdAt: new Date(Date.now() - 172_800_000).toISOString(),
  },
]
