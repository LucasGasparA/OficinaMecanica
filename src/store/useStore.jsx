import { createContext, useContext, useReducer, useCallback } from 'react'
import { MOCK_CLIENTS, MOCK_VEHICLES, MOCK_ORDERS } from '../data/mockData'
import { genId } from '../utils/osHelpers'

// ── State shape ──────────────────────────────────────────────────────────────
const initialState = {
  clients:  MOCK_CLIENTS,
  vehicles: MOCK_VEHICLES,
  orders:   MOCK_ORDERS,
}

// ── Reducer ──────────────────────────────────────────────────────────────────
function storeReducer(state, action) {
  switch (action.type) {

    case 'ADD_CLIENT': {
      const client = { ...action.payload, id: genId(), createdAt: new Date().toISOString() }
      return { ...state, clients: [...state.clients, client] }
    }

    case 'ADD_VEHICLE': {
      const vehicle = { ...action.payload, id: genId() }
      return { ...state, vehicles: [...state.vehicles, vehicle] }
    }

    case 'ADD_OS': {
      const nextNum = Math.max(0, ...state.orders.map((o) => o.num)) + 1
      const os = {
        ...action.payload,
        id:        genId(),
        num:       nextNum,
        createdAt: new Date().toISOString(),
      }
      return { ...state, orders: [...state.orders, os] }
    }

    case 'UPDATE_OS_STATUS':
      return {
        ...state,
        orders: state.orders.map((o) =>
          o.id === action.id ? { ...o, status: action.status } : o
        ),
      }

    case 'UPDATE_OS':
      return {
        ...state,
        orders: state.orders.map((o) =>
          o.id === action.id ? { ...o, ...action.payload } : o
        ),
      }

    default:
      return state
  }
}

// ── Context ──────────────────────────────────────────────────────────────────
const StoreCtx = createContext(null)

export function StoreProvider({ children }) {
  const [state, dispatch] = useReducer(storeReducer, initialState)

  const getClient     = useCallback((id) => state.clients.find((c)  => c.id  === id), [state.clients])
  const getVehicle    = useCallback((id) => state.vehicles.find((v) => v.id  === id), [state.vehicles])
  const getOS         = useCallback((id) => state.orders.find((o)   => o.id  === id), [state.orders])
  const clientVehicles= useCallback((clientId) => state.vehicles.filter((v) => v.clientId === clientId), [state.vehicles])

  return (
    <StoreCtx.Provider value={{ ...state, dispatch, getClient, getVehicle, getOS, clientVehicles }}>
      {children}
    </StoreCtx.Provider>
  )
}

export const useStore = () => useContext(StoreCtx)
