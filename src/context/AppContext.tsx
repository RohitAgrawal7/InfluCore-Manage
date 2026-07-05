import { createContext, useContext, useReducer, type ReactNode } from 'react'
import type {
  AppState,
  Brand,
  Client,
  Influencer,
  Campaign,
  Message,
  Payment,
  Invoice,
  TeamMember,
} from '../types'
import { initialState, generateId } from '../data/mockData'

type Action =
  | { type: 'ADD_BRAND'; payload: Brand }
  | { type: 'UPDATE_BRAND'; payload: Brand }
  | { type: 'DELETE_BRAND'; payload: string }
  | { type: 'ADD_CLIENT'; payload: Client }
  | { type: 'UPDATE_CLIENT'; payload: Client }
  | { type: 'DELETE_CLIENT'; payload: string }
  | { type: 'ADD_INFLUENCER'; payload: Influencer }
  | { type: 'UPDATE_INFLUENCER'; payload: Influencer }
  | { type: 'DELETE_INFLUENCER'; payload: string }
  | { type: 'ADD_CAMPAIGN'; payload: Campaign }
  | { type: 'UPDATE_CAMPAIGN'; payload: Campaign }
  | { type: 'DELETE_CAMPAIGN'; payload: string }
  | { type: 'MARK_NOTIFICATION_READ'; payload: string }
  | { type: 'MARK_ALL_NOTIFICATIONS_READ' }
  | { type: 'ADD_MESSAGE'; payload: Message }
  | { type: 'ADD_PAYMENT'; payload: Payment }
  | { type: 'UPDATE_PAYMENT'; payload: Payment }
  | { type: 'ADD_INVOICE'; payload: Invoice }
  | { type: 'UPDATE_INVOICE'; payload: Invoice }
  | { type: 'ADD_TEAM_MEMBER'; payload: TeamMember }
  | { type: 'UPDATE_TEAM_MEMBER'; payload: TeamMember }

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'ADD_BRAND':
      return { ...state, brands: [...state.brands, action.payload] }
    case 'UPDATE_BRAND':
      return { ...state, brands: state.brands.map((b) => (b.id === action.payload.id ? action.payload : b)) }
    case 'DELETE_BRAND':
      return { ...state, brands: state.brands.filter((b) => b.id !== action.payload) }
    case 'ADD_CLIENT':
      return { ...state, clients: [...state.clients, action.payload] }
    case 'UPDATE_CLIENT':
      return { ...state, clients: state.clients.map((c) => (c.id === action.payload.id ? action.payload : c)) }
    case 'DELETE_CLIENT':
      return { ...state, clients: state.clients.filter((c) => c.id !== action.payload) }
    case 'ADD_INFLUENCER':
      return { ...state, influencers: [...state.influencers, action.payload] }
    case 'UPDATE_INFLUENCER':
      return { ...state, influencers: state.influencers.map((i) => (i.id === action.payload.id ? action.payload : i)) }
    case 'DELETE_INFLUENCER':
      return { ...state, influencers: state.influencers.filter((i) => i.id !== action.payload) }
    case 'ADD_CAMPAIGN':
      return { ...state, campaigns: [...state.campaigns, action.payload] }
    case 'UPDATE_CAMPAIGN':
      return { ...state, campaigns: state.campaigns.map((c) => (c.id === action.payload.id ? action.payload : c)) }
    case 'DELETE_CAMPAIGN':
      return { ...state, campaigns: state.campaigns.filter((c) => c.id !== action.payload) }
    case 'MARK_NOTIFICATION_READ':
      return {
        ...state,
        notifications: state.notifications.map((n) =>
          n.id === action.payload ? { ...n, read: true } : n,
        ),
      }
    case 'MARK_ALL_NOTIFICATIONS_READ':
      return { ...state, notifications: state.notifications.map((n) => ({ ...n, read: true })) }
    case 'ADD_MESSAGE':
      return { ...state, messages: [...state.messages, action.payload] }
    case 'ADD_PAYMENT':
      return { ...state, payments: [...state.payments, action.payload] }
    case 'UPDATE_PAYMENT':
      return { ...state, payments: state.payments.map((p) => (p.id === action.payload.id ? action.payload : p)) }
    case 'ADD_INVOICE':
      return { ...state, invoices: [...state.invoices, action.payload] }
    case 'UPDATE_INVOICE':
      return { ...state, invoices: state.invoices.map((i) => (i.id === action.payload.id ? action.payload : i)) }
    case 'ADD_TEAM_MEMBER':
      return { ...state, teamMembers: [...state.teamMembers, action.payload] }
    case 'UPDATE_TEAM_MEMBER':
      return { ...state, teamMembers: state.teamMembers.map((m) => (m.id === action.payload.id ? action.payload : m)) }
    default:
      return state
  }
}

interface AppContextValue {
  state: AppState
  dispatch: React.Dispatch<Action>
  generateId: typeof generateId
}

const AppContext = createContext<AppContextValue | null>(null)

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState)
  return (
    <AppContext.Provider value={{ state, dispatch, generateId }}>
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used within AppProvider')
  return ctx
}
