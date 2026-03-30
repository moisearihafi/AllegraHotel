import { createContext, useContext, useState, useCallback } from 'react'

const CartContext = createContext(null)

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      const saved = localStorage.getItem('cart')
      return saved ? JSON.parse(saved) : []
    } catch {
      return []
    }
  })

  const saveToStorage = useCallback((newItems) => {
    localStorage.setItem('cart', JSON.stringify(newItems))
  }, [])

  const addItem = useCallback((item, quantity = 1) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.id === item.id)
      let next
      if (existing) {
        next = prev.map((i) =>
          i.id === item.id ? { ...i, quantity: i.quantity + quantity } : i
        )
      } else {
        next = [...prev, { ...item, quantity }]
      }
      saveToStorage(next)
      return next
    })
  }, [saveToStorage])

  const updateQuantity = useCallback((id, quantity) => {
    if (quantity < 1) {
      removeItem(id)
      return
    }
    setItems((prev) => {
      const next = prev.map((i) => (i.id === id ? { ...i, quantity } : i))
      saveToStorage(next)
      return next
    })
  }, [saveToStorage])

  const removeItem = useCallback((id) => {
    setItems((prev) => {
      const next = prev.filter((i) => i.id !== id)
      saveToStorage(next)
      return next
    })
  }, [saveToStorage])

  const clearCart = useCallback(() => {
    setItems([])
    saveToStorage([])
  }, [saveToStorage])

  const totalItems = items.reduce((sum, i) => sum + i.quantity, 0)
  const totalPrice = items.reduce((sum, i) => sum + (i.price || 0) * i.quantity, 0)

  return (
    <CartContext.Provider
      value={{
        items,
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
        totalItems,
        totalPrice
      }}
    >
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used within CartProvider')
  return ctx
}
