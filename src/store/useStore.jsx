import { createContext, useContext, useReducer, useCallback } from 'react'
import { MOCK_CLIENTS, MOCK_VEHICLES, MOCK_ORDERS, MOCK_PAYMENTS, MOCK_PARTS } from '../data/mockData'
import { genId, reconcileStock } from '../utils/osHelpers'

const STORAGE_KEY = 'gestao_state_v2'

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const s = JSON.parse(raw)
      // migration: ensure new collections exist
      return {
        clients:  s.clients  || MOCK_CLIENTS,
        vehicles: s.vehicles || MOCK_VEHICLES,
        orders:   s.orders   || MOCK_ORDERS,
        payments: s.payments || MOCK_PAYMENTS,
        parts:    s.parts    || MOCK_PARTS,
      }
    }
  } catch {}
  return { clients: MOCK_CLIENTS, vehicles: MOCK_VEHICLES, orders: MOCK_ORDERS, payments: MOCK_PAYMENTS, parts: MOCK_PARTS }
}

function saveState(state) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)) } catch {}
}

function storeReducer(state, action) {
  let next = state
  switch (action.type) {

    // ── CLIENTS ──────────────────────────────────────────────
    case 'ADD_CLIENT': {
      const c = { ...action.payload, id: genId(), createdAt: new Date().toISOString() }
      next = { ...state, clients: [...state.clients, c] }
      break
    }

    // ── VEHICLES ─────────────────────────────────────────────
    case 'ADD_VEHICLE': {
      const v = { ...action.payload, id: genId() }
      next = { ...state, vehicles: [...state.vehicles, v] }
      break
    }
    case 'UPDATE_VEHICLE': {
      next = { ...state, vehicles: state.vehicles.map((v) => v.id === action.id ? { ...v, ...action.payload } : v) }
      break
    }

    // ── ORDERS ────────────────────────────────────────────────
    case 'ADD_OS': {
      const num = Math.max(0, ...state.orders.map((o) => o.num)) + 1
      const os  = { ...action.payload, id: genId(), num, createdAt: new Date().toISOString() }
      // deduct stock for new items
      const delta = reconcileStock([], os.items)
      const parts = applyStockDelta(state.parts, delta)
      next = { ...state, orders: [...state.orders, os], parts }
      break
    }
    case 'UPDATE_OS_STATUS': {
      next = { ...state, orders: state.orders.map((o) => o.id === action.id ? { ...o, status: action.status } : o) }
      break
    }
    case 'UPDATE_OS': {
      const old = state.orders.find((o) => o.id === action.id)
      const delta = reconcileStock(old?.items || [], action.payload.items || old?.items || [])
      const parts = applyStockDelta(state.parts, delta)
      next = {
        ...state,
        parts,
        orders: state.orders.map((o) => o.id === action.id ? { ...o, ...action.payload } : o),
      }
      break
    }

    // ── PAYMENTS ─────────────────────────────────────────────
    case 'ADD_PAYMENT': {
      const p = { ...action.payload, id: genId() }
      next = { ...state, payments: [...state.payments, p] }
      break
    }
    case 'DELETE_PAYMENT': {
      next = { ...state, payments: state.payments.filter((p) => p.id !== action.id) }
      break
    }

    // ── PARTS / ESTOQUE ───────────────────────────────────────
    case 'ADD_PART': {
      const p = { ...action.payload, id: genId() }
      next = { ...state, parts: [...state.parts, p] }
      break
    }
    case 'UPDATE_PART': {
      next = { ...state, parts: state.parts.map((p) => p.id === action.id ? { ...p, ...action.payload } : p) }
      break
    }
    case 'DELETE_PART': {
      next = { ...state, parts: state.parts.filter((p) => p.id !== action.id) }
      break
    }

    default: return state
  }
  saveState(next)
  return next
}

function applyStockDelta(parts, delta) {
  if (!Object.keys(delta).length) return parts
  return parts.map((p) =>
    delta[p.id] !== undefined
      ? { ...p, qty: Math.max(0, (parseFloat(p.qty) || 0) + delta[p.id]) }
      : p
  )
}

// ── Context ──────────────────────────────────────────────────
const StoreCtx = createContext(null)

export function StoreProvider({ children }) {
  const [state, dispatch] = useReducer(storeReducer, null, loadState)

  const getClient      = useCallback((id) => state.clients.find((c)  => c.id === id),              [state.clients])
  const getVehicle     = useCallback((id) => state.vehicles.find((v) => v.id === id),              [state.vehicles])
  const getOS          = useCallback((id) => state.orders.find((o)   => o.id === id),              [state.orders])
  const getPart        = useCallback((id) => state.parts.find((p)    => p.id === id),              [state.parts])
  const clientVehicles = useCallback((cId) => state.vehicles.filter((v) => v.clientId === cId),    [state.vehicles])
  const osPayments     = useCallback((osId) => state.payments.filter((p) => p.osId === osId),      [state.payments])
  const vehicleOrders  = useCallback((vId) => state.orders.filter((o) => o.vehicleId === vId),     [state.orders])
  const isPlateUnique  = useCallback((plate, excludeId) =>
    !state.vehicles.some((v) => v.plate.replace(/[^a-zA-Z0-9]/g,'').toUpperCase() === plate.replace(/[^a-zA-Z0-9]/g,'').toUpperCase() && v.id !== excludeId),
    [state.vehicles])

  return (
    <StoreCtx.Provider value={{
      ...state, dispatch,
      getClient, getVehicle, getOS, getPart,
      clientVehicles, osPayments, vehicleOrders, isPlateUnique,
    }}>
      {children}
    </StoreCtx.Provider>
  )
}

export const useStore = () => useContext(StoreCtx)
