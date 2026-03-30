import { createContext, useContext, useState, useEffect } from 'react'
import { useAuth } from './AuthContext'

const ThemeContext = createContext()

export function ThemeProvider({ children }) {
  const { user } = useAuth()
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('theme') || 'dark'
  })

  // Update theme based on user role when they log in for the first time
  useEffect(() => {
    const staffRoles = ['ADMIN', 'MANAGER', 'CASHIER', 'WAITER']
    if (user && staffRoles.includes(user.role.toUpperCase())) {
      const savedTheme = localStorage.getItem('theme')
      // Only force light mode if they haven't manually chosen a theme yet
      if (!savedTheme) {
        setTheme('light')
      }
    }
  }, [user])

  useEffect(() => {
    localStorage.setItem('theme', theme)
  }, [theme])

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light')
  }

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  )
}

export const useTheme = () => {
  const context = useContext(ThemeContext)
  if (!context) throw new Error('useTheme must be used within a ThemeProvider')
  return context
}
