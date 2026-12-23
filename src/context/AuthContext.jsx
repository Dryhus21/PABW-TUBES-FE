import { createContext, useContext, useState } from 'react'
import api from '../services/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('inkluskill_user') || 'null') } catch { return null }
  })

  const login = async (email, password, role) => {
    const res = await api.post('/api/auth/login', { email, password, role })
    const { token, user: u } = res.data.data
    localStorage.setItem('inkluskill_token', token)
    localStorage.setItem('inkluskill_user', JSON.stringify(u))
    setUser(u)
    return u
  }

  const register = async (payload) => {
    const res = await api.post('/api/auth/register', payload)
    return res.data
  }

  const logout = () => {
    localStorage.removeItem('inkluskill_token')
    localStorage.removeItem('inkluskill_user')
    setUser(null)
  }

  const updateUser = (data) => {
    const updated = { ...user, ...data }
    localStorage.setItem('inkluskill_user', JSON.stringify(updated))
    setUser(updated)
  }

  return (
    <AuthContext.Provider value={{ user, login, register, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
