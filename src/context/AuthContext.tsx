import { createContext, useContext, useState, type ReactNode } from 'react'

export interface AuthUser {
  name: string
  email: string
  role: string
}

interface AuthContextValue {
  user: AuthUser | null
  login: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>
  logout: () => void
}

const STORAGE_KEY = 'influcore.auth'

// Demo admin credentials — replace with a real API call.
const DEMO_ADMIN = {
  email: 'admin@influcore.com',
  password: 'admin123',
  name: 'Admin User',
  role: 'Administrator',
}

const AuthContext = createContext<AuthContextValue | null>(null)

function loadUser(): AuthUser | null {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as AuthUser) : null
  } catch {
    return null
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(loadUser)

  const login: AuthContextValue['login'] = async (email, password) => {
    await new Promise((r) => setTimeout(r, 700))
    if (email.trim().toLowerCase() === DEMO_ADMIN.email && password === DEMO_ADMIN.password) {
      const authUser: AuthUser = { name: DEMO_ADMIN.name, email: DEMO_ADMIN.email, role: DEMO_ADMIN.role }
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(authUser))
      setUser(authUser)
      return { ok: true }
    }
    return { ok: false, error: 'Invalid email or password. Please try again.' }
  }

  const logout = () => {
    sessionStorage.removeItem(STORAGE_KEY)
    setUser(null)
  }

  return <AuthContext.Provider value={{ user, login, logout }}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
