import { createContext, useContext, useState, useEffect } from 'react'
import { authApi } from './authApi'
import { setToken, clearToken } from '../../shared/lib/apiClient'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Silent refresh on mount
    authApi.refresh()
      .then(({ data }) => {
        setToken(data.accessToken)
        setUser(data.user)
      })
      .catch(() => {
        // Not authenticated
      })
      .finally(() => setIsLoading(false))
  }, [])

  const login = async (email, password) => {
    const { data } = await authApi.login({ email, password })
    setToken(data.accessToken)
    setUser(data.user)
    return data
  }

  const register = async (email, password, name) => {
    const { data } = await authApi.register({ email, password, name })
    setToken(data.accessToken)
    setUser(data.user)
    return data
  }

  const logout = async () => {
    try {
      await authApi.logout()
    } catch (error) {
      // Ignore errors during logout
    }
    clearToken()
    setUser(null)
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: !!user,
        login,
        register,
        logout,
        setUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}
